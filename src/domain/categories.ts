import type { CategoryId, ExerciseTargets } from './types'
import type { MetricId } from './metrics'
import { HOLDS, SERIES, type SetNoun } from './setNouns'

export type TrackingMode = 'sets' | 'duration'

export interface CategoryConfig {
  id: CategoryId
  label: string
  pluralLabel: string
  tracking: TrackingMode
  setNoun: SetNoun
  repsLabel: string
  repsUnit: string
  repsOptional: boolean
  usesWeight: boolean
  usesRest: boolean
  usesDistance: boolean
  usesMachine: boolean
  usesSettings: boolean
  metrics: MetricId[]
  recordMetrics: MetricId[]
  defaults: ExerciseTargets
}

export const CATEGORIES: Record<CategoryId, CategoryConfig> = {
  warmup: {
    id: 'warmup',
    label: 'Échauffement',
    pluralLabel: 'Échauffements',
    tracking: 'duration',
    setNoun: SERIES,
    repsLabel: 'Répétitions',
    repsUnit: 'reps',
    repsOptional: false,
    usesWeight: false,
    usesRest: false,
    usesDistance: false,
    usesMachine: true,
    usesSettings: true,
    metrics: ['duration'],
    recordMetrics: [],
    defaults: { sets: 0, reps: 0, weightKg: 0, restSeconds: 0, durationMinutes: 0 },
  },
  strength: {
    id: 'strength',
    label: 'Musculation',
    pluralLabel: 'Musculation',
    tracking: 'sets',
    setNoun: SERIES,
    repsLabel: 'Répétitions',
    repsUnit: 'reps',
    repsOptional: false,
    usesWeight: true,
    usesRest: true,
    usesDistance: false,
    usesMachine: true,
    usesSettings: false,
    metrics: ['maxWeight', 'estimatedOneRepMax', 'volume', 'totalReps', 'bestSetReps'],
    recordMetrics: ['maxWeight'],
    defaults: { sets: 3, reps: 10, weightKg: 0, restSeconds: 90, durationMinutes: 0 },
  },
  cardio: {
    id: 'cardio',
    label: 'Cardio',
    pluralLabel: 'Cardio',
    tracking: 'duration',
    setNoun: SERIES,
    repsLabel: 'Répétitions',
    repsUnit: 'reps',
    repsOptional: false,
    usesWeight: false,
    usesRest: false,
    usesDistance: true,
    usesMachine: true,
    usesSettings: true,
    metrics: ['duration', 'distance', 'speed'],
    recordMetrics: ['distance', 'duration'],
    defaults: { sets: 0, reps: 0, weightKg: 0, restSeconds: 0, durationMinutes: 20 },
  },
  stretching: {
    id: 'stretching',
    label: 'Étirement',
    pluralLabel: 'Étirements',
    tracking: 'sets',
    setNoun: HOLDS,
    repsLabel: 'Durée (s)',
    repsUnit: 's',
    repsOptional: true,
    usesWeight: false,
    usesRest: true,
    usesDistance: false,
    usesMachine: false,
    usesSettings: false,
    metrics: ['totalHold'],
    recordMetrics: ['totalHold'],
    defaults: { sets: 2, reps: 30, weightKg: 0, restSeconds: 15, durationMinutes: 0 },
  },
}

export const WEIGHT_STEP_KG = 2.5
export const REST_STEP_SECONDS = 15

export const CATEGORY_ORDER: CategoryId[] = ['warmup', 'strength', 'cardio', 'stretching']

export function categoryOf(id: CategoryId): CategoryConfig {
  return CATEGORIES[id]
}

export function formatReps(config: CategoryConfig, reps: number): string {
  return config.repsUnit === 's' ? `${reps} s` : String(reps)
}

export function isCategoryId(value: unknown): value is CategoryId {
  return typeof value === 'string' && Object.hasOwn(CATEGORIES, value)
}
