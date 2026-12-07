<script setup lang="ts">
import { ref, watch } from 'vue'
import ConfirmDialog, { type DialogChoice } from '@/components/ui/ConfirmDialog.vue'
import CheckboxField from '@/components/ui/CheckboxField.vue'

type UpdateChoice = 'cancel' | 'confirm'

const CHOICES: DialogChoice<UpdateChoice>[] = [
  { id: 'cancel', label: 'Annuler', variant: 'ghost', align: 'start' },
  { id: 'confirm', label: 'Mettre à jour', variant: 'primary', icon: 'refresh' },
]

const props = defineProps<{ open: boolean; message: string }>()
const emit = defineEmits<{ respond: [confirmed: boolean, hideNextTime: boolean] }>()

const hideNextTime = ref(false)

watch(
  () => props.open,
  (open) => {
    if (open) hideNextTime.value = false
  },
)

function choose(choice: UpdateChoice) {
  emit('respond', choice === 'confirm', hideNextTime.value)
}
</script>

<template>
  <ConfirmDialog :open="open" title="Mettre à jour l’exercice ?" :message="message" :choices="CHOICES" @choose="choose" @close="emit('respond', false, false)">
    <CheckboxField v-model="hideNextTime" label="Ne plus me montrer ce message" />
  </ConfirmDialog>
</template>
