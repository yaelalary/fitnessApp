<script setup lang="ts">
import { computed } from 'vue'
import { RECENT_DAYS, recentActivity, weeklySessionCounts } from '@/domain/stats'
import { todayIso } from '@/domain/dates'
import { useWorkoutStore } from '@/stores/workout'
import EmptyState from '@/components/ui/EmptyState.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import WeeklyChart from '@/components/stats/WeeklyChart.vue'
import ActivityTiles from '@/components/stats/ActivityTiles.vue'
import FunFactsSection from '@/components/stats/FunFactsSection.vue'
import ExerciseProgressSection from '@/components/stats/ExerciseProgressSection.vue'
import MeasuresSection from '@/components/measures/MeasuresSection.vue'

const WEEKS_SHOWN = 12

const workout = useWorkoutStore()

const today = todayIso()
const activityTitle = `Activité des ${RECENT_DAYS} derniers jours`
const activity = computed(() => recentActivity(workout.sessions, today, RECENT_DAYS))
const weeks = computed(() => weeklySessionCounts(workout.sessions, WEEKS_SHOWN, today))
</script>

<template>
  <div class="page">
    <PageHeader title="Statistiques" subtitle="Ta progression" />

    <div class="stats">
      <EmptyState
        v-if="workout.sessions.length === 0"
        icon="chart"
        title="Pas encore de séance"
        message="Enregistre quelques séances : tes charges, répétitions et ta régularité apparaîtront ici."
      />
      <template v-else>
        <FunFactsSection :sessions="workout.sessions" :today="today" />

        <section class="stack">
          <h2 class="section-title">{{ activityTitle }}</h2>
          <ActivityTiles :activity="activity" />
        </section>

        <section class="stack">
          <h2 class="section-title">Séances par semaine</h2>
          <div class="card">
            <WeeklyChart :weeks="weeks" />
          </div>
        </section>

        <ExerciseProgressSection :sessions="workout.sessions" />
      </template>

      <MeasuresSection :today="today" />
    </div>
  </div>
</template>

<style scoped>
.stats {
  display: flex;
  flex-direction: column;
  gap: var(--space-7);
}
</style>
