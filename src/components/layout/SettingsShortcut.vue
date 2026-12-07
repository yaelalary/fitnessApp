<script setup lang="ts">
import { computed } from 'vue'
import type { RefillPhase } from '@/domain/refill'
import { formatClock } from '@/domain/dates'
import AppButton from '@/components/ui/AppButton.vue'
import AppIcon from '@/components/ui/AppIcon.vue'

const props = defineProps<{ refillPhase: RefillPhase; refillRemainingSeconds: number }>()

const isCounting = computed(() => props.refillPhase !== 'idle')
const isReady = computed(() => props.refillPhase === 'ready')
const countdown = computed(() => (isReady.value ? 'Prête' : formatClock(props.refillRemainingSeconds)))
const label = computed(() => (isReady.value ? 'Réglages : gourde prête' : `Réglages : gourde dans ${countdown.value}`))
</script>

<template>
  <RouterLink
    v-if="isCounting"
    :to="{ name: 'settings' }"
    class="shortcut"
    :class="{ 'shortcut--ready': isReady }"
    :aria-label="label"
  >
    <AppIcon name="droplet" />
    <span class="numeric">{{ countdown }}</span>
  </RouterLink>
  <AppButton v-else :to="{ name: 'settings' }" variant="ghost" icon="settings" icon-only label="Réglages" />
</template>

<style scoped>
.shortcut {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: var(--space-1);
  min-height: var(--tap-size-sm);
  margin-inline-start: var(--space-2);
  padding: 0 var(--space-2);
  border-radius: var(--radius-pill);
  background: var(--color-surface-sunken);
  color: var(--color-text);
  font-size: var(--text-md);
  text-decoration: none;
}

.shortcut--ready {
  background: var(--color-accent);
  color: var(--color-on-accent);
}
</style>
