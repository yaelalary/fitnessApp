<script setup lang="ts">
import type { FunFact } from '@/domain/funFacts'
import AppIcon from '@/components/ui/AppIcon.vue'

defineProps<{ facts: FunFact[] }>()
</script>

<template>
  <ul class="facts">
    <li v-for="fact in facts" :key="fact.id" class="fact">
      <AppIcon :name="fact.icon" class="fact__icon" />
      <p>{{ fact.message }}</p>
    </li>
  </ul>
</template>

<style scoped>
.facts {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.fact {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
}

.fact__icon {
  flex: none;
  margin-top: var(--space-1);
  color: var(--color-accent-ink);
}
</style>
