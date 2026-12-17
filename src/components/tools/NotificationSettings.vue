<script setup lang="ts">
import { computed } from 'vue'
import type { NotificationState } from '@/domain/notifications'
import AppButton from '@/components/ui/AppButton.vue'
import AppIcon from '@/components/ui/AppIcon.vue'
import CheckboxField from '@/components/ui/CheckboxField.vue'
import ErrorMessage from '@/components/ui/ErrorMessage.vue'

const props = defineProps<{ state: NotificationState; requesting: boolean; testFailed: boolean }>()
const emit = defineEmits<{ request: []; test: []; 'update:enabled': [enabled: boolean] }>()

const MESSAGES: Record<NotificationState, string> = {
  unsupported:
    'Ce navigateur ne permet pas les notifications ici. Sur iPhone, ajoute d’abord l’app à l’écran d’accueil (Partager → Sur l’écran d’accueil), puis ouvre-la depuis son icône.',
  default: 'Active-les pour être prévenu sur le téléphone quand la gourde peut être remplie ou que ta récup est finie.',
  on: 'Activées sur cet appareil.',
  off: 'Désactivées : l’app ne t’envoie plus de notification. Le téléphone vibre toujours quand l’app est ouverte.',
  denied: 'Bloquées pour cette page. Autorise-les dans les réglages du navigateur, puis recharge l’app.',
}

const message = computed(() => MESSAGES[props.state])
const canRequest = computed(() => props.state === 'default')
const canToggle = computed(() => props.state === 'on' || props.state === 'off')
const isOn = computed(() => props.state === 'on')
const hasActions = computed(() => canRequest.value || isOn.value)
</script>

<template>
  <section class="card stack">
    <h2 class="section-title cluster">
      <AppIcon name="bell" />
      Notifications
    </h2>
    <p>{{ message }}</p>
    <CheckboxField v-if="canToggle" label="Recevoir les notifications" :model-value="isOn" @update:model-value="emit('update:enabled', $event)" />
    <p class="muted small">
      La notification arrive si l’app est restée ouverte en arrière-plan, écran verrouillé compris. Si le téléphone l’a
      fermée entre-temps, l’alerte s’affiche dès que tu la rouvres.
    </p>
    <div v-if="hasActions" class="cluster">
      <AppButton v-if="canRequest" variant="primary" icon="bell" :loading="requesting" @click="emit('request')">
        Activer les notifications
      </AppButton>
      <AppButton v-if="isOn" icon="bell" @click="emit('test')">Envoyer une notification de test</AppButton>
    </div>
    <ErrorMessage v-if="testFailed" message="La notification n’a pas pu être affichée sur cet appareil." />
  </section>
</template>
