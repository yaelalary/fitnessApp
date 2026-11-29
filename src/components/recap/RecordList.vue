<script setup lang="ts">
import { computed } from 'vue'
import type { SessionRecord } from '@/domain/recap'
import type { IconName } from '@/components/ui/icons'
import { METRICS } from '@/domain/metrics'
import { formatWithUnit } from '@/domain/numbers'
import IconList from '@/components/ui/IconList.vue'

const props = defineProps<{ records: SessionRecord[] }>()

const RECORD_ICON: IconName = 'trophy'

const rows = computed(() =>
  props.records.map((record) => {
    const metric = METRICS[record.metricId]
    return {
      id: record.id,
      icon: RECORD_ICON,
      exerciseName: record.exerciseName,
      result: `${metric.label} : ${formatWithUnit(record.value, metric.unit)}`,
      previous: `Avant : ${formatWithUnit(record.previousBest, metric.unit)}`,
    }
  }),
)
</script>

<template>
  <IconList v-slot="{ item }" :items="rows">
    <p class="record__name">{{ item.exerciseName }}</p>
    <p>{{ item.result }}</p>
    <p class="muted small">{{ item.previous }}</p>
  </IconList>
</template>

<style scoped>
.record__name {
  font-weight: var(--weight-semibold);
}
</style>
