import { computed, ref, watch } from 'vue'
import type { Exercise, Session, SessionEntry } from '@/domain/types'
import { cloneData, findById, moveItem, removeById, upsertById } from '@/domain/collections'
import { completeAllEntries, createEntry, findLastEntry, withCurrentExerciseNames } from '@/domain/sessions'
import { loadSessionDraft } from '@/services/sessionDrafts'
import { useWorkoutStore } from '@/stores/workout'
import { useRestStore } from '@/stores/rest'
import { useSessionDraftsStore } from '@/stores/sessionDrafts'

export function useSessionEditor(sessionId: string) {
  const workout = useWorkoutStore()
  const rest = useRestStore()
  const drafts = useSessionDraftsStore()
  const profileId = workout.activeProfile?.id ?? ''

  const saved = computed(() => findById(workout.sessions, sessionId) ?? null)
  const initialDraft = loadSessionDraft(profileId, sessionId)
  const session = ref<Session | null>(initialDraft ?? (saved.value ? cloneData(saved.value) : null))
  const hasUnsavedChanges = ref(initialDraft !== null)

  watch(
    session,
    (current) => {
      if (!current) return
      drafts.save(profileId, current)
      hasUnsavedChanges.value = true
    },
    { deep: true },
  )

  function update(changes: Partial<Session>) {
    if (session.value) session.value = { ...session.value, ...changes }
  }

  function updateEntry(entry: SessionEntry) {
    if (session.value) update({ entries: upsertById(session.value.entries, entry) })
  }

  function removeEntry(entryId: string) {
    if (session.value) update({ entries: removeById(session.value.entries, entryId) })
  }

  function moveEntry(fromIndex: number, toIndex: number) {
    if (session.value) update({ entries: moveItem(session.value.entries, fromIndex, toIndex) })
  }

  function completeAll() {
    if (session.value) session.value = completeAllEntries(session.value)
  }

  function addExercise(exercise: Exercise) {
    if (!session.value) return
    const previous = findLastEntry(workout.sessions, exercise.id, sessionId)
    update({ entries: [...session.value.entries, createEntry(exercise, exercise.defaults, previous)] })
  }

  function previousEntryFor(exerciseId: string): SessionEntry | null {
    return findLastEntry(workout.sessions, exerciseId, sessionId)
  }

  async function save() {
    if (!session.value) return
    await workout.saveSession(withCurrentExerciseNames(session.value, workout.exercisesById))
    drafts.clear(profileId, sessionId)
    hasUnsavedChanges.value = false
    rest.stopForSession(sessionId)
  }

  function discard() {
    drafts.clear(profileId, sessionId)
    hasUnsavedChanges.value = false
    rest.stopForSession(sessionId)
  }

  async function remove() {
    if (saved.value) await workout.deleteSession(sessionId)
    discard()
  }

  return {
    session,
    saved,
    hasUnsavedChanges,
    update,
    updateEntry,
    removeEntry,
    moveEntry,
    completeAll,
    addExercise,
    previousEntryFor,
    save,
    discard,
    remove,
  }
}
