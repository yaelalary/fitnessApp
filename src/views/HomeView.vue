<script setup lang="ts">
import { computed } from 'vue'
import { useWorkoutStore } from '@/stores/workout'
import { useSessionLauncher } from '@/composables/useSessionLauncher'
import { listSessionDrafts } from '@/services/sessionDrafts'
import { RECENT_DAYS, recentActivity } from '@/domain/stats'
import { daysSinceLastSession, greetingFor } from '@/domain/greeting'
import { sortSessionsDesc } from '@/domain/sessions'
import { todayIso } from '@/domain/dates'
import AppButton from '@/components/ui/AppButton.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import ActivityTiles from '@/components/stats/ActivityTiles.vue'
import RoutineCard from '@/components/routines/RoutineCard.vue'
import SessionCard from '@/components/sessions/SessionCard.vue'
import MascotGreeting from '@/components/home/MascotGreeting.vue'

const RECENT_SESSION_COUNT = 3

const workout = useWorkoutStore()
const launcher = useSessionLauncher()

const drafts = computed(() => (workout.activeProfile ? sortSessionsDesc(listSessionDrafts(workout.activeProfile.id)) : []))
const draftIds = computed(() => new Set(drafts.value.map((draft) => draft.id)))
const finishedSessions = computed(() => workout.sessions.filter((session) => !draftIds.value.has(session.id)))
const lastSessions = computed(() => finishedSessions.value.slice(0, RECENT_SESSION_COUNT))
const today = todayIso()
const activity = computed(() => recentActivity(workout.sessions, today, RECENT_DAYS))
const greeting = computed(() =>
  greetingFor({
    name: workout.activeProfile?.name ?? '',
    hour: new Date().getHours(),
    daysSinceLastSession: daysSinceLastSession(finishedSessions.value, today),
    hasSessionInProgress: drafts.value.length > 0,
  }),
)
</script>

<template>
  <div class="page">
    <MascotGreeting :title="greeting.title" :message="greeting.message" />

    <section v-if="drafts.length > 0" class="stack">
      <h2 class="section-title">Séance en cours</h2>
      <SessionCard v-for="draft in drafts" :key="draft.id" :session="draft" in-progress />
    </section>

    <section class="stack">
      <div class="split">
        <h2 class="section-title">Démarrer une séance</h2>
        <AppButton size="sm" variant="ghost" icon="plus" @click="launcher.startEmpty">Séance libre</AppButton>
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
