import { describe, expect, it } from 'vitest'
import type { Session, SessionEntry } from './types'
import { describeComparison, FUN_FACT_KINDS, funFacts, factTotals, sessionsForPeriod, telling } from './funFacts'
import { withDe, withQue } from './text'
import { formatHoursAndMinutes } from './dates'

function entry(overrides: Partial<SessionEntry>): SessionEntry {
  return {
    id: 'e',
    exerciseId: 'x',
    exerciseName: 'x',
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

function session(entries: SessionEntry[], date = '2026-11-01', id = 's'): Session {
  return { id, date, routineId: null, title: 'S', notes: '', entries }
}

describe('sessionsForPeriod', () => {
  const sessions = [session([], '2026-09-01', 'old'), session([], '2026-11-20', 'recent'), session([], '2026-11-27', 'last')]

  it('garde toutes les séances depuis le début', () => {
    expect(sessionsForPeriod(sessions, 'all', '2026-11-28').map((item) => item.id)).toEqual(['old', 'recent', 'last'])
  })

  it('garde les séances des 30 derniers jours', () => {
    expect(sessionsForPeriod(sessions, 'recent', '2026-11-28').map((item) => item.id)).toEqual(['recent', 'last'])
  })

  it('garde seulement la séance la plus récente', () => {
    expect(sessionsForPeriod(sessions, 'last', '2026-11-28').map((item) => item.id)).toEqual(['last'])
    expect(sessionsForPeriod([], 'last', '2026-11-28')).toEqual([])
  })
})

describe('factTotals', () => {
  it('additionne le poids soulevé, les répétitions, le cardio et la distance de toutes les séances', () => {
    const totals = factTotals([
      session([entry({ sets: [{ reps: 10, weightKg: 50, done: true }] })]),
      session([entry({ category: 'cardio', durationMinutes: 30, distanceKm: 5.5 })]),
      session([entry({ sets: [{ reps: 5, weightKg: 100, done: true }] })]),
    ])
    expect(totals).toEqual({ volumeKg: 1000, reps: 15, cardioMinutes: 30, distanceKm: 5.5 })
  })

  it('ne compte pas les secondes de maintien des étirements comme des répétitions', () => {
    const totals = factTotals([session([entry({ category: 'stretching', sets: [{ reps: 30, weightKg: 0, done: true }] })])])
    expect(totals.reps).toBe(0)
  })

  it('ignore les exercices passés', () => {
    const totals = factTotals([session([entry({ skipped: true, sets: [{ reps: 10, weightKg: 50, done: true }] })])])
    expect(totals).toEqual({ volumeKg: 0, reps: 0, cardioMinutes: 0, distanceKm: 0 })
  })
})

const NO_TOTALS = { volumeKg: 0, reps: 0, cardioMinutes: 0, distanceKm: 0 }
const SEEDS = Array.from({ length: 200 }, (_, index) => index * 7_919)

describe('funFacts', () => {
  it('donne toujours la même anecdote pour une même graine', () => {
    const totals = { volumeKg: 12_000, reps: 900, cardioMinutes: 240, distanceKm: 30 }
    expect(funFacts(totals, 42)).toEqual(funFacts(totals, 42))
  })

  it('varie les comparaisons et les tournures d’une graine à l’autre', () => {
    const totals = { ...NO_TOTALS, volumeKg: 12_000 }
    const messages = new Set(SEEDS.map((seed) => funFacts(totals, seed)[0].message))
    expect(messages.size).toBeGreaterThan(30)
  })

  it('cite le total dans chaque anecdote', () => {
    for (const seed of SEEDS.slice(0, 20)) {
      const [fact] = funFacts({ ...NO_TOTALS, volumeKg: 3_200 }, seed)
      expect(fact.message).toContain('3,2 t')
    }
  })

  it('choisit un objet qui tient au plus 100 fois dans le total, sans trop arrondir', () => {
    const candidates = telling(900, FUN_FACT_KINDS[0].references)
    expect(candidates.map((reference) => reference.amount)).toEqual([9, 23, 30, 70, 100, 160, 190, 250, 450, 800])
  })

  it('écarte une comparaison qui tombe trop loin du total', () => {
    const champs = { amount: 1.9, one: 'les Champs-Élysées', many: 'fois les Champs-Élysées' }
    const tower = { amount: 0.33, one: 'la hauteur de la tour Eiffel', many: 'fois la hauteur de la tour Eiffel' }
    expect(telling(3.2, [tower, champs])).toEqual([tower])
  })

  it('garde une comparaison approximative quand aucune ne tombe juste', () => {
    const champs = { amount: 1.9, one: 'les Champs-Élysées', many: 'fois les Champs-Élysées' }
    expect(telling(3.2, [champs])).toEqual([champs])
  })

  it('garde le plus gros objet atteint quand tous tiennent plus de 100 fois', () => {
    const references = [{ amount: 1, one: 'un grain', many: 'grains' }]
    expect(telling(5_000, references)).toEqual(references)
  })

  it('compte combien de fois l’objet tient dans le total', () => {
    const hippo = { amount: 1_500, one: 'un hippopotame', many: 'hippopotames' }
    expect(describeComparison(3_200, hippo)).toBe('2 hippopotames')
    expect(describeComparison(1_600, hippo)).toBe('un hippopotame')
  })

  it('donne une anecdote par statistique qui a atteint un premier palier', () => {
    const facts = funFacts({ volumeKg: 2, reps: 300, cardioMinutes: 200, distanceKm: 45 }, 1)
    expect(facts.map((fact) => fact.id)).toEqual(['reps', 'cardioMinutes', 'distanceKm'])
  })

  it('ne dit rien sans séance', () => {
    expect(funFacts(NO_TOTALS, 1)).toEqual([])
  })

  it('range les objets de comparaison du plus petit au plus grand', () => {
    for (const kind of FUN_FACT_KINDS) {
      const amounts = kind.references.map((reference) => reference.amount)
      expect(amounts).toEqual([...amounts].sort((a, b) => a - b))
    }
  })

  it('accorde chaque tournure avec chaque objet, au singulier comme au pluriel', () => {
    const clumsyDe = /(^|\s)de (le|les|un|une|[aeiouyéèêàâîôœ])/i
    const clumsyQue = /(^|\s)que (un|une|[aeiouyéèêàâîôœ])/i
    for (const kind of FUN_FACT_KINDS) {
      for (const reference of kind.references) {
        for (const count of [1, 3]) {
          for (const sentence of kind.sentences) {
            const message = sentence(kind.format(reference.amount * count), describeComparison(reference.amount * count, reference))
            expect(message).not.toMatch(clumsyDe)
            expect(message).not.toMatch(clumsyQue)
          }
        }
      }
    }
  })
})

describe('élision', () => {
  it('contracte de et que devant les articles et les voyelles', () => {
    expect(withDe('le Nil')).toBe('du Nil')
    expect(withDe('les os')).toBe('des os')
    expect(withDe('un chat')).toBe('d’un chat')
    expect(withDe('la tour Eiffel')).toBe('de la tour Eiffel')
    expect(withDe('3 chats')).toBe('de 3 chats')
    expect(withQue('une vache')).toBe('qu’une vache')
    expect(withQue('les touches')).toBe('que les touches')
  })
})

describe('formatHoursAndMinutes', () => {
  it('passe en heures au-delà de 60 minutes', () => {
    expect(formatHoursAndMinutes(45)).toBe('45 min')
    expect(formatHoursAndMinutes(120)).toBe('2 h')
    expect(formatHoursAndMinutes(605)).toBe('10 h 05')
  })
})
