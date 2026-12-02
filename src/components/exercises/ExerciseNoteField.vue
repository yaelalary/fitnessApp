<script setup lang="ts">
import { computed } from 'vue'
import type { Exercise } from '@/domain/types'
import { useExerciseEdit } from '@/composables/useExerciseEdit'
import NoteField from '@/components/ui/NoteField.vue'

const props = defineProps<{ exercise: Exercise }>()

const { error, saveNotes } = useExerciseEdit()
const errorMessage = computed(() => error.value ?? '')

function save(notes: string) {
  void saveNotes(props.exercise.id, props.exercise.notes, notes)
}
</script>

<template>
  <NoteField
    :model-value="exercise.notes"
    label="Notes sur l’exercice"
    placeholder="Réglages, prise, consignes… visibles à chaque séance"
    :error="errorMessage"
    @update:model-value="save"
  />
</template>
