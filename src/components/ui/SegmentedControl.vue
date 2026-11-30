<script setup lang="ts" generic="T extends string | null">
import { computed, ref } from 'vue'
import { useScrollEdges } from '@/composables/useScrollEdges'

export interface SegmentOption<V> {
  value: V
  label: string
}

defineProps<{ modelValue: T; options: SegmentOption<T>[]; label: string }>()

defineEmits<{ 'update:modelValue': [value: T] }>()

const track = ref<HTMLElement | null>(null)
const { hiddenBefore, hiddenAfter } = useScrollEdges(track)
const trackClasses = computed(() => ({
  'segmented__track--fade-start': hiddenBefore.value,
  'segmented__track--fade-end': hiddenAfter.value,
}))
</script>

<template>
  <div class="segmented">
    <div ref="track" class="segmented__track" :class="trackClasses" role="radiogroup" :aria-label="label">
      <button
        v-for="option in options"
        :key="String(option.value)"
        type="button"
        role="radio"
        class="segmented__option"
        :aria-checked="option.value === modelValue"
        @click="$emit('update:modelValue', option.value)"
      >
        {{ option.label }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.segmented {
  border-radius: var(--radius-md);
  background: var(--color-surface-sunken);
}

.segmented__track {
  --fade-start: var(--mask-solid);
  --fade-end: var(--mask-solid);
  display: flex;
  gap: var(--space-1);
  overflow-x: auto;
  padding: var(--space-1);
  scrollbar-width: none;
  mask-image: linear-gradient(
    to right,
    var(--fade-start),
    var(--mask-solid) var(--scroll-fade-size),
    var(--mask-solid) calc(100% - var(--scroll-fade-size)),
    var(--fade-end)
  );
}

.segmented__track--fade-start {
  --fade-start: transparent;
}

.segmented__track--fade-end {
  --fade-end: transparent;
}

.segmented__option {
  flex: 1 0 auto;
  min-height: var(--tap-size-sm);
  padding: 0 var(--space-3);
  border: none;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-text-muted);
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  cursor: pointer;
  white-space: nowrap;
}

.segmented__option[aria-checked='true'] {
  background: var(--color-surface);
  color: var(--color-text);
  box-shadow: var(--shadow-raised);
}
</style>
