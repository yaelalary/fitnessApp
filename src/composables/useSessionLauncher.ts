import { computed } from 'vue'
import { useRouter } from 'vue-router'
import type { Routine, Session } from '@/domain/types'
import { createEmptySession, createSessionFromRoutine } from '@/domain/sessions'
import { useWorkoutStore } from '@/stores/workout'
import { useSessionDraftsStore } from '@/stores/sessionDrafts'

export function useSessionLauncher() {
  const router = useRouter()
  const workout = useWorkoutStore()
  const drafts = useSessionDraftsStore()

  const canStart = computed(() => drafts.canStart)

  function open(session: Session) {
    const profile = workout.activeProfile
    if (!profile || !drafts.canStart) return
    drafts.save(profile.id, session)
    router.push({ name: 'session', params: { id: session.id } })
  }

  function startFromRoutine(routine: Routine) {
    open(createSessionFromRoutine(routine, workout.exercisesById, workout.sessions))
  }

  function startEmpty() {
    open(createEmptySession())
  }

  return { canStart, startFromRoutine, startEmpty }
}
