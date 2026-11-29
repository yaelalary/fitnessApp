<script setup lang="ts">
import type { FunFact } from '@/domain/funFacts'
import IconList from '@/components/ui/IconList.vue'

defineProps<{ facts: FunFact[] }>()
</script>

<template>
  <IconList v-slot="{ item }" :items="facts">
    <p>{{ item.message }}</p>
  </IconList>
</template>
