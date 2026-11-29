<script setup lang="ts">
import type { Session } from '@/domain/types'
import AppButton from '@/components/ui/AppButton.vue'
import SessionSummary from './SessionSummary.vue'

defineProps<{ session: Session }>()
</script>

<template>
  <article class="card stack">
    <SessionSummary :session="session" in-progress />
    <AppButton :to="{ name: 'session', params: { id: session.id } }" variant="primary" icon="play" block>Reprendre</AppButton>
  </article>
</template>
