import { onBeforeUnmount, onMounted, type Ref } from 'vue'

export function useInteractionOutside(element: Ref<HTMLElement | null>, onOutside: () => void) {
  function isOutside(target: EventTarget | null): boolean {
    return target instanceof Node && element.value !== null && !element.value.contains(target)
  }

  function onPointerDown(event: PointerEvent) {
    if (isOutside(event.target)) onOutside()
  }

  function onFocusIn(event: FocusEvent) {
    if (isOutside(event.target)) onOutside()
  }

  onMounted(() => {
    document.addEventListener('pointerdown', onPointerDown, true)
    document.addEventListener('focusin', onFocusIn)
  })

  onBeforeUnmount(() => {
    document.removeEventListener('pointerdown', onPointerDown, true)
    document.removeEventListener('focusin', onFocusIn)
  })
}
