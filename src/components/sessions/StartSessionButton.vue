<script setup lang="ts">
import { computed } from 'vue'
import { startSessionLabel } from '@/domain/sessions'
import AppButton from '@/components/ui/AppButton.vue'

const props = defineProps<{ label: string; canStart: boolean }>()
const emit = defineEmits<{ start: [] }>()

const text = computed(() => startSessionLabel(props.label, props.canStart))
</script>

<template>
  <AppButton :disabled="!canStart" @click="emit('start')">{{ text }}</AppButton>
</template>
