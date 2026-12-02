<script setup lang="ts">
import type { Exercise } from '@/domain/types'
import { validateExerciseName } from '@/domain/exercises'
import { useExerciseEdit } from '@/composables/useExerciseEdit'
import InlineTextForm from '@/components/ui/InlineTextForm.vue'

const props = defineProps<{ exercise: Exercise }>()
const emit = defineEmits<{ done: [] }>()

const { busy, error, rename } = useExerciseEdit()

async function submit(name: string) {
  if (await rename(props.exercise.id, props.exercise.name, name)) emit('done')
}
</script>

<template>
  <InlineTextForm
    :initial-value="exercise.name"
    label="Nom de l’exercice"
    submit-label="Valider le nom"
    :validate="validateExerciseName"
    :busy="busy"
    :error="error"
    @submit="submit"
    @cancel="emit('done')"
  />
</template>
