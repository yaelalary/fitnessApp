import { onBeforeUnmount, ref, watch, type Ref } from 'vue'
import type { Box } from '@/domain/tour'

const GIVE_UP_AFTER_MS = 1500

function sameBox(a: Box | null, b: Box | null): boolean {
  return a === b || (a !== null && b !== null && a.top === b.top && a.left === b.left && a.width === b.width && a.height === b.height)
}

function boxOf(element: Element): Box {
  const { top, left, width, height } = element.getBoundingClientRect()
  return { top, left, width, height }
}

export function useTourTarget(target: Ref<string | null>) {
  const rect = ref<Box | null>(null)
  const missing = ref(false)
  let frame = 0
  let searchStartedAt = 0
  let scrolled = false

  function track() {
    const name = target.value
    const element = name ? document.querySelector(`[data-tour="${name}"]`) : null
    if (element && !scrolled) {
      scrolled = true
      element.scrollIntoView({ block: 'center', behavior: 'instant' })
    }
    const next = element ? boxOf(element) : null
    if (!sameBox(rect.value, next)) rect.value = next
    missing.value = name !== null && !element && performance.now() - searchStartedAt > GIVE_UP_AFTER_MS
    frame = requestAnimationFrame(track)
  }

  watch(
    target,
    (name) => {
      cancelAnimationFrame(frame)
      rect.value = null
      missing.value = false
      scrolled = false
      searchStartedAt = performance.now()
      if (name !== null) frame = requestAnimationFrame(track)
    },
    { immediate: true },
  )

  onBeforeUnmount(() => cancelAnimationFrame(frame))

  return { rect, missing }
}
