import { describe, expect, it } from 'vitest'
import { notificationState, shouldNotify } from './notifications'

describe('notifications', () => {
  it('respecte le choix fait dans l’app quand le navigateur les autorise', () => {
    expect(notificationState('granted', true)).toBe('on')
    expect(notificationState('granted', false)).toBe('off')
  })

  it('suit l’autorisation du navigateur tant qu’elle n’est pas accordée', () => {
    expect(notificationState('default', true)).toBe('default')
    expect(notificationState('denied', true)).toBe('denied')
    expect(notificationState('unsupported', false)).toBe('unsupported')
  })

  it('n’envoie plus rien une fois désactivées dans l’app, même autorisées par le navigateur', () => {
    expect(shouldNotify('granted', false)).toBe(false)
    expect(shouldNotify('granted', true)).toBe(true)
    expect(shouldNotify('denied', true)).toBe(false)
  })
})
