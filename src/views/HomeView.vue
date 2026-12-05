<script setup lang="ts">
import { computed } from 'vue'
import { useWorkoutStore } from '@/stores/workout'
import { useSessionLauncher } from '@/composables/useSessionLauncher'
import { useSessionDrafts } from '@/composables/useSessionDrafts'
import { RECENT_DAYS, recentActivity } from '@/domain/stats'
import { daysSinceLastSession, greetingFor } from '@/domain/greeting'
import { todayIso } from '@/domain/dates'
import AppButton from '@/components/ui/AppButton.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import ActivityTiles from '@/components/stats/ActivityTiles.vue'
import RoutineCard from '@/components/routines/RoutineCard.vue'
import SessionCard from '@/components/sessions/SessionCard.vue'
import SessionsInProgress from '@/components/sessions/SessionsInProgress.vue'
import StartSessionButton from '@/components/sessions/StartSessionButton.vue'
import MascotMessage from '@/components/mascot/MascotMessage.vue'
import { useOnboarding } from '@/composables/useOnboarding'

const RECENT_SESSION_COUNT = 3

const workout = useWorkoutStore()
const launcher = useSessionLauncher()
useOnboarding()

const { drafts, finished, hasDrafts } = useSessionDrafts()
const lastSessions = computed(() => finished.value.slice(0, RECENT_SESSION_COUNT))
const today = todayIso()
const activity = computed(() => recentActivity(workout.sessions, today, RECENT_DAYS))
const greeting = computed(() =>
  greetingFor({
    name: workout.activeProfile?.name ?? '',
    hour: new Date().getHours(),
    daysSinceLastSession: daysSinceLastSession(finished.value, today),
    hasSessionInProgress: hasDrafts.value,
  }),
)
</script>

<template>
  <div class="page">
    <MascotMessage :title="greeting.title" :message="greeting.message" />

    <SessionsInProgress v-if="hasDrafts" :sessions="drafts" />

    <section class="stack">
      <div class="split" data-tour="home-start">
        <h2 class="section-title">Démarrer une séance</h2>
        <StartSessionButton label="Séance libre" :can-start="launcher.canStart.value" size="sm" variant="ghost" icon="plus" @start="launcher.startEmpty" />
      </div>
      <EmptyState
        v-if="workout.routines.length === 0"
        icon="route"
        title="Aucun parcours pour l’instant"
        message="Crée tes exercices, puis assemble-les en parcours pour démarrer une séance en un geste."
      >
        <AppButton :to="{ name: 'exercises' }" icon="dumbbell">Exercices</AppButton>
        <AppButton :to="{ name: 'routine-new' }" variant="primary" icon="plus">Nouveau parcours</AppButton>
      </EmptyState>
      <RoutineCard
        v-for="routine in workout.routines"
        :key="routine.id"
        :routine="routine"
        :exercises-by-id="workout.exercisesById"
        :can-start="launcher.canStart.value"
        @start="launcher.startFromRoutine(routine)"
      />
    </section>

    <section class="stack">
      <h2 class="section-title">30 derniers jours</h2>
      <ActivityTiles :activity="activity" />
    </section>

    <section v-if="lastSessions.length > 0" class="stack">
      <div class="split">
        <h2 class="section-title">Dernières séances</h2>
        <AppButton :to="{ name: 'sessions' }" size="sm" variant="ghost">Tout voir</AppButton>
      </div>
      <SessionCard v-for="session in lastSessions" :key="session.id" :session="session" />
    </section>
  </div>
</template>
