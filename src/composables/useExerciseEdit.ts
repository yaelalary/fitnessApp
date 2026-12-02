import { useWorkoutStore } from '@/stores/workout'
import { useAsyncAction } from './useAsyncAction'

export function useExerciseEdit() {
  const workout = useWorkoutStore()
  const { busy, error, run } = useAsyncAction()

  async function saveIfChanged(current: string, next: string, save: () => Promise<void>): Promise<boolean> {
    if (next.trim() === current.trim()) return true
    return (await run(() => save().then(() => true))) === true
  }

  function rename(exerciseId: string, currentName: string, name: string): Promise<boolean> {
    return saveIfChanged(currentName, name, () => workout.renameExercise(exerciseId, name))
  }

  function saveNotes(exerciseId: string, currentNotes: string, notes: string): Promise<boolean> {
    return saveIfChanged(currentNotes, notes, () => workout.updateExerciseNotes(exerciseId, notes))
  }

  return { busy, error, rename, saveNotes }
}
