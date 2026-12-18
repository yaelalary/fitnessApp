<script setup lang="ts">
defineProps<{ value: number }>()
</script>

<template>
  <span class="numeric step">{{ value }}</span>
</template>

<style scoped>
.step {
  font-size: var(--text-2xl);
  color: var(--color-text-faint);
}
</style>
