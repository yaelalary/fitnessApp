<script lang="ts">
export type MascotExpression = 'smile' | 'amazed' | 'happy'

const EXPRESSIONS: Record<MascotExpression, { eyes: 'open' | 'closed'; mouth: 'smile' | 'open' }> = {
  smile: { eyes: 'open', mouth: 'smile' },
  amazed: { eyes: 'open', mouth: 'open' },
  happy: { eyes: 'closed', mouth: 'smile' },
}
</script>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useMascotAnimation, type MascotGesture } from '@/composables/useMascotAnimation'

const props = withDefaults(defineProps<{ gesture?: MascotGesture; expression?: MascotExpression; size?: 'md' | 'sm' }>(), {
  gesture: 'wave',
  expression: 'smile',
  size: 'md',
})
defineSlots<{ default(): unknown }>()

const pose = ref<SVGGElement | null>(null)
const body = ref<SVGGElement | null>(null)
const eyes = ref<SVGGElement | null>(null)
const rightArm = ref<SVGGElement | null>(null)
const leftArm = ref<SVGGElement | null>(null)
const bubble = ref<HTMLElement | null>(null)

const face = computed(() => EXPRESSIONS[props.expression])
const hasOpenEyes = computed(() => face.value.eyes === 'open')
const hasOpenMouth = computed(() => face.value.mouth === 'open')

const { play } = useMascotAnimation({ pose, body, eyes, rightArm, leftArm, bubble }, props.gesture, { blinks: hasOpenEyes.value })

defineExpose({ play })
</script>

<template>
  <div class="mascot" :class="`mascot--${size}`">
    <button type="button" class="mascot__button" aria-label="Faire sauter la mascotte" @click="play">
      <svg class="mascot__figure" viewBox="0 0 120 122" aria-hidden="true">
        <ellipse class="mascot__shadow" cx="60" cy="116" rx="34" ry="4" />
        <g ref="pose">
          <g ref="body">
            <path class="mascot__handle-outline" d="M33 62 C27 34 32 14 60 14 C88 14 93 34 87 62" />
            <path class="mascot__handle" d="M33 62 C27 34 32 14 60 14 C88 14 93 34 87 62" />
            <g ref="leftArm">
              <path class="mascot__limb" d="M24 90 L12 104" />
              <circle class="mascot__hand" cx="12" cy="104" r="4.5" />
            </g>
            <path class="mascot__body" d="M31.4 112 A40 40 0 1 1 88.6 112 Z" />
            <path class="mascot__shine" d="M32 74 A30 30 0 0 1 46 54" />
            <g ref="eyes">
              <template v-if="hasOpenEyes">
                <ellipse class="mascot__eye" cx="48" cy="80" rx="4.5" ry="6" />
                <ellipse class="mascot__eye" cx="72" cy="80" rx="4.5" ry="6" />
                <circle class="mascot__glint" cx="49.5" cy="77.5" r="1.6" />
                <circle class="mascot__glint" cx="73.5" cy="77.5" r="1.6" />
              </template>
              <template v-else>
                <path class="mascot__eye-closed" d="M42.5 82 Q48 73 53.5 82" />
                <path class="mascot__eye-closed" d="M66.5 82 Q72 73 77.5 82" />
              </template>
            </g>
            <ellipse class="mascot__cheek" cx="38" cy="92" rx="5.5" ry="3" />
            <ellipse class="mascot__cheek" cx="82" cy="92" rx="5.5" ry="3" />
            <ellipse v-if="hasOpenMouth" class="mascot__mouth-open" cx="60" cy="97" rx="4.5" ry="6" />
            <path v-else class="mascot__mouth" d="M52 93 Q60 101 68 93" />
            <g ref="rightArm">
              <path class="mascot__limb" d="M98 84 L110 64" />
              <circle class="mascot__hand" cx="110" cy="64" r="4.5" />
            </g>
          </g>
        </g>
      </svg>
    </button>
    <div ref="bubble" class="mascot__bubble">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.mascot {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.mascot--sm {
  gap: var(--space-3);
}

.mascot--sm .mascot__figure {
  width: var(--mascot-size-sm);
}

.mascot__button {
  flex: none;
  padding: 0;
  border: none;
  background: transparent;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.mascot__button:focus-visible {
  border-radius: var(--radius-md);
  outline: var(--focus-ring-width) solid var(--color-focus);
  outline-offset: var(--space-1);
}

.mascot__figure {
  display: block;
  width: var(--mascot-size);
  height: auto;
  overflow: visible;
}

.mascot__shadow {
  fill: var(--color-text);
  opacity: 0.12;
}

.mascot__handle-outline {
  fill: none;
  stroke: var(--color-text);
  stroke-width: 15;
  stroke-linecap: round;
}

.mascot__handle {
  fill: none;
  stroke: var(--color-accent);
  stroke-width: 9;
  stroke-linecap: round;
}

.mascot__body {
  fill: var(--color-accent);
  stroke: var(--color-text);
  stroke-width: 3;
  stroke-linejoin: round;
}

.mascot__shine {
  fill: none;
  stroke: var(--color-surface);
  stroke-width: 4;
  stroke-linecap: round;
  opacity: 0.7;
}

.mascot__eye {
  fill: var(--color-on-accent);
}

.mascot__hand {
  fill: var(--color-text);
}

.mascot__mouth-open {
  fill: var(--color-on-accent);
}

.mascot__glint {
  fill: var(--color-surface);
}

.mascot__cheek {
  fill: var(--color-on-accent);
  opacity: 0.15;
}

.mascot__mouth,
.mascot__eye-closed,
.mascot__limb {
  fill: none;
  stroke-width: 3.5;
  stroke-linecap: round;
}

.mascot__mouth,
.mascot__eye-closed {
  stroke: var(--color-on-accent);
}

.mascot__limb {
  stroke: var(--color-text);
}

.mascot__bubble {
  position: relative;
  flex: 1;
  min-width: 0;
  padding: var(--space-3) var(--space-4);
  border: var(--border-width) solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  box-shadow: var(--shadow-raised);
}

.mascot__bubble::before {
  content: '';
  position: absolute;
  top: 50%;
  left: calc(var(--space-2) * -1);
  width: var(--space-4);
  height: var(--space-4);
  border-bottom: var(--border-width) solid var(--color-border);
  border-left: var(--border-width) solid var(--color-border);
  background: var(--color-surface);
  transform: translateY(-50%) rotate(45deg);
}
</style>
