<script setup lang="ts">
import { computed } from 'vue'
import type { Exercise } from '@/domain/types'
import DragHandle from '@/components/ui/DragHandle.vue'
import StepNumber from '@/components/ui/StepNumber.vue'
import ExerciseThumb from './ExerciseThumb.vue'

const props = withDefaults(defineProps<{ exercise: Exercise; imageSrc: string | null; position?: number; muted?: boolean }>(), {
  position: undefined,
  muted: false,
})

const photoAlt = computed(() => props.exercise.machine || props.exercise.name)
</script>

<template>
  <article class="card compact" :class="{ 'compact--muted': muted }">
    <ExerciseThumb :src="imageSrc" :alt="photoAlt" size="sm" />
    <p class="compact__name truncate">{{ exercise.name }}</p>
    <StepNumber v-if="position" :value="position" />
    <DragHandle :item-label="exercise.name" />
  </article>
</template>

<style scoped>
.compact {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-3);
}

.compact--muted {
  background: var(--color-surface-sunken);
  box-shadow: none;
}

.compact__name {
  flex: 1;
  min-width: 0;
  font-weight: var(--weight-semibold);
}
</style>
