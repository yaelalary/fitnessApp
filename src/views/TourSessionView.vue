<script setup lang="ts">
import { computed, ref } from 'vue'
import { createTourDemo } from '@/domain/tour'
import { isEntryComplete } from '@/domain/sessions'
import { describeTargets } from '@/domain/exercises'
import AppButton from '@/components/ui/AppButton.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import SessionEntryCard from '@/components/sessions/SessionEntryCard.vue'

const DEMO_SESSION_ID = 'visite-seance'

const demo = createTourDemo()
const entry = ref(demo.entry)
const inProgress = computed(() => !isEntryComplete(entry.value))
const reference = describeTargets(demo.exercise.defaults, demo.exercise.category)
</script>

<template>
  <div class="page">
    <PageHeader title="Séance d’exemple" subtitle="Rien n’est enregistré" :back-to="{ name: 'home' }" />
    <SessionEntryCard
      :session-id="DEMO_SESSION_ID"
      :entry="entry"
      :exercise="demo.exercise"
      :image-src="null"
      :previous="demo.previous"
      :current="inProgress"
      :reference="reference"
      @update="entry = $event"
    />
    <div class="sticky-actions">
      <AppButton variant="ghost">Abandonner</AppButton>
      <AppButton variant="primary" icon="check" data-tour="session-finish">Terminer la séance</AppButton>
    </div>
  </div>
</template>
