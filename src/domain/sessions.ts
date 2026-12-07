import type { Exercise, ExerciseTargets, Interval, Routine, Session, SessionEntry, SetLog } from './types'
import type { PerformanceSample } from './metrics'
import { METRICS } from './metrics'
import { createId } from './ids'
import { formatDuration, todayIso } from './dates'
import { categoryOf, formatReps, type TrackingMode } from './categories'
import { countLabel, formatNumber } from './numbers'
import { SERIES } from './setNouns'
import { targetSets } from './setTargets'
import { settingsUsedIn, startingIntervals, totalDuration } from './intervals'

export function sortSessionsDesc(sessions: readonly Session[]): Session[] {
  return [...sessions].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id))
}

export const SESSION_IN_PROGRESS_LABEL = 'Séance déjà en cours'

export function canStartSession(sessionsInProgress: readonly Session[]): boolean {
  return sessionsInProgress.length === 0
}

export function startSessionLabel(label: string, canStart: boolean): string {
  return canStart ? label : SESSION_IN_PROGRESS_LABEL
}

export function performedEntries(session: Session): SessionEntry[] {
  return session.entries.filter((entry) => !entry.skipped)
}

export function finishedSessions(sessions: readonly Session[], drafts: readonly Session[]): Session[] {
  const inProgress = new Set(drafts.map((draft) => draft.id))
  return sessions.filter((session) => !inProgress.has(session.id))
}

export function findLastEntry(
  sessions: readonly Session[],
  exerciseId: string,
  excludeSessionId: string | null = null,
): SessionEntry | null {
  for (const session of sortSessionsDesc(sessions)) {
    if (session.id === excludeSessionId) continue
    const entry = performedEntries(session).find((candidate) => candidate.exerciseId === exerciseId)
    if (entry) return entry
  }
  return null
}

function setsFromTargets(targets: ExerciseTargets): SetLog[] {
  return targetSets(targets).map((set) => ({ reps: set.reps, weightKg: set.weightKg, done: false }))
}

function setsFromPrevious(previous: SessionEntry, targets: ExerciseTargets): SetLog[] {
  const count = Math.max(targets.sets, previous.sets.length)
  return Array.from({ length: count }, (_, index) => {
    const source = previous.sets[Math.min(index, previous.sets.length - 1)]
    return { reps: source.reps, weightKg: source.weightKg, done: false }
  })
}

function intervalsFor(exercise: Exercise, targets: ExerciseTargets, previous: SessionEntry | null): Interval[] {
  if (categoryOf(exercise.category).tracking !== 'duration') return []
  return startingIntervals(exercise, previous?.intervals ?? [], targets)
}

export function createEntry(
  exercise: Exercise,
  targets: ExerciseTargets,
  previous: SessionEntry | null,
  sessionNote = '',
): SessionEntry {
  const hasPreviousSets = previous !== null && previous.sets.length > 0
  const intervals = intervalsFor(exercise, targets, previous)
  return {
    id: createId(),
    exerciseId: exercise.id,
    exerciseName: exercise.name,
    category: exercise.category,
    restSeconds: targets.restSeconds,
    sets: hasPreviousSets ? setsFromPrevious(previous, targets) : setsFromTargets(targets),
    intervals,
    durationMinutes: intervals.length > 0 ? totalDuration(intervals) : targets.durationMinutes,
    distanceKm: previous?.distanceKm ?? 0,
    sessionNote: sessionNote.trim(),
    skipped: false,
  }
}

export function withCurrentExerciseNames(session: Session, exercisesById: ReadonlyMap<string, Exercise>): Session {
  return {
    ...session,
    entries: session.entries.map((entry) => {
      const name = exercisesById.get(entry.exerciseId)?.name
      return name === undefined || name === entry.exerciseName ? entry : { ...entry, exerciseName: name }
    }),
  }
}

export function createEmptySession(date: string = todayIso()): Session {
  return { id: createId(), date, routineId: null, title: 'Séance libre', notes: '', entries: [] }
}

export function createSessionFromRoutine(
  routine: Routine,
  exercisesById: ReadonlyMap<string, Exercise>,
  history: readonly Session[],
  date: string = todayIso(),
): Session {
  const entries = routine.items.flatMap((item) => {
    const exercise = exercisesById.get(item.exerciseId)
    if (!exercise) return []
    return [createEntry(exercise, item.targets, findLastEntry(history, exercise.id), item.notes)]
  })
  return { id: createId(), date, routineId: routine.id, title: routine.name, notes: '', entries }
}

export function addSet(entry: SessionEntry): SessionEntry {
  const last = entry.sets.at(-1)
  const next: SetLog = last ? { reps: last.reps, weightKg: last.weightKg, done: false } : { reps: 10, weightKg: 0, done: false }
  return { ...entry, sets: [...entry.sets, next] }
}

export function removeSet(entry: SessionEntry, index: number): SessionEntry {
  return { ...entry, sets: entry.sets.filter((_, position) => position !== index) }
}

export function updateSet(entry: SessionEntry, index: number, patch: Partial<SetLog>): SessionEntry {
  return { ...entry, sets: entry.sets.map((set, position) => (position === index ? { ...set, ...patch } : set)) }
}

export function entryToSample(entry: SessionEntry): PerformanceSample {
  return { sets: entry.sets, durationMinutes: entry.durationMinutes, distanceKm: entry.distanceKm }
}

export function mergeSamples(samples: readonly PerformanceSample[]): PerformanceSample {
  return {
    sets: samples.flatMap((sample) => sample.sets),
    durationMinutes: samples.reduce((sum, sample) => sum + sample.durationMinutes, 0),
    distanceKm: samples.reduce((sum, sample) => sum + sample.distanceKm, 0),
  }
}

export interface SessionSummary {
  exerciseCount: number
  setCount: number
  completedSetCount: number
  volumeKg: number
  cardioMinutes: number
  skippedCount: number
}

function cardioMinutesOf(entries: readonly SessionEntry[]): number {
  return entries
    .filter((entry) => entry.category === 'cardio')
    .reduce((sum, entry) => sum + entry.durationMinutes, 0)
}

export function summarizeSession(session: Session): SessionSummary {
  const entries = performedEntries(session)
  const sample = mergeSamples(entries.map(entryToSample))
  const seriesEntries = entries.filter((entry) => categoryOf(entry.category).setNoun === SERIES)
  return {
    exerciseCount: entries.length,
    setCount: seriesEntries.reduce((sum, entry) => sum + entry.sets.length, 0),
    completedSetCount: sample.sets.filter((set) => set.done).length,
    volumeKg: METRICS.volume.compute(sample) ?? 0,
    cardioMinutes: cardioMinutesOf(entries),
    skippedCount: session.entries.length - entries.length,
  }
}

interface CompletionRule {
  isStarted: (entry: SessionEntry) => boolean
  isPending: (entry: SessionEntry) => boolean
  isComplete: (entry: SessionEntry) => boolean
  complete: (entry: SessionEntry) => SessionEntry
}

const COMPLETION_RULES: Record<TrackingMode, CompletionRule> = {
  sets: {
    isStarted: (entry) => entry.sets.some((set) => set.done),
    isPending: (entry) => entry.sets.some((set) => !set.done),
    isComplete: (entry) => entry.sets.length > 0 && entry.sets.every((set) => set.done),
    complete: (entry) => ({ ...entry, sets: entry.sets.map((set) => ({ ...set, done: true })) }),
  },
  duration: {
    isStarted: (entry) => entry.intervals.some((interval) => interval.done),
    isPending: (entry) => entry.intervals.some((interval) => !interval.done),
    isComplete: (entry) => entry.intervals.length > 0 && entry.intervals.every((interval) => interval.done),
    complete: (entry) => ({ ...entry, intervals: entry.intervals.map((interval) => ({ ...interval, done: true })) }),
  },
}

function completionRuleOf(entry: SessionEntry): CompletionRule {
  return COMPLETION_RULES[categoryOf(entry.category).tracking]
}

export function isEntryComplete(entry: SessionEntry): boolean {
  return completionRuleOf(entry).isComplete(entry)
}

export function currentEntryIds(session: Session): Set<string> {
  const unfinished = performedEntries(session).filter((entry) => !isEntryComplete(entry))
  const started = unfinished.filter((entry) => completionRuleOf(entry).isStarted(entry))
  const current = started.length > 0 ? started : unfinished.slice(0, 1)
  return new Set(current.map((entry) => entry.id))
}

export function completeAllEntries(session: Session): Session {
  return { ...session, entries: session.entries.map((entry) => (entry.skipped ? entry : completionRuleOf(entry).complete(entry))) }
}

export function hasPendingEntries(session: Session): boolean {
  return performedEntries(session).some((entry) => completionRuleOf(entry).isPending(entry))
}

export function describePerformance(entry: SessionEntry): string {
  const config = categoryOf(entry.category)
  if (config.tracking === 'duration') {
    const parts = [formatDuration(entry.durationMinutes)]
    if (config.usesDistance && entry.distanceKm > 0) parts.push(`${formatNumber(entry.distanceKm)} km`)
    if (entry.intervals.length > 1) parts.push(countLabel(entry.intervals.length, 'palier'))
    return parts.filter(Boolean).join(' · ')
  }
  const described = entry.sets
    .filter((set) => set.reps > 0)
    .map((set) =>
      config.usesWeight && set.weightKg > 0 ? `${set.reps} × ${formatNumber(set.weightKg)} kg` : formatReps(config, set.reps),
    )
  if (described.length === 0 && config.repsOptional && entry.sets.length > 0) {
    return countLabel(entry.sets.length, config.setNoun.singular, config.setNoun.plural)
  }
  return described.join(', ')
}

export function describeSessionSummary(summary: SessionSummary): string {
  const parts = [countLabel(summary.exerciseCount, 'exercice')]
  if (summary.setCount > 0) parts.push(countLabel(summary.setCount, 'série'))
  if (summary.volumeKg > 0) parts.push(`${formatNumber(summary.volumeKg)} kg soulevés`)
  if (summary.cardioMinutes > 0) parts.push(`${formatDuration(summary.cardioMinutes)} de cardio`)
  if (summary.skippedCount > 0) parts.push(countLabel(summary.skippedCount, 'exercice passé', 'exercices passés'))
  return parts.join(' · ')
}

export function exerciseFromEntry(entry: SessionEntry): Exercise {
  return {
    id: entry.exerciseId,
    name: entry.exerciseName || 'Exercice supprimé',
    category: entry.category,
    brand: null,
    machine: '',
    muscles: [],
    settings: settingsUsedIn(entry.intervals),
    notes: '',
    image: null,
    movementId: null,
    defaults: { sets: entry.sets.length, reps: 0, weightKg: 0, restSeconds: entry.restSeconds, durationMinutes: entry.durationMinutes },
  }
}
