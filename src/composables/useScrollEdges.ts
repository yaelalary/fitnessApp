import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'

const EDGE_TOLERANCE_PX = 1

export function useScrollEdges(element: Ref<HTMLElement | null>) {
  const hiddenBefore = ref(false)
  const hiddenAfter = ref(false)
  let observer: ResizeObserver | null = null

  function measure() {
    const target = element.value
    if (!target) return
    hiddenBefore.value = target.scrollLeft > EDGE_TOLERANCE_PX
    hiddenAfter.value = target.scrollLeft + target.clientWidth < target.scrollWidth - EDGE_TOLERANCE_PX
  }

  onMounted(() => {
    const target = element.value
    if (!target) return
    measure()
    target.addEventListener('scroll', measure, { passive: true })
    observer = new ResizeObserver(measure)
    observer.observe(target)
  })

  onBeforeUnmount(() => {
    element.value?.removeEventListener('scroll', measure)
    observer?.disconnect()
  })

  return { hiddenBefore, hiddenAfter }
}
