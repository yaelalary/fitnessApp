import { computed, ref, watch } from 'vue'
import { exerciseOptionGroups } from '@/domain/exercises'
import { followedExercises } from '@/domain/stats'
import { isSameData } from '@/domain/collections'
import { useWorkoutStore } from '@/stores/workout'
import { useAsyncAction } from './useAsyncAction'

export function useFollowedExercises() {
  const workout = useWorkoutStore()
  const { busy, error, run } = useAsyncAction()

  const draftIds = ref<string[]>([...workout.followedExerciseIds])
  const followed = computed(() => followedExercises(workout.exercises, workout.followedExerciseIds))
  const optionGroups = computed(() => exerciseOptionGroups(workout.exercises))
  const selectedId = ref(followed.value[0]?.id ?? '')
  const selected = computed(() => followed.value.find((exercise) => exercise.id === selectedId.value) ?? null)

  watch(
    () => workout.followedExerciseIds,
    (ids) => {
      draftIds.value = [...ids]
    },
  )

  watch(followed, (exercises, previous) => {
    const added = exercises.find((exercise) => !previous.some((old) => old.id === exercise.id))
    if (added) selectedId.value = added.id
    else if (!selected.value) selectedId.value = exercises[0]?.id ?? ''
  })

  async function saveDraft() {
    if (isSameData(draftIds.value, workout.followedExerciseIds)) return
    const ids = [...draftIds.value]
    const saved = await run(async () => {
      await workout.saveFollowedExercises(ids)
      return true
    })
    if (!saved) draftIds.value = [...workout.followedExerciseIds]
  }

  return { draftIds, followed, optionGroups, selectedId, selected, busy, error, saveDraft }
}
