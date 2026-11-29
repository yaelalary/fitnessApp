import { onBeforeUnmount, onMounted, type Ref } from 'vue'
import { gsap } from 'gsap'

const RIGHT_SHOULDER = '98 84'
const LEFT_SHOULDER = '24 90'
const RIGHT_ARM_LOWERED = 108
const FULL_MOTION = '(prefers-reduced-motion: no-preference)'
const BLINK_PAUSE_SECONDS = 3.5
const WAVE_LOOP_PAUSE_SECONDS = 1.6

export type MascotGesture = 'wave' | 'cheer'

export interface MascotParts {
  pose: Ref<SVGGElement | null>
  body: Ref<SVGGElement | null>
  eyes: Ref<SVGGElement | null>
  rightArm: Ref<SVGGElement | null>
  leftArm: Ref<SVGGElement | null>
  bubble: Ref<HTMLElement | null>
}

interface MascotElements {
  pose: SVGGElement
  body: SVGGElement
  eyes: SVGGElement
  rightArm: SVGGElement
  leftArm: SVGGElement
  bubble: HTMLElement
}

interface GestureScript {
  rest?: (elements: MascotElements) => void
  intro: (elements: MascotElements) => gsap.core.Timeline
  replay: (elements: MascotElements) => gsap.core.Timeline
  idle?: (elements: MascotElements) => gsap.core.Timeline
}

function wave(elements: MascotElements, times: number): gsap.core.Timeline {
  return gsap
    .timeline()
    .fromTo(
      elements.rightArm,
      { rotation: -20, svgOrigin: RIGHT_SHOULDER },
      { rotation: 25, svgOrigin: RIGHT_SHOULDER, duration: 0.18, ease: 'sine.inOut', yoyo: true, repeat: times * 2 - 1 },
    )
}

function cheer(elements: MascotElements, hops: number): gsap.core.Timeline {
  const timeline = gsap
    .timeline()
    .to(elements.leftArm, { rotation: 95, svgOrigin: LEFT_SHOULDER, duration: 0.2, ease: 'back.out(2)' }, 0)
    .to(elements.rightArm, { rotation: -20, svgOrigin: RIGHT_SHOULDER, duration: 0.2, ease: 'back.out(2)' }, 0)
  for (let hop = 0; hop < hops; hop += 1) {
    timeline
      .to(elements.body, { scaleY: 0.88, scaleX: 1.08, y: 0, transformOrigin: '50% 100%', duration: 0.12, ease: 'power1.in' })
      .to(elements.body, { scaleY: 1.08, scaleX: 0.95, y: -22, duration: 0.22, ease: 'power2.out' })
      .to(elements.body, { scaleY: 1, scaleX: 1, y: 0, duration: 0.25, ease: 'power2.in' })
  }
  return timeline
    .to(elements.leftArm, { rotation: 0, svgOrigin: LEFT_SHOULDER, duration: 0.35, ease: 'power2.out' })
    .to(elements.rightArm, { rotation: RIGHT_ARM_LOWERED, svgOrigin: RIGHT_SHOULDER, duration: 0.35, ease: 'power2.out' }, '<')
    .to(elements.body, { scaleY: 0.94, scaleX: 1.04, duration: 0.08, yoyo: true, repeat: 1 }, '<')
}

const GESTURES: Record<MascotGesture, GestureScript> = {
  wave: {
    intro: (elements) => wave(elements, 3),
    replay: (elements) =>
      gsap
        .timeline()
        .to(elements.body, { y: -18, duration: 0.22, ease: 'power2.out' })
        .to(elements.body, { y: 0, duration: 0.45, ease: 'bounce.out' })
        .add(wave(elements, 2), 0),
    idle: (elements) => gsap.timeline({ repeat: -1, repeatDelay: WAVE_LOOP_PAUSE_SECONDS }).add(wave(elements, 2), WAVE_LOOP_PAUSE_SECONDS),
  },
  cheer: {
    rest: (elements) => {
      gsap.set(elements.rightArm, { rotation: RIGHT_ARM_LOWERED, svgOrigin: RIGHT_SHOULDER })
    },
    intro: (elements) => cheer(elements, 2),
    replay: (elements) => cheer(elements, 2),
  },
}

function elementsOf(parts: MascotParts): MascotElements | null {
  const elements = { pose: parts.pose.value, body: parts.body.value, eyes: parts.eyes.value, rightArm: parts.rightArm.value, leftArm: parts.leftArm.value, bubble: parts.bubble.value }
  return Object.values(elements).every(Boolean) ? (elements as MascotElements) : null
}

export function useMascotAnimation(parts: MascotParts, gesture: MascotGesture, options: { blinks: boolean }) {
  let media: gsap.MatchMedia | null = null
  let replay: (() => void) | null = null

  onMounted(() => {
    const elements = elementsOf(parts)
    if (!elements) return

    const script = GESTURES[gesture]
    script.rest?.(elements)

    media = gsap.matchMedia()
    media.add(FULL_MOTION, () => {
      const idle = script.idle?.(elements).pause() ?? null
      gsap
        .timeline({ onComplete: () => void idle?.play() })
        .from(elements.body, { y: -40, scale: 0.6, opacity: 0, transformOrigin: '50% 100%', duration: 0.7, ease: 'back.out(2.2)' })
        .from(elements.bubble, { scale: 0.85, opacity: 0, x: -8, transformOrigin: '0% 50%', duration: 0.4, ease: 'back.out(2)' }, '-=0.25')
        .add(script.intro(elements), '-=0.2')

      gsap.to(elements.pose, { scaleY: 1.03, scaleX: 0.985, transformOrigin: '50% 100%', duration: 1.4, ease: 'sine.inOut', yoyo: true, repeat: -1 })
      if (options.blinks) {
        gsap.timeline({ repeat: -1, repeatDelay: BLINK_PAUSE_SECONDS, delay: 2.5 }).to(elements.eyes, {
          scaleY: 0.1,
          transformOrigin: '50% 50%',
          duration: 0.08,
          yoyo: true,
          repeat: 1,
        })
      }

      replay = () => {
        idle?.pause()
        script.replay(elements).eventCallback('onComplete', () => void idle?.restart())
      }
      return () => {
        replay = null
      }
    })
  })

  onBeforeUnmount(() => {
    media?.revert()
  })

  function play() {
    replay?.()
  }

  return { play }
}
