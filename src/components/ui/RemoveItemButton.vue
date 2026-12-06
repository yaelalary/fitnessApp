<script setup lang="ts">
import AppButton from './AppButton.vue'

defineEmits<{ remove: [] }>()
defineSlots<{ default?(): unknown; beside?(): unknown }>()
</script>

<template>
  <div class="remove-item">
    <slot />
    <div class="remove-item__end">
      <slot name="beside" />
      <AppButton size="sm" variant="ghost" icon="trash" @click="$emit('remove')">Retirer</AppButton>
    </div>
  </div>
</template>

<style scoped>
.remove-item {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

.remove-item__end {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-inline-start: auto;
}
</style>
