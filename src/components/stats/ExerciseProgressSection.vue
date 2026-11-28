<script setup lang="ts">
import { computed } from 'vue'
import type { Session } from '@/domain/types'
import { useFollowedExercises } from '@/composables/useFollowedExercises'
import ErrorMessage from '@/components/ui/ErrorMessage.vue'
import FormField from '@/components/ui/FormField.vue'
import MultiSelect from '@/components/ui/MultiSelect.vue'
import ExerciseProgression from './ExerciseProgression.vue'

defineProps<{ sessions: Session[] }>()

const { draftIds, followed, optionGroups, selectedId, selected, busy, error, saveDraft } = useFollowedExercises()

const hasExercises = computed(() => optionGroups.value.length > 0)
const hasFollowed = computed(() => followed.value.length > 0)
</script>

<template>
  <section class="stack">
    <h2 class="section-title">Progression par exercice</h2>
    <p v-if="!hasExercises" class="muted">Crée tes premiers exercices pour suivre leur progression ici.</p>
    <template v-else>
      <FormField v-slot="field" label="Exercices suivis">
        <MultiSelect
          :id="field.id"
          v-model="draftIds"
          :groups="optionGroups"
          :disabled="busy"
          title="Exercices suivis"
          placeholder="Choisir les exercices à suivre"
          @closed="saveDraft"
        />
      </FormField>
      <ErrorMessage v-if="error" :message="error" />

      <p v-if="!hasFollowed" class="muted">Choisis les exercices dont tu veux voir la progression.</p>
      <template v-else>
        <FormField v-slot="field" label="Exercice">
          <select :id="field.id" v-model="selectedId">
            <option v-for="item in followed" :key="item.id" :value="item.id">{{ item.name }}</option>
          </select>
        </FormField>
        <ExerciseProgression v-if="selected" :key="selected.id" :exercise="selected" :sessions="sessions" />
      </template>
    </template>
  </section>
</template>
