import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useWorkoutStore } from '@/stores/workout'
import { useSessionDraftsStore } from '@/stores/sessionDrafts'
import { finishedSessions } from '@/domain/sessions'

export function useSessionDrafts() {
  const workout = useWorkoutStore()
  const { drafts } = storeToRefs(useSessionDraftsStore())

  const finished = computed(() => finishedSessions(workout.sessions, drafts.value))
  const hasDrafts = computed(() => drafts.value.length > 0)

  return { drafts, finished, hasDrafts }
}
