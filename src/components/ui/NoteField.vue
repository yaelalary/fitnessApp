<script setup lang="ts">
import FormField from './FormField.vue'

withDefaults(defineProps<{ modelValue: string; label: string; placeholder: string; error?: string }>(), { error: '' })
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

function onChange(event: Event) {
  emit('update:modelValue', (event.target as HTMLTextAreaElement).value)
}
</script>

<template>
  <FormField v-slot="field" :label="label" :error="error">
    <textarea
      :id="field.id"
      class="note-field"
      rows="1"
      :placeholder="placeholder"
      :value="modelValue"
      :aria-describedby="field.describedBy"
      :aria-invalid="field.invalid"
      @change="onChange"
    />
  </FormField>
</template>

<style scoped>
.note-field {
  min-height: var(--tap-size);
  field-sizing: content;
}
</style>
