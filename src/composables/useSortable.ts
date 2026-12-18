import { nextTick, onBeforeUnmount, onMounted, ref, type Ref } from 'vue'
import Sortable from 'sortablejs'

export interface SortableOptions {
  handle: string
  onMove: (fromIndex: number, toIndex: number) => void
}

const ANIMATION_MS = 150
const SCROLL_SENSITIVITY_PX = 96
const DRAG_TOLERANCE_PX = 4

function centerOf(element: Element): number {
  const rect = element.getBoundingClientRect()
  return rect.top + rect.height / 2
}

async function keepHandleInPlace(item: HTMLElement, handle: string) {
  const before = item.querySelector(handle)
  if (!before) return
  const y = centerOf(before)
  await nextTick()
  const after = item.querySelector(handle)
  if (after) window.scrollBy({ top: centerOf(after) - y, behavior: 'instant' })
}

async function keepTopInPlace(element: HTMLElement) {
  const top = element.getBoundingClientRect().top
  await nextTick()
  window.scrollBy({ top: element.getBoundingClientRect().top - top, behavior: 'instant' })
}

export function useSortable(container: Ref<HTMLElement | null>, options: SortableOptions) {
  const sorting = ref(false)
  let sortable: Sortable | null = null
  let originalNextSibling: Node | null = null

  onMounted(() => {
    if (!container.value) return
    sortable = Sortable.create(container.value, {
      handle: options.handle,
      animation: ANIMATION_MS,
      forceFallback: true,
      fallbackTolerance: DRAG_TOLERANCE_PX,
      scrollSensitivity: SCROLL_SENSITIVITY_PX,
      ghostClass: 'is-sorting-ghost',
      dragClass: 'is-sorting-drag',
      onChoose: ({ item }) => {
        sorting.value = true
        void keepHandleInPlace(item, options.handle)
      },
      onUnchoose: ({ item }) => {
        sorting.value = false
        void keepTopInPlace(item)
      },
      onStart: ({ item }) => {
        originalNextSibling = item.nextSibling
      },
      onEnd: ({ from, item, oldIndex, newIndex }) => {
        if (oldIndex === undefined || newIndex === undefined || oldIndex === newIndex) return
        from.insertBefore(item, originalNextSibling)
        options.onMove(oldIndex, newIndex)
      },
    })
  })

  onBeforeUnmount(() => {
    sortable?.destroy()
    sortable = null
  })

  return { sorting }
}
