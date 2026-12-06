import type { Session } from './types'
import { categoryOf } from './categories'
import { METRICS, type MetricId } from './metrics'
import { entryToSample, mergeSamples, performedEntries } from './sessions'
import { countLabel } from './numbers'

export interface SessionRecord {
  id: string
  exerciseName: string
  metricId: MetricId
  value: number
  previousBest: number
}

export interface RecapMessage {
  title: string
  message: string
}

export interface RecapContext {
  name: string
  recordCount: number
}

function metricValue(session: Session, exerciseId: string, metricId: MetricId): number | null {
  const entries = performedEntries(session).filter((entry) => entry.exerciseId === exerciseId)
  return entries.length === 0 ? null : METRICS[metricId].compute(mergeSamples(entries.map(entryToSample)))
}

function isEarlier(other: Session, session: Session): boolean {
  return other.id !== session.id && other.date <= session.date
}

function bestBefore(session: Session, history: readonly Session[], exerciseId: string, metricId: MetricId): number | null {
  const values = history
    .filter((other) => isEarlier(other, session))
    .map((other) => metricValue(other, exerciseId, metricId))
    .filter((value): value is number => value !== null)
  return values.length > 0 ? Math.max(...values) : null
}

export function sessionRecords(session: Session, history: readonly Session[]): SessionRecord[] {
  const firstEntries = [...new Map(performedEntries(session).map((entry) => [entry.exerciseId, entry])).values()]
  return firstEntries.flatMap((entry) =>
    categoryOf(entry.category).recordMetrics.flatMap((metricId) => {
      const value = metricValue(session, entry.exerciseId, metricId)
      const previousBest = bestBefore(session, history, entry.exerciseId, metricId)
      if (value === null || previousBest === null || value <= previousBest) return []
      return [{ id: `${entry.exerciseId}:${metricId}`, exerciseName: entry.exerciseName, metricId, value, previousBest }]
    }),
  )
}

const RECAP_MESSAGES: Array<{ matches: (context: RecapContext) => boolean; message: (context: RecapContext) => string }> = [
  {
    matches: (context) => context.recordCount > 0,
    message: (context) => `Bravo ${context.name}, ${countLabel(context.recordCount, 'record battu', 'records battus')} aujourd’hui !`,
  },
  { matches: () => true, message: (context) => `Bien joué ${context.name} ! Une séance de plus au compteur.` },
]

export function recapMessage(context: RecapContext): RecapMessage {
  const match = RECAP_MESSAGES.find((item) => item.matches(context)) ?? RECAP_MESSAGES[RECAP_MESSAGES.length - 1]
  return { title: 'Séance terminée !', message: match.message(context) }
}
