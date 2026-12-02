<script setup lang="ts">
import { computed, ref } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import AppButton from '@/components/ui/AppButton.vue'
import { useInteractionOutside } from '@/composables/useInteractionOutside'
import type { BubblePlacement } from './chartSetup'

const props = withDefaults(
  defineProps<{ x: number; y: number; placement: BubblePlacement; title: string; value: string; to?: RouteLocationRaw | null }>(),
  { to: null },
)
const emit = defineEmits<{ close: [] }>()

const root = ref<HTMLElement | null>(null)
useInteractionOutside(root, () => emit('close'))

const position = computed(() => ({ left: `${props.x}px`, top: `${props.y}px` }))
const classes = computed(() => [`bubble--${props.placement.horizontal}`, `bubble--${props.placement.vertical}`])
</script>

<template>
  <div ref="root" class="bubble" :class="classes" :style="position" @keydown.esc="emit('close')">
    <div class="bubble__text">
      <p class="small muted">{{ title }}</p>
      <p class="bubble__value">{{ value }}</p>
    </div>
    <AppButton v-if="to" size="sm" icon="forward" icon-only label="Voir l’exercice dans la séance" :to="to" />
  </div>
</template>

<style scoped>
.bubble {
  --shift-x: -50%;
  --shift-y: calc(-100% - var(--space-3));
  position: absolute;
  z-index: var(--z-sticky);
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-3);
  border: var(--border-width) solid var(--color-border);
  border-radius: var(--radius-md);
  background: var(--color-surface);
  box-shadow: var(--shadow-raised);
  white-space: nowrap;
  translate: var(--shift-x) var(--shift-y);
}

.bubble--start {
  --shift-x: calc(-1 * var(--space-3));
}

.bubble--end {
  --shift-x: calc(-100% + var(--space-3));
}

.bubble--below {
  --shift-y: var(--space-3);
}

.bubble__value {
  font-weight: var(--weight-semibold);
}
</style>
