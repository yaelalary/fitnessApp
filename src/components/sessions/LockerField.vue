<script setup lang="ts">
import { LOCKER_MAX_LENGTH } from '@/domain/lockers'
import FormField from '@/components/ui/FormField.vue'

defineProps<{ modelValue: string }>()
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

function onInput(event: Event) {
  emit('update:modelValue', (event.target as HTMLInputElement).value)
}
</script>

<template>
  <FormField v-slot="field" label="Casier">
    <input
      :id="field.id"
      type="text"
      autocomplete="off"
      placeholder="N° de casier"
      :maxlength="LOCKER_MAX_LENGTH"
      :value="modelValue"
      @input="onInput"
    />
  </FormField>
</template>
