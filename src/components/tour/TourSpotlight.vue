<script setup lang="ts">
import { computed } from 'vue'
import type { Box } from '@/domain/tour'

const props = defineProps<{ rect: Box | null }>()

const holeStyle = computed(() =>
  props.rect
    ? { top: `${props.rect.top}px`, left: `${props.rect.left}px`, width: `${props.rect.width}px`, height: `${props.rect.height}px` }
    : undefined,
)
</script>

<template>
  <div class="spotlight" aria-hidden="true">
    <div v-if="rect" class="spotlight__hole" :style="holeStyle" />
    <div v-else class="spotlight__veil" />
  </div>
</template>

<style scoped>
.spotlight {
  position: fixed;
  inset: 0;
  z-index: var(--z-dialog);
  overflow: hidden;
}

.spotlight__veil {
  position: absolute;
  inset: 0;
  background: var(--color-overlay);
}

.spotlight__hole {
  position: absolute;
  box-sizing: content-box;
  padding: var(--space-2);
  translate: calc(var(--space-2) * -1) calc(var(--space-2) * -1);
  border-radius: var(--radius-md);
  box-shadow: 0 0 0 100vmax var(--color-overlay);
  transition:
    top var(--duration-medium) var(--easing),
    left var(--duration-medium) var(--easing),
    width var(--duration-medium) var(--easing),
    height var(--duration-medium) var(--easing);
}

@media (prefers-reduced-motion: reduce) {
  .spotlight__hole {
    transition: none;
  }
}
</style>
