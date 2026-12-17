import { computed, ref } from 'vue'
import { notificationState } from '@/domain/notifications'
import {
  notificationAccess,
  requestNotificationAccess,
  showNotification,
  type AppNotification,
} from '@/services/notifications'
import { useSettingsStore } from '@/stores/settings'

export function useNotificationAccess() {
  const settings = useSettingsStore()
  const access = ref(notificationAccess())
  const requesting = ref(false)
  const testFailed = ref(false)

  const state = computed(() => notificationState(access.value, settings.notificationsEnabled))

  async function request() {
    requesting.value = true
    access.value = await requestNotificationAccess()
    requesting.value = false
    if (access.value === 'granted') settings.setNotificationsEnabled(true)
  }

  function setEnabled(enabled: boolean) {
    testFailed.value = false
    settings.setNotificationsEnabled(enabled)
  }

  async function sendTest(notification: AppNotification) {
    testFailed.value = !(await showNotification(notification))
  }

  return { state, requesting, testFailed, request, setEnabled, sendTest }
}
