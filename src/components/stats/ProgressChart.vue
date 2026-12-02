<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { Line } from 'vue-chartjs'
import type { ActiveElement, Chart, ChartData, ChartEvent, ChartOptions } from 'chart.js'
import type { ProgressPoint } from '@/domain/stats'
import { formatShortDate } from '@/domain/dates'
import { formatWithUnit } from '@/domain/numbers'
import { sessionEntryRoute } from '@/router/sessionLinks'
import { useThemeTokens } from '@/composables/useThemeTokens'
import ChartFrame from './ChartFrame.vue'
import ChartPointBubble from './ChartPointBubble.vue'
import { baseChartOptions, bubblePlacement, CHART_TOKENS, type ChartTokens } from './chartSetup'

const HOVER_CAPABLE = '(hover: hover) and (pointer: fine)'
const POINT_RADIUS = 5
const SELECTED_POINT_RADIUS = 7

interface Selection {
  index: number
  x: number
  y: number
  width: number
  height: number
}

const props = defineProps<{ points: ProgressPoint[]; label: string; unit: string }>()

const tokens = useThemeTokens(CHART_TOKENS)
const selection = ref<Selection | null>(null)

watch(
  () => props.points,
  () => {
    selection.value = null
  },
)

const pointRadii = computed(() =>
  props.points.map((_, index) => (index === selection.value?.index ? SELECTED_POINT_RADIUS : POINT_RADIUS)),
)

const data = computed<ChartData<'line'>>(() => ({
  labels: props.points.map((point) => formatShortDate(point.date)),
  datasets: [
    {
      label: props.label,
      data: props.points.map((point) => point.value),
      borderColor: tokens.value['--color-chart-series'],
      backgroundColor: tokens.value['--color-chart-series'],
      pointBorderColor: tokens.value['--color-surface'],
      borderWidth: 2,
      pointBorderWidth: 2,
      pointRadius: pointRadii.value,
      pointHoverRadius: SELECTED_POINT_RADIUS,
      pointHitRadius: 16,
      tension: 0,
    },
  ],
}))

function select(active: ActiveElement | undefined, chart: Chart) {
  selection.value = active
    ? { index: active.index, x: active.element.x, y: active.element.y, width: chart.width, height: chart.height }
    : null
}

function selectPoint(_event: ChartEvent, elements: ActiveElement[], chart: Chart) {
  select(elements[0], chart)
}

function pointUnderPointer(event: ChartEvent, chart: Chart): ActiveElement | undefined {
  return event.native ? chart.getElementsAtEventForMode(event.native, 'nearest', { intersect: true }, false)[0] : undefined
}

function previewPoint(event: ChartEvent, _elements: ActiveElement[], chart: Chart) {
  const hovered = pointUnderPointer(event, chart)
  chart.canvas.style.cursor = hovered ? 'pointer' : 'default'
  if (hovered && hovered.index !== selection.value?.index && window.matchMedia(HOVER_CAPABLE).matches) select(hovered, chart)
}

function closeOnMouseLeave(event: PointerEvent) {
  if (event.pointerType === 'mouse') closeBubble()
}

const options = computed(() => {
  const base = baseChartOptions(tokens.value as ChartTokens, (value) => formatWithUnit(value, props.unit)) as ChartOptions<'line'>
  return {
    ...base,
    onClick: selectPoint,
    onHover: previewPoint,
    plugins: { ...base.plugins, tooltip: { enabled: false } },
  } satisfies ChartOptions<'line'>
})

const selectedPoint = computed(() => (selection.value ? (props.points[selection.value.index] ?? null) : null))

const bubble = computed(() => {
  const current = selection.value
  const point = selectedPoint.value
  if (!current || !point) return null
  return {
    x: current.x,
    y: current.y,
    placement: bubblePlacement(current.x, current.y, current.width, current.height),
    title: formatShortDate(point.date),
    value: formatWithUnit(point.value, props.unit),
    to: point.source ? sessionEntryRoute(point.source.sessionId, point.source.entryId) : null,
  }
})

const ready = computed(() => Boolean(tokens.value['--color-chart-series']))
const frameLabel = computed(() => `Évolution : ${props.label}`)

function closeBubble() {
  selection.value = null
}
</script>

<template>
  <div class="progress-chart" @pointerleave="closeOnMouseLeave">
    <ChartFrame :label="frameLabel">
      <Line v-if="ready" :data="data" :options="options" />
    </ChartFrame>
    <ChartPointBubble v-if="bubble" v-bind="bubble" @close="closeBubble" />
  </div>
</template>

<style scoped>
.progress-chart {
  position: relative;
}
</style>
