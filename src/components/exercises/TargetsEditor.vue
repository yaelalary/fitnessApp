<script setup lang="ts">
import { computed } from 'vue'
import type { CategoryId, ExerciseTargets } from '@/domain/types'
import type { ExerciseField } from '@/domain/exercises'
import type { ValidationErrors } from '@/domain/validation'
import type { CardioSettingId } from '@/domain/cardioSettings'
import { categoryOf } from '@/domain/categories'
import { NO_TARGET_CHANGES, type TargetChanges } from '@/domain/exerciseDefaults'
import ErrorMessage from '@/components/ui/ErrorMessage.vue'
import TargetIntervalsEditor from './TargetIntervalsEditor.vue'
import TargetSetsEditor from './TargetSetsEditor.vue'
import RestField from './RestField.vue'

const props = withDefaults(
  defineProps<{
    targets: ExerciseTargets
    category: CategoryId
    settings?: CardioSettingId[]
    errors?: ValidationErrors<ExerciseField>
    changes?: TargetChanges
  }>(),
  { errors: () => ({}), settings: () => [], changes: () => NO_TARGET_CHANGES },
)

const emit = defineEmits<{ 'update:targets': [value: ExerciseTargets] }>()

const config = computed(() => categoryOf(props.category))
const restChanged = computed(() => props.changes.restSeconds)
const setsError = computed(() => props.errors.sets ?? props.errors.reps ?? props.errors.weightKg ?? '')

function update<K extends keyof ExerciseTargets>(key: K, value: ExerciseTargets[K]) {
  emit('update:targets', { ...props.targets, [key]: value })
}
</script>

<template>
  <div v-if="config.tracking === 'sets'" class="stack">
    <TargetSetsEditor :targets="targets" :config="config" :changes="changes" @update:targets="emit('update:targets', $event)" />
    <ErrorMessage v-if="setsError" :message="setsError" />
    <RestField v-if="config.usesRest" :changed="restChanged" :model-value="targets.restSeconds" :error="errors.restSeconds" @update:model-value="update('restSeconds', $event)" />
  </div>
  <TargetIntervalsEditor v-else :targets="targets" :settings="settings" :changes="changes" @update:targets="emit('update:targets', $event)" />
</template>
