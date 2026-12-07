<script setup lang="ts">
import { REST_STEP_SECONDS } from '@/domain/categories'
import FormField from '@/components/ui/FormField.vue'
import NumberStepper from '@/components/ui/NumberStepper.vue'

withDefaults(defineProps<{ modelValue: number; error?: string; changed?: boolean }>(), { error: '', changed: false })
const emit = defineEmits<{ 'update:modelValue': [seconds: number] }>()
</script>

<template>
  <div class="grid-fields">
    <FormField v-slot="field" label="Récup" :error="error">
      <NumberStepper
        :id="field.id"
        :described-by="field.describedBy"
        :invalid="field.invalid"
        label="la récupération"
        unit="s"
        :step="REST_STEP_SECONDS"
        :max="900"
        :changed="changed"
        :model-value="modelValue"
        @update:model-value="emit('update:modelValue', $event)"
      />
    </FormField>
  </div>
</template>
