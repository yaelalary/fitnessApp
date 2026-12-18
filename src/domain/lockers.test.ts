import { describe, expect, it } from 'vitest'
import { keepLockers, lockerLabel, lockerReminder, normalizeLocker, normalizeLockers, withLocker, withoutLocker } from './lockers'

describe('casier', () => {
  it('nettoie le numéro saisi et accepte les lettres', () => {
    expect(normalizeLocker('  B12 ')).toBe('B12')
    expect(normalizeLocker('1234567890123456')).toBe('123456789012')
  })

  it('note le casier d’une séance et l’oublie quand le champ est vidé', () => {
    const lockers = withLocker({}, 's1', ' 42 ')
    expect(lockers).toEqual({ s1: '42' })
    expect(withLocker(lockers, 's1', '  ')).toEqual({})
    expect(withoutLocker({ s1: '42', s2: '7' }, 's1')).toEqual({ s2: '7' })
  })

  it('ne garde que les casiers des séances encore en cours', () => {
    expect(keepLockers({ s1: '42', vieille: '7' }, new Set(['s1']))).toEqual({ s1: '42' })
  })

  it('ignore les valeurs illisibles lues sur l’appareil', () => {
    expect(normalizeLockers({ s1: ' 42 ', s2: 3, s3: '' })).toEqual({ s1: '42' })
    expect(normalizeLockers('cassé')).toEqual({})
    expect(normalizeLockers(null)).toEqual({})
  })

  it('rappelle le casier, ou rien quand aucun n’a été noté', () => {
    expect(lockerLabel('42')).toBe('Casier 42')
    expect(lockerReminder('42')).toBe('Récupère tes affaires : casier 42')
    expect(lockerLabel('')).toBe('')
    expect(lockerReminder('')).toBe('')
  })
})
