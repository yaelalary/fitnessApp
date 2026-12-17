<script setup lang="ts">
import { useSettingsStore } from '@/stores/settings'
import { useRefillStore, REFILL_READY_NOTIFICATION } from '@/stores/refill'
import { useTourStore } from '@/stores/tour'
import { useNotificationAccess } from '@/composables/useNotificationAccess'
import PageHeader from '@/components/ui/PageHeader.vue'
import RefillTimerCard from '@/components/tools/RefillTimerCard.vue'
import NotificationSettings from '@/components/tools/NotificationSettings.vue'
import HandednessSettings from '@/components/settings/HandednessSettings.vue'
import AppButton from '@/components/ui/AppButton.vue'
import CheckboxField from '@/components/ui/CheckboxField.vue'

const settings = useSettingsStore()
const refill = useRefillStore()
const notifications = useNotificationAccess()
const tour = useTourStore()
</script>

<template>
  <div class="page">
    <PageHeader title="Réglages" :back-to="{ name: 'home' }" />

    <RefillTimerCard
      :phase="refill.phase"
      :remaining-seconds="refill.remainingSeconds"
      :progress="refill.progress"
      :ends-at="refill.endsAt"
      :duration-minutes="refill.durationMinutes"
      @start="refill.start"
      @cancel="refill.cancel"
      @update:duration-minutes="refill.setDuration"
    />

    <NotificationSettings
      :state="notifications.state.value"
      :requesting="notifications.requesting.value"
      :test-failed="notifications.testFailed.value"
      @request="notifications.request"
      @update:enabled="notifications.setEnabled"
      @test="notifications.sendTest(REFILL_READY_NOTIFICATION)"
    />

    <section class="stack">
      <h2 class="section-title">Affichage</h2>
      <HandednessSettings :model-value="settings.handedness" @update:model-value="settings.setHandedness" />
      <CheckboxField
        label="Demander confirmation avant de mettre à jour un exercice"
        :model-value="settings.confirmExerciseUpdate"
        @update:model-value="settings.setConfirmExerciseUpdate"
      />
    </section>

    <section class="stack">
      <h2 class="section-title">Aide</h2>
      <div>
        <AppButton icon="play" @click="tour.start">Revoir la visite guidée</AppButton>
      </div>
    </section>
  </div>
</template>
