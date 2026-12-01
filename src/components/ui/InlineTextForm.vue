<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import AppButton from './AppButton.vue'
import ErrorMessage from './ErrorMessage.vue'
import FormField from './FormField.vue'
import { useInteractionOutside } from '@/composables/useInteractionOutside'

const props = withDefaults(
  defineProps<{
    initialValue: string
    label: string
    submitLabel: string
    validate?: (value: string) => string | undefined
    busy?: boolean
    error?: string | null
  }>(),
  { validate: () => undefined, busy: false, error: null },
)
const emit = defineEmits<{ submit: [value: string]; cancel: [] }>()

const value = ref(props.initialValue)
const fieldError = ref<string | undefined>()
const input = ref<HTMLInputElement | null>(null)
const form = ref<HTMLFormElement | null>(null)

useInteractionOutside(form, () => {
  if (!props.busy) emit('cancel')
})

onMounted(() => {
  input.value?.focus()
  input.value?.select()
})

watch(value, () => {
  fieldError.value = undefined
})

function submit() {
  fieldError.value = props.validate(value.value)
  if (!fieldError.value) emit('submit', value.value)
}
</script>

<template>
  <form ref="form" class="inline-text-form" novalidate @submit.prevent.stop="submit" @keydown.esc.prevent="emit('cancel')">
    <div class="inline-text-form__row">
      <FormField v-slot="field" class="inline-text-form__field" :label="label" :error="fieldError" hide-label>
        <input
          :id="field.id"
          ref="input"
          v-model="value"
          type="text"
          :aria-describedby="field.describedBy"
          :aria-invalid="field.invalid"
        />
      </FormField>
      <AppButton type="submit" variant="primary" icon="check" icon-only :label="submitLabel" :loading="busy" />
    </div>
    <ErrorMessage v-if="error" :message="error" />
  </form>
</template>

<style scoped>
.inline-text-form {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  min-width: 0;
}

.inline-text-form__row {
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
}

.inline-text-form__field {
  flex: 1;
  min-width: 0;
}
</style>
