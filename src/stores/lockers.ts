import { defineStore } from 'pinia'
import { ref, watch } from 'vue'
import { keepLockers, withLocker, withoutLocker, type Lockers } from '@/domain/lockers'
import { loadLockers, saveLockers } from '@/services/lockerStorage'
import { allDraftSessionIds } from '@/services/sessionDrafts'

export const useLockersStore = defineStore('lockers', () => {
  const lockers = ref<Lockers>(keepLockers(loadLockers(), new Set(allDraftSessionIds())))

  watch(lockers, saveLockers, { immediate: true })

  function lockerOf(sessionId: string): string {
    return lockers.value[sessionId] ?? ''
  }

  function set(sessionId: string, value: string) {
    lockers.value = withLocker(lockers.value, sessionId, value)
  }

  function clear(sessionId: string) {
    lockers.value = withoutLocker(lockers.value, sessionId)
  }

  return { lockerOf, set, clear }
})
