import type { Exercise, SessionEntry } from './types'
import { createExercise } from './exercises'
import { createEntry } from './sessions'

export interface Size {
  width: number
  height: number
}

export interface Box extends Size {
  top: number
  left: number
}

export interface Position {
  top: number
  left: number
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(value, max))
}

export function placeTourCard(target: Box | null, card: Size, viewport: Size, gap: number): Position {
  const maxLeft = viewport.width - card.width - gap
  const maxTop = viewport.height - card.height - gap
  if (!target) return { top: clamp((viewport.height - card.height) / 2, gap, maxTop), left: clamp((viewport.width - card.width) / 2, gap, maxLeft) }
  const left = clamp(target.left + target.width / 2 - card.width / 2, gap, maxLeft)
  const spaceBelow = viewport.height - target.top - target.height
  const top = spaceBelow >= target.top ? target.top + target.height + gap : target.top - gap - card.height
  return { top: clamp(top, gap, maxTop), left }
}

export interface TourDemo {
  exercise: Exercise
  entry: SessionEntry
  previous: SessionEntry
}

const DEMO_TARGETS = { sets: 3, reps: 10, weightKg: 60, restSeconds: 90, durationMinutes: 0 }

export function createTourDemo(): TourDemo {
  const exercise: Exercise = { ...createExercise('strength'), id: 'visite-exercice', name: 'Presse à cuisses', defaults: DEMO_TARGETS }
  const fresh = createEntry(exercise, DEMO_TARGETS, null)
  const previous = { ...fresh, sets: fresh.sets.map((set) => ({ ...set, weightKg: 55, done: true })) }
  const started = createEntry(exercise, DEMO_TARGETS, previous)
  const entry = { ...started, sets: started.sets.map((set, index) => ({ ...set, done: index === 0 })) }
  return { exercise, entry, previous }
}
