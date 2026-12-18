import { computed, onBeforeUnmount } from 'vue'
import { lockerReminder } from '@/domain/lockers'
import { useLockersStore } from '@/stores/lockers'

export function useLockerReminder(sessionId: string) {
  const lockers = useLockersStore()
  const reminder = computed(() => lockerReminder(lockers.lockerOf(sessionId)))

  onBeforeUnmount(() => lockers.clear(sessionId))

  return { reminder }
}
