<script setup lang="ts">
import NoteField from '@/components/ui/NoteField.vue'

withDefaults(defineProps<{ modelValue: string; placeholder?: string }>(), { placeholder: 'Pour cette séance seulement…' })
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
</script>

<template>
  <NoteField :model-value="modelValue" label="Notes de séance" :placeholder="placeholder" @update:model-value="emit('update:modelValue', $event)" />
</template>
