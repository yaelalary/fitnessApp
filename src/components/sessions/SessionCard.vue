<script setup lang="ts">
import type { Session } from '@/domain/types'
import SessionSummary from './SessionSummary.vue'

defineProps<{ session: Session }>()
</script>

<template>
  <RouterLink :to="{ name: 'session', params: { id: session.id } }" class="card card-link">
    <SessionSummary :session="session" />
  </RouterLink>
</template>
