import type { BrandId, CategoryId, Exercise, ExerciseTargets, Profile } from './types'
import { CATEGORIES, CATEGORY_ORDER, categoryOf } from './categories'
import { describeSetsWithRest, targetSets } from './setTargets'
import { BRANDS, findMachine, type CatalogEntry } from './machines'
import { createId } from './ids'
import { describeMuscles } from './muscles'
import { searchableText } from './text'
import { formatDuration } from './dates'
import { countLabel } from './numbers'
import { applySettings, targetIntervals, withTargetIntervals } from './intervals'
import type { CardioSettingId } from './cardioSettings'
import { nonNegative, requiredText, type ValidationErrors } from './validation'
import { upsertById } from './collections'
import { withCurrentExerciseNames } from './sessions'
import { withExerciseTargets } from './routines'

export type ExerciseField = 'name' | 'sets' | 'reps' | 'weightKg' | 'restSeconds' | 'durationMinutes'

export function createExercise(category: CategoryId = 'strength'): Exercise {
  return {
    id: createId(),
    name: '',
    category,
    brand: null,
    machine: '',
    muscles: [],
    settings: [],
    notes: '',
    image: null,
    movementId: null,
    defaults: { ...CATEGORIES[category].defaults },
  }
}

export function changeExerciseSettings(exercise: Exercise, settings: CardioSettingId[]): Exercise {
  return { ...exercise, settings, defaults: withTargetIntervals(exercise.defaults, applySettings(targetIntervals(exercise.defaults), settings)) }
}

export function changeExerciseCategory(exercise: Exercise, category: CategoryId): Exercise {
  if (exercise.category === category) return exercise
  return { ...exercise, category, defaults: { ...CATEGORIES[category].defaults } }
}

export function changeExerciseBrand(exercise: Exercise, brand: BrandId | null): Exercise {
  const belongsToAnotherBrand = findMachine(null, exercise.machine) !== null && findMachine(brand, exercise.machine) === null
  return { ...exercise, brand, machine: belongsToAnotherBrand ? '' : exercise.machine }
}

export function selectCatalogMachine(exercise: Exercise, entry: CatalogEntry): Exercise {
  return { ...exercise, brand: entry.brand, machine: entry.name }
}

export function validateExerciseName(name: string): string | undefined {
  return requiredText(name, "Donne un nom à l'exercice.")
}

export function withSavedExercise(profile: Profile, exercise: Exercise): Profile {
  const exercises = upsertById(profile.exercises, exercise)
  const exercisesById = new Map(exercises.map((item) => [item.id, item]))
  return {
    ...profile,
    exercises,
    routines: withExerciseTargets(profile.routines, exercise),
    sessions: profile.sessions.map((session) => withCurrentExerciseNames(session, exercisesById)),
  }
}

export function validateExercise(exercise: Exercise): ValidationErrors<ExerciseField> {
  const config = categoryOf(exercise.category)
  const errors: ValidationErrors<ExerciseField> = {
    name: validateExerciseName(exercise.name),
  }
  if (config.tracking === 'sets') {
    const sets = targetSets(exercise.defaults)
    errors.sets = sets.length < 1 ? config.setNoun.atLeastOne : undefined
    errors.reps = !config.repsOptional && sets.some((set) => set.reps < 1) ? 'Au moins une répétition.' : undefined
    errors.weightKg = sets.some((set) => set.weightKg < 0) ? 'La charge ne peut pas être négative.' : undefined
    errors.restSeconds = nonNegative(exercise.defaults.restSeconds, 'La récupération ne peut pas être négative.')
  } else {
    errors.durationMinutes = nonNegative(exercise.defaults.durationMinutes, 'La durée ne peut pas être négative.')
  }
  return errors
}

export function describeTargets(targets: ExerciseTargets, category: CategoryId): string {
  const config = categoryOf(category)
  if (config.tracking === 'duration') {
    const steps = targets.intervals?.length ?? 0
    const duration = formatDuration(targets.durationMinutes) || 'Durée libre'
    return steps > 1 ? `${duration} · ${countLabel(steps, 'palier')}` : duration
  }
  return describeSetsWithRest(targetSets(targets), targets.restSeconds, config)
}

export function describeEquipment(exercise: Exercise): string {
  const parts = [exercise.brand ? BRANDS[exercise.brand].label : '', exercise.machine, describeMuscles(exercise.muscles)]
  return parts.filter(Boolean).join(' · ')
}

export function sortExercises(exercises: readonly Exercise[]): Exercise[] {
  return [...exercises].sort((a, b) => a.name.localeCompare(b.name, 'fr'))
}

export interface ExerciseOptionGroup {
  label: string
  options: { value: string; label: string }[]
}

export function exerciseOptionGroups(exercises: readonly Exercise[]): ExerciseOptionGroup[] {
  const sorted = sortExercises(exercises)
  return CATEGORY_ORDER.map((category) => ({
    label: CATEGORIES[category].pluralLabel,
    options: sorted.filter((exercise) => exercise.category === category).map((exercise) => ({ value: exercise.id, label: exercise.name })),
  })).filter((group) => group.options.length > 0)
}

export function filterExercises(exercises: readonly Exercise[], category: CategoryId | null, query: string): Exercise[] {
  const needle = searchableText(query)
  return sortExercises(exercises).filter((exercise) => {
    if (category && exercise.category !== category) return false
    if (!needle) return true
    const haystack = searchableText(`${exercise.name} ${exercise.machine} ${describeMuscles(exercise.muscles)}`)
    return haystack.includes(needle)
  })
}
