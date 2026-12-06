import type {
  CategoryId,
  Exercise,
  ExerciseTargets,
  Interval,
  Measure,
  MeasureEntry,
  Profile,
  Routine,
  RoutineItem,
  Session,
  SessionEntry,
  SetLog,
} from './types'
import { isBrandId } from './machines'
import { categoryOf, isCategoryId } from './categories'
import { normalizeCardioSettings } from './cardioSettings'
import { createInterval, normalizeInterval, totalDuration, withTargetIntervals } from './intervals'
import { normalizeSetTarget, withTargetSets } from './setTargets'
import { createId } from './ids'
import { describeMuscles, normalizeMuscles } from './muscles'
import { toSafeNumber } from './numbers'
import { requiredText } from './validation'

type Raw = Record<string, unknown>

function asRecord(value: unknown): Raw {
  return typeof value === 'object' && value !== null ? (value as Raw) : {}
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : []
}

function normalizeTargets(value: unknown): ExerciseTargets {
  const raw = asRecord(value)
  const targets: ExerciseTargets = {
    sets: toSafeNumber(raw.sets),
    reps: toSafeNumber(raw.reps),
    weightKg: toSafeNumber(raw.weightKg),
    restSeconds: toSafeNumber(raw.restSeconds),
    durationMinutes: toSafeNumber(raw.durationMinutes),
  }
  const intervals = asArray(raw.intervals).map(normalizeInterval)
  const sets = asArray(raw.setTargets).map(normalizeSetTarget)
  const withSets = sets.length > 0 ? withTargetSets(targets, sets) : targets
  return intervals.length > 0 ? withTargetIntervals(withSets, intervals) : withSets
}

function normalizeExercise(value: unknown): Exercise {
  const raw = asRecord(value)
  return {
    id: asString(raw.id, createId()),
    name: asString(raw.name),
    category: isCategoryId(raw.category) ? raw.category : 'strength',
    brand: isBrandId(raw.brand) ? raw.brand : null,
    machine: asString(raw.machine),
    muscles: normalizeMuscles(raw.muscles, raw.muscleGroup),
    settings: normalizeCardioSettings(raw.settings),
    notes: asString(raw.notes),
    image: typeof raw.image === 'string' ? raw.image : null,
    movementId: typeof raw.movementId === 'string' && raw.movementId !== '' ? raw.movementId : null,
    defaults: normalizeTargets(raw.defaults),
  }
}

function normalizeRoutineItem(value: unknown): RoutineItem {
  const raw = asRecord(value)
  return {
    id: asString(raw.id, createId()),
    exerciseId: asString(raw.exerciseId),
    targets: normalizeTargets(raw.targets),
    notes: asString(raw.notes),
  }
}

function normalizeRoutine(value: unknown): Routine {
  const raw = asRecord(value)
  return {
    id: asString(raw.id, createId()),
    name: asString(raw.name),
    notes: asString(raw.notes),
    items: asArray(raw.items).map(normalizeRoutineItem),
  }
}

function normalizeSet(value: unknown): SetLog {
  const raw = asRecord(value)
  return { reps: toSafeNumber(raw.reps), weightKg: toSafeNumber(raw.weightKg), done: raw.done === true }
}

function normalizeIntervals(raw: Raw, category: CategoryId): Interval[] {
  const stored = asArray(raw.intervals).map(normalizeInterval)
  if (stored.length > 0 || categoryOf(category).tracking !== 'duration') return stored
  return [{ ...createInterval(toSafeNumber(raw.durationMinutes)), done: raw.done === true }]
}

function normalizeEntry(value: unknown): SessionEntry {
  const raw = asRecord(value)
  const category: CategoryId = isCategoryId(raw.category) ? raw.category : 'strength'
  const intervals = normalizeIntervals(raw, category)
  return {
    id: asString(raw.id, createId()),
    exerciseId: asString(raw.exerciseId),
    exerciseName: asString(raw.exerciseName),
    category,
    restSeconds: toSafeNumber(raw.restSeconds),
    sets: asArray(raw.sets).map(normalizeSet),
    intervals,
    durationMinutes: intervals.length > 0 ? totalDuration(intervals) : toSafeNumber(raw.durationMinutes),
    distanceKm: toSafeNumber(raw.distanceKm),
    sessionNote: asString(raw.sessionNote),
    skipped: raw.skipped === true,
  }
}

export function normalizeSession(value: unknown): Session {
  const raw = asRecord(value)
  return {
    id: asString(raw.id, createId()),
    date: asString(raw.date),
    routineId: typeof raw.routineId === 'string' ? raw.routineId : null,
    title: asString(raw.title, 'Séance'),
    notes: asString(raw.notes),
    entries: asArray(raw.entries).map(normalizeEntry),
  }
}

function normalizeMeasureEntry(value: unknown): MeasureEntry {
  const raw = asRecord(value)
  return { id: asString(raw.id, createId()), date: asString(raw.date), value: toSafeNumber(raw.value) }
}

function normalizeMeasure(value: unknown): Measure {
  const raw = asRecord(value)
  return {
    id: asString(raw.id, createId()),
    name: asString(raw.name).trim(),
    unit: asString(raw.unit).trim(),
    entries: asArray(raw.entries)
      .map(normalizeMeasureEntry)
      .filter((entry) => entry.date !== ''),
  }
}

function latestLegacyEntryNotes(rawSessions: unknown[]): Map<string, string> {
  const latest = new Map<string, string>()
  const sessions = rawSessions.map(asRecord).sort((a, b) => asString(a.date).localeCompare(asString(b.date)))
  for (const session of sessions) {
    for (const entry of asArray(session.entries).map(asRecord)) {
      const note = asString(entry.notes).trim()
      if (note !== '') latest.set(asString(entry.exerciseId), note)
    }
  }
  return latest
}

export function withLegacyEntryNotes(exercises: Exercise[], rawSessions: unknown[]): Exercise[] {
  const legacy = latestLegacyEntryNotes(rawSessions)
  return exercises.map((exercise) => {
    const note = legacy.get(exercise.id)
    if (!note || exercise.notes.includes(note)) return exercise
    const notes = exercise.notes.trim() === '' ? note : `${exercise.notes.trim()}
${note}`
    return { ...exercise, notes }
  })
}

export function normalizeProfile(value: unknown): Profile | null {
  const raw = asRecord(value)
  if (typeof raw.id !== 'string' || typeof raw.name !== 'string') return null
  return {
    id: raw.id,
    name: raw.name,
    exercises: withLegacyEntryNotes(asArray(raw.exercises).map(normalizeExercise), asArray(raw.sessions)),
    routines: asArray(raw.routines).map(normalizeRoutine),
    sessions: asArray(raw.sessions).map(normalizeSession).filter((session) => session.date !== ''),
    measures: asArray(raw.measures).map(normalizeMeasure).filter((measure) => measure.name !== ''),
    statsExerciseIds: asArray(raw.statsExerciseIds).filter((id): id is string => typeof id === 'string'),
    updatedAt: asString(raw.updatedAt),
  }
}

export function serializeProfile(profile: Profile): string {
  const exercises = profile.exercises.map((exercise) => ({ ...exercise, muscleGroup: describeMuscles(exercise.muscles) }))
  return JSON.stringify({ ...profile, exercises }, null, 1)
}
export function createProfile(name: string, now: Date = new Date()): Profile {
  return { id: createId(), name: name.trim(), exercises: [], routines: [], sessions: [], measures: [], statsExerciseIds: [], updatedAt: now.toISOString() }
}

export function touchProfile(profile: Profile, now: Date = new Date()): Profile {
  return { ...profile, updatedAt: now.toISOString() }
}

export function validateProfileName(name: string, others: readonly Profile[]): string | undefined {
  const missing = requiredText(name, 'Donne un prénom au profil.')
  if (missing) return missing
  const taken = others.some((profile) => profile.name.trim().toLocaleLowerCase('fr') === name.trim().toLocaleLowerCase('fr'))
  return taken ? 'Ce prénom est déjà utilisé.' : undefined
}
