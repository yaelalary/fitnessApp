<script setup lang="ts">
import { computed } from 'vue'
import type { Session } from '@/domain/types'
import { resumeEntryId } from '@/domain/sessions'
import { lockerLabel } from '@/domain/lockers'
import { sessionEntryRoute } from '@/router/sessionLinks'
import AppButton from '@/components/ui/AppButton.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import SessionSummary from './SessionSummary.vue'

const props = withDefaults(defineProps<{ session: Session; locker?: string }>(), { locker: '' })

const lockerText = computed(() => lockerLabel(props.locker))
const resumeRoute = computed(() => sessionEntryRoute(props.session.id, resumeEntryId(props.session)))
</script>

<template>
  <article class="card stack">
    <SessionSummary :session="session" in-progress />
    <p v-if="lockerText" class="cluster locker">
      <AppIcon name="lock" />
      {{ lockerText }}
    </p>
    <AppButton :to="resumeRoute" variant="primary" icon="play" block>Reprendre</AppButton>
  </article>
</template>

<style scoped>
.locker {
  gap: var(--space-2);
  font-weight: var(--weight-semibold);
}
</style>
