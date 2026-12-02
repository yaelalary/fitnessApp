import { onBeforeUnmount, onMounted, type Ref } from 'vue'
import { gsap } from 'gsap'

const FULL_MOTION = '(prefers-reduced-motion: no-preference)'
const START_ABOVE_PX = 24
const DRIFT_PX = 90
const LAUNCH_SPREAD_SECONDS = 0.9

export function useConfettiBurst(container: Ref<HTMLElement | null>) {
  let media: gsap.MatchMedia | null = null

  onMounted(() => {
    const element = container.value
    if (!element) return
    media = gsap.matchMedia()
    media.add(FULL_MOTION, () => {
      const pieces = gsap.utils.toArray<HTMLElement>(element.children)
      const fallDistance = window.innerHeight + START_ABOVE_PX * 2
      for (const piece of pieces) {
        gsap.fromTo(
          piece,
          {
            x: gsap.utils.random(0, window.innerWidth),
            y: -START_ABOVE_PX,
            rotation: gsap.utils.random(0, 360),
            rotationX: 0,
            opacity: 1,
          },
          {
            x: `+=${gsap.utils.random(-DRIFT_PX, DRIFT_PX)}`,
            y: fallDistance,
            rotation: `+=${gsap.utils.random(360, 1080)}`,
            rotationX: gsap.utils.random(360, 1440),
            duration: gsap.utils.random(2.4, 4),
            delay: gsap.utils.random(0, LAUNCH_SPREAD_SECONDS),
            ease: 'power1.in',
          },
        )
      }
    })
  })

  onBeforeUnmount(() => {
    media?.revert()
  })
}
