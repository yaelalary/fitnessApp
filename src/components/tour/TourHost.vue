<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { placeTourCard, type Size } from '@/domain/tour'
import { useTourStore } from '@/stores/tour'
import { useTourTarget } from '@/composables/useTourTarget'
import { useElementSize } from '@/composables/useElementSize'
import TourCard from './TourCard.vue'
import TourSpotlight from './TourSpotlight.vue'

const CARD_GAP_PX = 20

const tour = useTourStore()
const router = useRouter()
const route = useRoute()

const shownStepId = ref<string | null>(null)
const viewport = ref<Size>({ width: window.innerWidth, height: window.innerHeight })
const card = ref<HTMLElement | null>(null)
const cardSize = useElementSize(card)

const target = computed(() => (tour.step && shownStepId.value === tour.step.id ? tour.step.target : null))
const { rect, missing } = useTourTarget(target)

const isReady = computed(() => tour.step !== null && shownStepId.value === tour.step.id && (target.value === null || rect.value !== null || missing.value))
const isMeasured = computed(() => cardSize.value.width > 0)
const cardStyle = computed(() => {
  const position = placeTourCard(rect.value, cardSize.value, viewport.value, CARD_GAP_PX)
  return { top: `${position.top}px`, left: `${position.left}px` }
})

watch(
  () => tour.step,
  async (step) => {
    shownStepId.value = null
    if (!step) return
    await router.push(step.route)
    if (tour.step?.id === step.id) shownStepId.value = step.id
  },
  { immediate: true },
)

watch(
  () => tour.active,
  (active) => {
    if (!active && route.name === 'tour-session') void router.replace({ name: 'home' })
  },
)

function createExercise() {
  tour.stop()
  void router.push({ name: 'exercise-new' })
}

function onResize() {
  viewport.value = { width: window.innerWidth, height: window.innerHeight }
}

function onKeydown(event: KeyboardEvent) {
  if (tour.active && event.key === 'Escape') tour.stop()
}

onMounted(() => {
  window.addEventListener('resize', onResize)
  window.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  window.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <template v-if="tour.step">
    <TourSpotlight :rect="rect" />
    <div v-if="isReady" ref="card" class="tour-host__card" :class="{ 'tour-host__card--measuring': !isMeasured }" :style="cardStyle">
      <TourCard
        :step="tour.step"
        :position="tour.index + 1"
        :count="tour.count"
        :is-first="tour.isFirst"
        :is-last="tour.isLast"
        @next="tour.next"
        @previous="tour.previous"
        @skip="tour.stop"
        @create="createExercise"
      />
    </div>
  </template>
</template>

<style scoped>
.tour-host__card {
  position: fixed;
  z-index: var(--z-dialog);
  width: min(calc(100vw - var(--space-4) * 2), var(--tour-card-width));
}

.tour-host__card--measuring {
  visibility: hidden;
}
</style>
