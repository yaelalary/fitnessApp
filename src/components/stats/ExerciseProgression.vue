<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Exercise, Session } from '@/domain/types'
import { METRICS, type MetricId } from '@/domain/metrics'
import { categoryOf } from '@/domain/categories'
import { buildProgression, summarizeProgression } from '@/domain/stats'
import { formatNumber, formatSignedPercent, formatWithUnit } from '@/domain/numbers'
import SegmentedControl from '@/components/ui/SegmentedControl.vue'
import StatTile from '@/components/ui/StatTile.vue'
import ProgressChart from './ProgressChart.vue'
import ProgressTable from './ProgressTable.vue'

const props = defineProps<{ exercise: Exercise; sessions: Session[] }>()

const metricOptions = computed(() => categoryOf(props.exercise.category).metrics.map((id) => ({ value: id, label: METRICS[id].label })))
const metricId = ref<MetricId>(metricOptions.value[0]?.value ?? 'maxWeight')
const metric = computed(() => METRICS[metricId.value])
const hasMetricChoice = computed(() => metricOptions.value.length > 1)

const points = computed(() => buildProgression(props.sessions, props.exercise.id, metricId.value))
const summary = computed(() => summarizeProgression(points.value))
const summaryTiles = computed(() => {
  if (!summary.value) return []
  const unit = metric.value.unit
  const change = summary.value.changePercent
  return [
    { label: 'Dernière', value: formatNumber(summary.value.last), unit },
    { label: 'Record', value: formatNumber(summary.value.best), unit },
    {
      label: 'Évolution',
      value: change === null ? '—' : formatSignedPercent(change),
      unit: change === null ? '' : '%',
      hint: `depuis ${formatWithUnit(summary.value.first, unit)}`,
    },
  ]
})
</script>

<template>
  <SegmentedControl v-if="hasMetricChoice" v-model="metricId" :options="metricOptions" label="Mesure" />

  <p v-if="summary === null" class="muted">Pas encore de valeur pour cette mesure.</p>
  <template v-else>
    <div class="grid-3">
      <StatTile
        v-for="tile in summaryTiles"
        :key="tile.label"
        :label="tile.label"
        :value="tile.value"
        :unit="tile.unit"
        :hint="tile.hint"
      />
    </div>
    <div class="card stack">
      <h3 class="section-title">{{ metric.label }}</h3>
      <ProgressChart :points="points" :label="metric.label" :unit="metric.unit" />
      <ProgressTable :points="points" :label="metric.label" :unit="metric.unit" />
    </div>
  </template>
</template>
