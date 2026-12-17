import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { loadSettings, saveSettings } from '@/services/settingsStorage'
import type { Handedness } from '@/domain/handedness'
import { withOnboardedProfile } from '@/domain/onboarding'

export const useSettingsStore = defineStore('settings', () => {
  const initial = loadSettings()
  const gistId = ref(initial.gistId)
  const token = ref(initial.token)
  const activeProfileId = ref<string | null>(initial.activeProfileId)
  const handedness = ref<Handedness>(initial.handedness)
  const onboardedProfileIds = ref<string[]>(initial.onboardedProfileIds)
  const confirmExerciseUpdate = ref(initial.confirmExerciseUpdate)
  const notificationsEnabled = ref(initial.notificationsEnabled)

  const isGistConnected = computed(() => gistId.value.trim() !== '' && token.value.trim() !== '')

  watch([gistId, token, activeProfileId, handedness, onboardedProfileIds, confirmExerciseUpdate, notificationsEnabled], () => {
    saveSettings({
      gistId: gistId.value,
      token: token.value,
      activeProfileId: activeProfileId.value,
      handedness: handedness.value,
      onboardedProfileIds: onboardedProfileIds.value,
      confirmExerciseUpdate: confirmExerciseUpdate.value,
      notificationsEnabled: notificationsEnabled.value,
    })
  })

  function setConnection(nextGistId: string, nextToken: string) {
    gistId.value = nextGistId.trim()
    token.value = nextToken.trim()
  }

  function clearConnection() {
    gistId.value = ''
    token.value = ''
  }

  function setActiveProfile(profileId: string | null) {
    activeProfileId.value = profileId
  }

  function setHandedness(next: Handedness) {
    handedness.value = next
  }

  function setConfirmExerciseUpdate(next: boolean) {
    confirmExerciseUpdate.value = next
  }

  function setNotificationsEnabled(next: boolean) {
    notificationsEnabled.value = next
  }

  function markOnboarded(profileId: string) {
    onboardedProfileIds.value = withOnboardedProfile(onboardedProfileIds.value, profileId)
  }

  return {
    gistId,
    token,
    activeProfileId,
    handedness,
    onboardedProfileIds,
    confirmExerciseUpdate,
    notificationsEnabled,
    isGistConnected,
    setConnection,
    clearConnection,
    setActiveProfile,
    setHandedness,
    markOnboarded,
    setConfirmExerciseUpdate,
    setNotificationsEnabled,
  }
})
