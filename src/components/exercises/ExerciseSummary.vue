<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Exercise } from '@/domain/types'
import { describeEquipment } from '@/domain/exercises'
import AppButton from '@/components/ui/AppButton.vue'
import CategoryBadge from './CategoryBadge.vue'
import ExerciseNameEditor from './ExerciseNameEditor.vue'
import ExerciseThumb from './ExerciseThumb.vue'
import ZoomableThumb from './ZoomableThumb.vue'

const props = withDefaults(
  defineProps<{
    exercise: Exercise
    imageSrc: string | null
    detail?: string
    zoomable?: boolean
    renamable?: boolean
    hideEquipment?: boolean
  }>(),
  { detail: '', zoomable: false, renamable: false, hideEquipment: false },
)

defineSlots<{ default?(): unknown }>()

const editingName = ref(false)
const renameLabel = computed(() => `Renommer ${props.exercise.name}`)

const equipment = computed(() => (props.hideEquipment ? '' : describeEquipment(props.exercise)))
const photoAlt = computed(() => props.exercise.machine || props.exercise.name)
</script>

<template>
  <div class="summary">
    <ZoomableThumb v-if="zoomable" :src="imageSrc" :alt="photoAlt" size="sm" />
    <ExerciseThumb v-else :src="imageSrc" :alt="photoAlt" size="sm" />
    <div class="summary__text">
      <ExerciseNameEditor v-if="editingName" :exercise="exercise" @done="editingName = false" />
      <div v-else class="summary__title">
        <p class="summary__name truncate">{{ exercise.name }}</p>
        <AppButton v-if="renamable" size="sm" variant="ghost" icon="edit" icon-only :label="renameLabel" @click="editingName = true" />
      </div>
      <p v-if="equipment" class="muted small truncate">{{ equipment }}</p>
      <div class="cluster">
        <CategoryBadge :category="exercise.category" />
        <span v-if="detail" class="muted small">{{ detail }}</span>
      </div>
    </div>
    <slot />
  </div>
</template>

<style scoped>
.summary {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-width: 0;
}

.summary__text {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 0;
}

.summary__title {
  display: flex;
  align-items: center;
  gap: var(--space-1);
  min-width: 0;
}

.summary__name {
  font-weight: var(--weight-semibold);
}
</style>
