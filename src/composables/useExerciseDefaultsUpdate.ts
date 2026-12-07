import { computed, ref } from 'vue'
import type { ExerciseTargets } from '@/domain/types'
import { exerciseUpdateMessage, type ExerciseUpdateSource } from '@/domain/exerciseDefaults'
import { useWorkoutStore } from '@/stores/workout'
import { useSettingsStore } from '@/stores/settings'

export interface ExerciseDefaultsUpdateState {
  busy: boolean
  error: string
}

export function useExerciseDefaultsUpdate(source: ExerciseUpdateSource) {
  const workout = useWorkoutStore()
  const settings = useSettingsStore()
  const pendingKey = ref<string | null>(null)
  const failedKey = ref<string | null>(null)
  const error = ref('')
  const confirming = ref(false)
  let answer: ((confirmed: boolean) => void) | null = null

  const dialog = computed(() => ({ open: confirming.value, message: exerciseUpdateMessage(source) }))

  function confirmUpdate(): Promise<boolean> {
    if (!settings.confirmExerciseUpdate) return Promise.resolve(true)
    answer?.(false)
    confirming.value = true
    return new Promise((resolve) => {
      answer = resolve
    })
  }

  function respond(confirmed: boolean, hideNextTime: boolean) {
    confirming.value = false
    if (confirmed && hideNextTime) settings.setConfirmExerciseUpdate(false)
    answer?.(confirmed)
    answer = null
  }

  async function apply(key: string, exerciseId: string, targets: ExerciseTargets) {
    if (!(await confirmUpdate())) return
    pendingKey.value = key
    failedKey.value = null
    try {
      await workout.updateExerciseDefaults(exerciseId, targets)
    } catch (caught) {
      failedKey.value = key
      error.value = caught instanceof Error ? caught.message : 'La mise à jour de l’exercice a échoué.'
    } finally {
      pendingKey.value = null
    }
  }

  function stateOf(key: string): ExerciseDefaultsUpdateState {
    return { busy: pendingKey.value === key, error: failedKey.value === key ? error.value : '' }
  }

  return { apply, stateOf, dialog, respond }
}
