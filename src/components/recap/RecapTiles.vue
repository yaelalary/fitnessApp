<script setup lang="ts">
import { computed } from 'vue'
import type { SessionSummary } from '@/domain/sessions'
import { formatMass, formatNumber } from '@/domain/numbers'
import { METRICS } from '@/domain/metrics'
import StatTile from '@/components/ui/StatTile.vue'

const props = defineProps<{ summary: SessionSummary }>()

const tiles = computed(() =>
  [
    { label: 'Exercices', value: formatNumber(props.summary.exerciseCount), unit: '', shown: true },
    { label: 'Séries', value: formatNumber(props.summary.completedSetCount), unit: '', shown: props.summary.setCount > 0 },
    { label: METRICS.volume.label, ...formatMass(props.summary.volumeKg), shown: props.summary.volumeKg > 0 },
    { label: 'Cardio', value: formatNumber(Math.round(props.summary.cardioMinutes)), unit: 'min', shown: props.summary.cardioMinutes > 0 },
  ].filter((tile) => tile.shown),
)
</script>

<template>
  <div class="grid-2">
    <StatTile v-for="tile in tiles" :key="tile.label" :label="tile.label" :value="tile.value" :unit="tile.unit" />
  </div>
</template>
