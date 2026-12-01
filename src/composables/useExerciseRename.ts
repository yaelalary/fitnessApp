import { useWorkoutStore } from '@/stores/workout'
import { useAsyncAction } from './useAsyncAction'

export function useExerciseRename() {
  const workout = useWorkoutStore()
  const { busy, error, run } = useAsyncAction()

  async function rename(exerciseId: string, currentName: string, name: string): Promise<boolean> {
    if (name.trim() === currentName) return true
    return (await run(() => workout.renameExercise(exerciseId, name).then(() => true))) === true
  }

  return { busy, error, rename }
}
