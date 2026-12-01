<script setup lang="ts">
import type { Exercise } from '@/domain/types'
import { validateExerciseName } from '@/domain/exercises'
import { useExerciseRename } from '@/composables/useExerciseRename'
import InlineTextForm from '@/components/ui/InlineTextForm.vue'

const props = defineProps<{ exercise: Exercise }>()
const emit = defineEmits<{ done: [] }>()

const { busy, error, rename } = useExerciseRename()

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
