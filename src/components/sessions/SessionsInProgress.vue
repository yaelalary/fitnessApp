<script setup lang="ts">
import { computed } from 'vue'
import type { Session } from '@/domain/types'
import InProgressSessionCard from './InProgressSessionCard.vue'

const props = defineProps<{ sessions: Session[] }>()

const title = computed(() => (props.sessions.length > 1 ? 'Séances en cours' : 'Séance en cours'))
</script>

<template>
  <section class="stack">
    <h2 class="section-title">{{ title }}</h2>
    <InProgressSessionCard v-for="session in sessions" :key="session.id" :session="session" />
  </section>
</template>
