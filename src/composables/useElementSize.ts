import { onBeforeUnmount, ref, watch, type Ref } from 'vue'
import type { Size } from '@/domain/tour'

export function useElementSize(element: Ref<HTMLElement | null>) {
  const size = ref<Size>({ width: 0, height: 0 })
  const observer = new ResizeObserver(([entry]) => {
    const box = entry.target.getBoundingClientRect()
    size.value = { width: box.width, height: box.height }
  })

  watch(
    element,
    (current, previous) => {
      if (previous) observer.unobserve(previous)
      if (current) observer.observe(current)
    },
    { immediate: true },
  )

  onBeforeUnmount(() => observer.disconnect())

  return size
}
