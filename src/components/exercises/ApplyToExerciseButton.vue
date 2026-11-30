<script lang="ts">
export interface ExerciseUpdateProps {
  upToDate: boolean
  busy: boolean
  error: string
}
</script>

<script setup lang="ts">
import AppButton from '@/components/ui/AppButton.vue'

defineProps<{ upToDate: boolean; busy: boolean }>()
const emit = defineEmits<{ apply: [] }>()
</script>

<template>
  <AppButton v-if="!upToDate" size="sm" variant="ghost" icon="refresh" :loading="busy" @click="emit('apply')">Mettre à jour l’exercice</AppButton>
</template>
