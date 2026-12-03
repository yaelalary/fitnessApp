<script setup lang="ts">
import { computed } from 'vue'
import { movementImageUrls, type Movement } from '@/domain/movements'
import ExerciseThumb from '@/components/exercises/ExerciseThumb.vue'
import ImageCarousel from '@/components/ui/ImageCarousel.vue'

const props = defineProps<{ movement: Movement }>()

const frames = computed(() =>
  movementImageUrls(props.movement).map((src, index) => ({
    key: src,
    src,
    alt: `${props.movement.name} : image ${index + 1}`,
  })),
)
const carouselLabel = computed(() => `Images du mouvement ${props.movement.name}`)
const hasInstructions = computed(() => props.movement.instructions.length > 0)
</script>

<template>
  <div class="stack">
    <ImageCarousel :slides="frames" :label="carouselLabel">
      <template #slide="{ slide }">
        <ExerciseThumb :src="slide.src" :alt="slide.alt" size="wide" />
      </template>
    </ImageCarousel>
    <details v-if="hasInstructions" class="demo__instructions">
      <summary>Consignes (en anglais)</summary>
      <ol class="demo__steps">
        <li v-for="step in movement.instructions" :key="step">{{ step }}</li>
      </ol>
    </details>
  </div>
</template>

<style scoped>
.demo__instructions summary {
  padding: var(--space-2) 0;
  color: var(--color-text-muted);
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  cursor: pointer;
}

.demo__steps {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding-inline-start: var(--space-5);
  list-style: decimal;
}
</style>
