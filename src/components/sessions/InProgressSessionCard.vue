<script setup lang="ts">
import { computed } from 'vue'
import type { Session } from '@/domain/types'
import { resumeEntryId } from '@/domain/sessions'
import { sessionEntryRoute } from '@/router/sessionLinks'
import AppButton from '@/components/ui/AppButton.vue'
import SessionSummary from './SessionSummary.vue'

const props = defineProps<{ session: Session }>()

const resumeRoute = computed(() => sessionEntryRoute(props.session.id, resumeEntryId(props.session)))
</script>

<template>
  <article class="card stack">
    <SessionSummary :session="session" in-progress />
    <AppButton :to="resumeRoute" variant="primary" icon="play" block>Reprendre</AppButton>
  </article>
</template>
