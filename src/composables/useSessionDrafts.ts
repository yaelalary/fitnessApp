import { computed } from 'vue'
import { useWorkoutStore } from '@/stores/workout'
import { listSessionDrafts } from '@/services/sessionDrafts'
import { finishedSessions, sortSessionsDesc } from '@/domain/sessions'

export function useSessionDrafts() {
  const workout = useWorkoutStore()

  const drafts = computed(() => (workout.activeProfile ? sortSessionsDesc(listSessionDrafts(workout.activeProfile.id)) : []))
  const finished = computed(() => finishedSessions(workout.sessions, drafts.value))
  const hasDrafts = computed(() => drafts.value.length > 0)

  return { drafts, finished, hasDrafts }
}
