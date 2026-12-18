import { normalizeLockers, type Lockers } from '@/domain/lockers'
import { readJson, writeJson } from './browserStorage'

const LOCKERS_KEY = 'carnet-muscu:lockers'

export function loadLockers(): Lockers {
  return normalizeLockers(readJson<unknown>(LOCKERS_KEY, {}))
}

export function saveLockers(lockers: Lockers): void {
  writeJson(LOCKERS_KEY, lockers)
}
