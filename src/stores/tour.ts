import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { TOUR_STEPS } from '@/components/tour/tourSteps'
import { useSettingsStore } from './settings'
import { useWorkoutStore } from './workout'

export const useTourStore = defineStore('tour', () => {
  const active = ref(false)
  const index = ref(0)

  const step = computed(() => (active.value ? (TOUR_STEPS[index.value] ?? null) : null))
  const count = TOUR_STEPS.length
  const isFirst = computed(() => index.value === 0)
  const isLast = computed(() => index.value === count - 1)

  function start() {
    index.value = 0
    active.value = true
  }

  function next() {
    if (isLast.value) stop()
    else index.value += 1
  }

  function previous() {
    index.value = Math.max(0, index.value - 1)
  }

  function stop() {
    active.value = false
    const profile = useWorkoutStore().activeProfile
    if (profile) useSettingsStore().markOnboarded(profile.id)
  }

  return { active, index, step, count, isFirst, isLast, start, next, previous, stop }
})
