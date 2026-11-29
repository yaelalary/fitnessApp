<script setup lang="ts">
import type { MascotGesture } from '@/composables/useMascotAnimation'
import MascotSpeech, { type MascotExpression } from './MascotSpeech.vue'

withDefaults(defineProps<{ title: string; message: string; gesture?: MascotGesture; expression?: MascotExpression }>(), {
  gesture: 'wave',
  expression: 'smile',
})
</script>

<template>
  <header>
    <MascotSpeech :gesture="gesture" :expression="expression">
      <h1 class="mascot-message__title">{{ title }}</h1>
      <p class="muted">{{ message }}</p>
    </MascotSpeech>
  </header>
</template>

<style scoped>
.mascot-message__title {
  font-size: var(--text-xl);
}
</style>
