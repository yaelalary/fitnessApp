import { describe, expect, it } from 'vitest'
import type { Session } from './types'
import { daysSinceLastSession, greetingFor, type GreetingContext } from './greeting'

const base: GreetingContext = { name: 'Yael', hour: 10, daysSinceLastSession: 1, hasSessionInProgress: false }

function session(date: string): Session {
  return { id: date, date, routineId: null, title: 'S', notes: '', entries: [] }
}

describe('greetingFor', () => {
  it('salue selon l’heure', () => {
    expect(greetingFor({ ...base, hour: 8 }).title).toBe('Bonjour Yael !')
    expect(greetingFor({ ...base, hour: 14 }).title).toBe('Salut Yael !')
    expect(greetingFor({ ...base, hour: 20 }).title).toBe('Bonsoir Yael !')
    expect(greetingFor({ ...base, hour: 2 }).title).toBe('Bonsoir Yael !')
    expect(greetingFor({ ...base, name: '' }).title).toBe('Bonjour !')
  })

  it('rappelle la séance en cours avant tout le reste', () => {
    expect(greetingFor({ ...base, hasSessionInProgress: true, daysSinceLastSession: 12 }).message).toBe('Ta séance t’attend, on la termine ensemble ?')
  })

  it('adapte le message au temps écoulé depuis la dernière séance', () => {
    expect(greetingFor({ ...base, daysSinceLastSession: null }).message).toContain('toute première séance')
    expect(greetingFor({ ...base, daysSinceLastSession: 0 }).message).toContain('Déjà une séance aujourd’hui')
    expect(greetingFor({ ...base, daysSinceLastSession: 2 }).message).toContain('Belle régularité')
    expect(greetingFor({ ...base, daysSinceLastSession: 4 }).message).toBe('Ça fait 4 jours… on s’y remet ?')
    expect(greetingFor({ ...base, daysSinceLastSession: 9 }).message).toContain('9 jours sans séance')
  })
})

describe('daysSinceLastSession', () => {
  it('compte depuis la séance la plus récente', () => {
    expect(daysSinceLastSession([session('2026-11-20'), session('2026-11-25')], '2026-11-28')).toBe(3)
  })

  it('vaut null sans séance', () => {
    expect(daysSinceLastSession([], '2026-11-28')).toBeNull()
  })
})
