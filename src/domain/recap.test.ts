import { describe, expect, it } from 'vitest'
import type { Session, SessionEntry } from './types'
import { recapMessage, sessionRecords } from './recap'

function entry(overrides: Partial<SessionEntry>): SessionEntry {
  return {
    id: 'e',
    exerciseId: 'press',
    exerciseName: 'Presse',
    category: 'strength',
    restSeconds: 60,
    sets: [],
    intervals: [],
    durationMinutes: 0,
    distanceKm: 0,
    sessionNote: '',
    skipped: false,
    ...overrides,
  }
}

function session(id: string, date: string, entries: SessionEntry[]): Session {
  return { id, date, routineId: null, title: 'S', notes: '', entries }
}

const lift = (weightKg: number) => entry({ sets: [{ reps: 8, weightKg, done: true }] })

describe('sessionRecords', () => {
  it('signale une charge plus lourde que toutes les séances précédentes', () => {
    const today = session('today', '2026-11-29', [lift(70)])
    const history = [session('a', '2026-11-20', [lift(60)]), session('b', '2026-11-25', [lift(65)]), today]
    expect(sessionRecords(today, history)).toEqual([
      { id: 'press:maxWeight', exerciseName: 'Presse', metricId: 'maxWeight', value: 70, previousBest: 65 },
    ])
  })

  it('ne compte pas une égalité ni une première fois comme un record', () => {
    const today = session('today', '2026-11-29', [lift(60)])
    expect(sessionRecords(today, [session('a', '2026-11-20', [lift(60)]), today])).toEqual([])
    expect(sessionRecords(today, [today])).toEqual([])
  })

  it('ignore les séances plus récentes que celle du bilan', () => {
    const today = session('today', '2026-11-20', [lift(70)])
    expect(sessionRecords(today, [session('later', '2026-11-28', [lift(90)]), session('a', '2026-11-10', [lift(60)])])).toHaveLength(1)
  })

  it('suit distance et durée en cardio, mais rien pour l’échauffement', () => {
    const run = (durationMinutes: number, distanceKm: number) =>
      entry({ exerciseId: 'run', exerciseName: 'Tapis', category: 'cardio', durationMinutes, distanceKm })
    const warmup = (durationMinutes: number) => entry({ exerciseId: 'bike', exerciseName: 'Vélo', category: 'warmup', durationMinutes })
    const today = session('today', '2026-11-29', [run(30, 6), warmup(15)])
    const history = [session('a', '2026-11-20', [run(25, 5), warmup(5)])]
    expect(sessionRecords(today, history).map((record) => record.metricId)).toEqual(['distance', 'duration'])
  })
})

describe('recapMessage', () => {
  it('félicite pour les records battus', () => {
    expect(recapMessage({ name: 'Alex', recordCount: 2 })).toEqual({
      title: 'Séance terminée !',
      message: 'Bravo Alex, 2 records battus aujourd’hui !',
    })
    expect(recapMessage({ name: 'Alex', recordCount: 1 }).message).toBe('Bravo Alex, 1 record battu aujourd’hui !')
  })

  it('encourage même sans record', () => {
    expect(recapMessage({ name: 'Alex', recordCount: 0 }).message).toBe('Bien joué Alex ! Une séance de plus au compteur.')
  })
})
