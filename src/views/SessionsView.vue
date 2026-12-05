<script setup lang="ts">
import { computed } from 'vue'
import { useSessionLauncher } from '@/composables/useSessionLauncher'
import { useSessionDrafts } from '@/composables/useSessionDrafts'
import AppButton from '@/components/ui/AppButton.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import SessionCard from '@/components/sessions/SessionCard.vue'
import SessionsInProgress from '@/components/sessions/SessionsInProgress.vue'
import StartSessionButton from '@/components/sessions/StartSessionButton.vue'

const launcher = useSessionLauncher()
const { drafts, finished, hasDrafts } = useSessionDrafts()

const hasFinished = computed(() => finished.value.length > 0)
const isEmpty = computed(() => !hasDrafts.value && !hasFinished.value)
const showFinishedTitle = computed(() => hasDrafts.value && hasFinished.value)
</script>

<template>
  <div class="page">
    <PageHeader title="Historique" subtitle="Toutes tes séances">
      <template #actions>
        <StartSessionButton label="Séance" :can-start="launcher.canStart.value" variant="primary" icon="plus" @start="launcher.startEmpty" />
      </template>
    </PageHeader>

    <EmptyState
      v-if="isEmpty"
      icon="history"
      title="Aucune séance enregistrée"
      message="Démarre une séance depuis un parcours ou en séance libre."
    >
      <AppButton :to="{ name: 'routines' }" variant="primary" icon="route">Mes parcours</AppButton>
    </EmptyState>

    <SessionsInProgress v-if="hasDrafts" :sessions="drafts" />

    <section v-if="hasFinished" class="stack">
      <h2 v-if="showFinishedTitle" class="section-title">Séances terminées</h2>
      <SessionCard v-for="session in finished" :key="session.id" :session="session" />
    </section>
  </div>
</template>
