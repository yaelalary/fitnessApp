import type { Exercise, ExerciseTargets, Interval, SessionEntry, SetTarget } from './types'
import { categoryOf } from './categories'
import { CARDIO_SETTING_ORDER, type CardioSettingId } from './cardioSettings'
import { createInterval, settingsUsedIn, targetIntervals, withTargetIntervals } from './intervals'
import { targetSets, withTargetSets } from './setTargets'
import { isSameData } from './collections'

export function targetsFromEntry(entry: SessionEntry, defaults: ExerciseTargets): ExerciseTargets {
  if (categoryOf(entry.category).tracking === 'duration') {
    const intervals = entry.intervals.map((interval) => createInterval(interval.durationMinutes, interval.values))
    return intervals.length > 0 ? withTargetIntervals(defaults, intervals) : { ...defaults, durationMinutes: entry.durationMinutes }
  }
  const sets = entry.sets.map((set) => ({ reps: set.reps, weightKg: set.weightKg }))
  const withRest = { ...defaults, restSeconds: entry.restSeconds }
  return sets.length > 0 ? withTargetSets(withRest, sets) : withRest
}

function targetsSignature(targets: ExerciseTargets, exercise: Exercise): unknown {
  if (categoryOf(exercise.category).tracking === 'duration') {
    return targetIntervals(targets).map((interval) => ({ durationMinutes: interval.durationMinutes, values: interval.values }))
  }
  return { sets: targetSets(targets), restSeconds: targets.restSeconds }
}

export function hasSameTargets(exercise: Exercise, targets: ExerciseTargets): boolean {
  return isSameData(targetsSignature(exercise.defaults, exercise), targetsSignature(targets, exercise))
}

export interface SetTargetChange {
  reps: boolean
  weightKg: boolean
}

export interface IntervalChange {
  durationMinutes: boolean
  values: Partial<Record<CardioSettingId, boolean>>
}

export interface TargetChanges {
  setCount: boolean
  sets: SetTargetChange[]
  restSeconds: boolean
  intervals: IntervalChange[]
}

export const UNCHANGED_SET: SetTargetChange = { reps: false, weightKg: false }
export const UNCHANGED_INTERVAL: IntervalChange = { durationMinutes: false, values: {} }
export const NO_TARGET_CHANGES: TargetChanges = { setCount: false, sets: [], restSeconds: false, intervals: [] }

function setChange(before: SetTarget | undefined, after: SetTarget): SetTargetChange {
  return { reps: before?.reps !== after.reps, weightKg: before?.weightKg !== after.weightKg }
}

function intervalChange(before: Interval | undefined, after: Interval): IntervalChange {
  const settings = new Set([...Object.keys(before?.values ?? {}), ...Object.keys(after.values)]) as Set<CardioSettingId>
  const values = Object.fromEntries(
    [...settings].map((id) => [id, (before?.values[id] ?? 0) !== (after.values[id] ?? 0)]),
  ) as Partial<Record<CardioSettingId, boolean>>
  return { durationMinutes: before?.durationMinutes !== after.durationMinutes, values }
}

export function targetChanges(exercise: Exercise, targets: ExerciseTargets): TargetChanges {
  const setsBefore = targetSets(exercise.defaults)
  const setsAfter = targetSets(targets)
  const intervalsBefore = targetIntervals(exercise.defaults)
  return {
    setCount: setsBefore.length !== setsAfter.length,
    sets: setsAfter.map((set, index) => setChange(setsBefore[index], set)),
    restSeconds: exercise.defaults.restSeconds !== targets.restSeconds,
    intervals: targetIntervals(targets).map((interval, index) => intervalChange(intervalsBefore[index], interval)),
  }
}

export function setChangeAt(changes: TargetChanges, index: number): SetTargetChange {
  return changes.sets[index] ?? UNCHANGED_SET
}

export function intervalChangeAt(changes: TargetChanges, index: number): IntervalChange {
  return changes.intervals[index] ?? UNCHANGED_INTERVAL
}

export function anySetChange(changes: TargetChanges): SetTargetChange {
  return {
    reps: changes.sets.some((set) => set.reps),
    weightKg: changes.sets.some((set) => set.weightKg),
  }
}

export type ExerciseUpdateSource = 'session' | 'routine'

const UPDATE_SOURCES: Record<ExerciseUpdateSource, string> = {
  session: 'cette séance',
  routine: 'ce parcours',
}

export function exerciseUpdateMessage(source: ExerciseUpdateSource): string {
  return `Les valeurs de ${UPDATE_SOURCES[source]} remplaceront celles de l’exercice. Elles seront reprises au démarrage de tes prochaines séances, dans tous tes parcours.`
}

export function applyTargetsToExercise(exercise: Exercise, targets: ExerciseTargets): Exercise {
  const used = targets.intervals ? settingsUsedIn(targets.intervals) : []
  const settings = CARDIO_SETTING_ORDER.filter((id) => exercise.settings.includes(id) || used.includes(id))
  return { ...exercise, settings, defaults: targets }
}
