<script setup lang="ts">
import { computed } from 'vue'
import type { Exercise, Routine } from '@/domain/types'
import { countLabel } from '@/domain/numbers'
import AppButton from '@/components/ui/AppButton.vue'
import StartSessionButton from '@/components/sessions/StartSessionButton.vue'

const props = defineProps<{ routine: Routine; exercisesById: ReadonlyMap<string, Exercise>; canStart: boolean }>()
defineEmits<{ start: [] }>()

const exerciseNames = computed(() =>
  props.routine.items
    .map((item) => props.exercisesById.get(item.exerciseId)?.name)
    .filter((name): name is string => Boolean(name))
    .join(' · '),
)
const duplicateRoute = computed(() => ({ name: 'routine-new', query: { depuis: props.routine.id } }))
const itemCount = computed(() => countLabel(props.routine.items.length, 'exercice'))
</script>

<template>
  <article class="card stack">
    <div class="split">
      <div>
        <h2 class="section-title">{{ routine.name }}</h2>
        <p class="muted small">{{ itemCount }}</p>
      </div>
      <div class="cluster">
        <AppButton :to="duplicateRoute" variant="ghost" icon="copy" icon-only label="Dupliquer le parcours" />
        <AppButton :to="{ name: 'routine-edit', params: { id: routine.id } }" variant="ghost" icon="edit" icon-only label="Modifier le parcours" />
      </div>
    </div>
    <p v-if="exerciseNames" class="muted small">{{ exerciseNames }}</p>
    <StartSessionButton label="Démarrer" :can-start="canStart" variant="primary" icon="play" block @start="$emit('start')" />
  </article>
</template>
