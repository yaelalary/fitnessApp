<script setup lang="ts">
import { ref } from 'vue'
import { useConfettiBurst } from '@/composables/useConfettiBurst'

const COLORS = ['accent', 'warmup', 'cardio', 'stretching', 'success'] as const
const SHAPES = ['strip', 'strip', 'dot'] as const

const props = withDefaults(defineProps<{ count?: number }>(), { count: 70 })

const pieces = Array.from({ length: props.count }, (_, index) => ({
  id: index,
  classes: [`confetti__piece--${COLORS[index % COLORS.length]}`, `confetti__piece--${SHAPES[index % SHAPES.length]}`],
}))

const container = ref<HTMLElement | null>(null)
useConfettiBurst(container)
</script>

<template>
  <div ref="container" class="confetti" aria-hidden="true">
    <span v-for="piece in pieces" :key="piece.id" class="confetti__piece" :class="piece.classes" />
  </div>
</template>

<style scoped>
.confetti {
  position: fixed;
  inset: 0;
  z-index: var(--z-dialog);
  overflow: hidden;
  pointer-events: none;
}

.confetti__piece {
  position: absolute;
  top: 0;
  left: 0;
  opacity: 0;
}

.confetti__piece--strip {
  width: var(--space-2);
  height: var(--space-3);
}

.confetti__piece--dot {
  width: var(--space-2);
  height: var(--space-2);
  border-radius: var(--radius-pill);
}

.confetti__piece--accent {
  background: var(--color-accent);
}

.confetti__piece--warmup {
  background: var(--color-category-warmup);
}

.confetti__piece--cardio {
  background: var(--color-category-cardio);
}

.confetti__piece--stretching {
  background: var(--color-category-stretching);
}

.confetti__piece--success {
  background: var(--color-success);
}
</style>
