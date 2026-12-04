import { describe, expect, it } from 'vitest'
import { normalizeOnboardedProfileIds, shouldOfferOnboarding, withOnboardedProfile } from './onboarding'

describe('shouldOfferOnboarding', () => {
  it('présente l’appli à un profil tout neuf qui ne l’a jamais vue', () => {
    expect(shouldOfferOnboarding({ seen: false, exerciseCount: 0, sessionCount: 0 })).toBe(true)
  })

  it('ne la présente plus une fois vue', () => {
    expect(shouldOfferOnboarding({ seen: true, exerciseCount: 0, sessionCount: 0 })).toBe(false)
  })

  it('ne dérange pas un profil qui a déjà des exercices ou des séances', () => {
    expect(shouldOfferOnboarding({ seen: false, exerciseCount: 2, sessionCount: 0 })).toBe(false)
    expect(shouldOfferOnboarding({ seen: false, exerciseCount: 0, sessionCount: 1 })).toBe(false)
  })
})

describe('withOnboardedProfile', () => {
  it('ajoute le profil une seule fois', () => {
    expect(withOnboardedProfile(['a'], 'b')).toEqual(['a', 'b'])
    expect(withOnboardedProfile(['a', 'b'], 'b')).toEqual(['a', 'b'])
  })
})

describe('normalizeOnboardedProfileIds', () => {
  it('ne garde que des identifiants valides', () => {
    expect(normalizeOnboardedProfileIds(['a', 3, '', null, 'b'])).toEqual(['a', 'b'])
    expect(normalizeOnboardedProfileIds('a')).toEqual([])
  })
})
