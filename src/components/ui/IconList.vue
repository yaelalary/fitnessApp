<script setup lang="ts" generic="Item extends { id: string; icon: IconName }">
import type { IconName } from './icons'
import AppIcon from './AppIcon.vue'

defineProps<{ items: Item[] }>()
defineSlots<{ default(props: { item: Item }): unknown }>()
</script>

<template>
  <ul class="icon-list">
    <li v-for="item in items" :key="item.id" class="icon-list__item">
      <AppIcon :name="item.icon" class="icon-list__icon" />
      <div class="icon-list__content">
        <slot :item="item" />
      </div>
    </li>
  </ul>
</template>

<style scoped>
.icon-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.icon-list__item {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
}

.icon-list__icon {
  flex: none;
  margin-top: var(--space-1);
  color: var(--color-accent-ink);
}

.icon-list__content {
  min-width: 0;
}
</style>
