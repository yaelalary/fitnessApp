export type Lockers = Record<string, string>

export const LOCKER_MAX_LENGTH = 12

export function normalizeLocker(value: string): string {
  return value.trim().slice(0, LOCKER_MAX_LENGTH)
}

export function normalizeLockers(value: unknown): Lockers {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return {}
  return Object.fromEntries(
    Object.entries(value).flatMap(([sessionId, locker]) => {
      const normalized = typeof locker === 'string' ? normalizeLocker(locker) : ''
      return normalized ? [[sessionId, normalized]] : []
    }),
  )
}

export function withoutLocker(lockers: Lockers, sessionId: string): Lockers {
  return Object.fromEntries(Object.entries(lockers).filter(([id]) => id !== sessionId))
}

export function withLocker(lockers: Lockers, sessionId: string, value: string): Lockers {
  const locker = normalizeLocker(value)
  return locker ? { ...lockers, [sessionId]: locker } : withoutLocker(lockers, sessionId)
}

export function keepLockers(lockers: Lockers, sessionIds: ReadonlySet<string>): Lockers {
  return Object.fromEntries(Object.entries(lockers).filter(([id]) => sessionIds.has(id)))
}

export function lockerLabel(locker: string): string {
  return locker ? `Casier ${locker}` : ''
}

export function lockerReminder(locker: string): string {
  return locker ? `Récupère tes affaires : casier ${locker}` : ''
}
