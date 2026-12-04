<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import AppButton from '@/components/ui/AppButton.vue'
import MascotSpeech from '@/components/mascot/MascotSpeech.vue'
import type { TourStep } from './tourSteps'

const props = defineProps<{ step: TourStep; position: number; count: number; isFirst: boolean; isLast: boolean }>()
const emit = defineEmits<{ next: []; previous: []; skip: []; create: [] }>()

const primary = ref<InstanceType<typeof AppButton> | null>(null)
const progress = computed(() => `${props.position} / ${props.count}`)
const progressLabel = computed(() => `Étape ${props.position} sur ${props.count}`)

watch(
  () => props.step.id,
  async () => {
    await nextTick()
    const element = primary.value?.$el
    if (element instanceof HTMLElement) element.focus()
  },
  { immediate: true },
)
</script>

<template>
  <div class="tour-card" role="dialog" aria-modal="true" :aria-label="step.title">
    <MascotSpeech :key="step.id" :gesture="step.gesture" :expression="step.expression" size="sm">
      <div class="stack tour-card__bubble">
        <div class="split tour-card__header">
          <h2 class="tour-card__title">{{ step.title }}</h2>
          <div class="tour-card__meta">
            <span class="muted small tour-card__progress" :aria-label="progressLabel">{{ progress }}</span>
            <AppButton size="sm" variant="ghost" icon="close" icon-only label="Quitter la visite" @click="emit('skip')" />
          </div>
        </div>
        <p>{{ step.message }}</p>
        <div v-if="isLast" class="tour-card__actions tour-card__actions--wrap">
          <AppButton size="sm" variant="ghost" @click="emit('next')">Plus tard</AppButton>
          <AppButton ref="primary" size="sm" variant="primary" icon="plus" @click="emit('create')">Créer un exercice</AppButton>
        </div>
        <div v-else class="tour-card__actions">
          <AppButton v-if="isFirst" size="sm" variant="ghost" @click="emit('skip')">Passer</AppButton>
          <AppButton v-else size="sm" variant="ghost" icon="back" @click="emit('previous')">Précédent</AppButton>
          <AppButton ref="primary" size="sm" variant="primary" icon="forward" @click="emit('next')">Suivant</AppButton>
        </div>
      </div>
    </MascotSpeech>
  </div>
</template>

<style scoped>
.tour-card__bubble {
  gap: var(--space-2);
}

.tour-card__title {
  font-family: var(--font-display);
  font-size: var(--text-lg);
  font-weight: var(--weight-bold);
}

.tour-card__header {
  align-items: flex-start;
}

.tour-card__meta {
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--space-1);
  margin-block: calc(-1 * var(--space-2));
  margin-inline-end: calc(-1 * var(--space-2));
}

.tour-card__progress {
  white-space: nowrap;
}

.tour-card__actions {
  display: flex;
  justify-content: space-between;
  gap: var(--space-1);
}

.tour-card__actions--wrap {
  flex-wrap: wrap;
}

.tour-card__actions--wrap > :last-child {
  margin-left: auto;
}
</style>
