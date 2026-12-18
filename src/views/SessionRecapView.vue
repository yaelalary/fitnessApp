<script setup lang="ts">
import { computed } from 'vue'
import { findById } from '@/domain/collections'
import { summarizeSession } from '@/domain/sessions'
import { recapMessage, sessionRecords } from '@/domain/recap'
import { factTotals, funFacts } from '@/domain/funFacts'
import { seedFromText } from '@/domain/random'
import { useWorkoutStore } from '@/stores/workout'
import { useLockerReminder } from '@/composables/useLockerReminder'
import AlertBanner from '@/components/ui/AlertBanner.vue'
import AppButton from '@/components/ui/AppButton.vue'
import ConfettiBurst from '@/components/ui/ConfettiBurst.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import MascotMessage from '@/components/mascot/MascotMessage.vue'
import FunFacts from '@/components/stats/FunFacts.vue'
import RecapTiles from '@/components/recap/RecapTiles.vue'
import RecordList from '@/components/recap/RecordList.vue'

const props = defineProps<{ id: string }>()

const workout = useWorkoutStore()
const { reminder: lockerReminder } = useLockerReminder(props.id)

const session = computed(() => findById(workout.sessions, props.id) ?? null)
const summary = computed(() => (session.value ? summarizeSession(session.value) : null))
const records = computed(() => (session.value ? sessionRecords(session.value, workout.sessions) : []))
const facts = computed(() => (session.value ? funFacts(factTotals([session.value]), seedFromText(session.value.id)) : []))
const hasRecords = computed(() => records.value.length > 0)
const hasFacts = computed(() => facts.value.length > 0)
const message = computed(() => recapMessage({ name: workout.activeProfile?.name ?? '', recordCount: records.value.length }))
</script>

<template>
  <div class="page">
    <EmptyState v-if="!session || !summary" icon="history" title="Séance introuvable" message="Elle a peut-être été supprimée.">
      <AppButton :to="{ name: 'home' }" variant="primary" icon="home">Retour à l’accueil</AppButton>
    </EmptyState>

    <template v-else>
      <ConfettiBurst />
      <MascotMessage :title="message.title" :message="message.message" gesture="cheer" expression="happy" />
      <AlertBanner v-if="lockerReminder" icon="lock" inline>{{ lockerReminder }}</AlertBanner>

      <section class="stack">
        <h2 class="section-title">{{ session.title }}</h2>
        <RecapTiles :summary="summary" />
      </section>

      <section v-if="hasRecords" class="stack">
        <h2 class="section-title">Records battus</h2>
        <div class="card">
          <RecordList :records="records" />
        </div>
      </section>

      <section v-if="hasFacts" class="stack">
        <h2 class="section-title">Le savais-tu ?</h2>
        <div class="card">
          <FunFacts :facts="facts" />
        </div>
      </section>

      <div class="stack">
        <AppButton :to="{ name: 'home' }" variant="primary" icon="home" block>Retour à l’accueil</AppButton>
        <AppButton :to="{ name: 'session', params: { id: session.id } }" icon="history" block>Voir le détail de la séance</AppButton>
      </div>
    </template>
  </div>
</template>
