import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import type { Session } from '@/domain/types'
import { canStartSession, sortSessionsDesc } from '@/domain/sessions'
import { clearSessionDraft, listSessionDrafts, saveSessionDraft } from '@/services/sessionDrafts'
import { useWorkoutStore } from './workout'

export const useSessionDraftsStore = defineStore('sessionDrafts', () => {
  const workout = useWorkoutStore()
  const drafts = ref<Session[]>([])

  function refresh() {
    const profileId = workout.activeProfile?.id
    drafts.value = profileId ? sortSessionsDesc(listSessionDrafts(profileId)) : []
  }

  watch(() => workout.activeProfile?.id, refresh, { immediate: true })

  const canStart = computed(() => canStartSession(drafts.value))

  function save(profileId: string, session: Session) {
    saveSessionDraft(profileId, session)
    refresh()
  }

  function clear(profileId: string, sessionId: string) {
    clearSessionDraft(profileId, sessionId)
    refresh()
  }

  return { drafts, canStart, save, clear }
})
