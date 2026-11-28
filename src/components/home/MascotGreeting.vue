<script setup lang="ts">
import MascotSpeech from '@/components/mascot/MascotSpeech.vue'

defineProps<{ title: string; message: string }>()
</script>

<template>
  <header>
    <MascotSpeech>
      <h1 class="greeting__title">{{ title }}</h1>
      <p class="muted">{{ message }}</p>
    </MascotSpeech>
  </header>
</template>

<style scoped>
.greeting__title {
  font-size: var(--text-xl);
}
</style>
