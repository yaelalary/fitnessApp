<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { Exercise, SessionEntry } from '@/domain/types'
import { hasSameTargets, targetChanges, targetsFromEntry } from '@/domain/exerciseDefaults'
import { currentEntryIds, exerciseFromEntry, hasPendingEntries } from '@/domain/sessions'
import { exercisesMissingFromRoutine } from '@/domain/routines'
import { findById } from '@/domain/collections'
import { exerciseImageSrc } from '@/domain/images'
import { formatLongDate } from '@/domain/dates'
import { describeTargets } from '@/domain/exercises'
import { useWorkoutStore } from '@/stores/workout'
import { useAsyncAction } from '@/composables/useAsyncAction'
import { useSessionEditor } from '@/composables/useSessionEditor'
import { useConfirm } from '@/composables/useConfirm'
import { useExerciseDefaultsUpdate } from '@/composables/useExerciseDefaultsUpdate'
import { useScrollToFocusedEntry } from '@/composables/useScrollToFocusedEntry'
import AppButton from '@/components/ui/AppButton.vue'
import ConfirmActionDialog from '@/components/ui/ConfirmActionDialog.vue'
import ExerciseUpdateDialog from '@/components/exercises/ExerciseUpdateDialog.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import ErrorMessage from '@/components/ui/ErrorMessage.vue'
import FormField from '@/components/ui/FormField.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import AddExerciseDialog from '@/components/exercises/AddExerciseDialog.vue'
import SessionEntryCard from '@/components/sessions/SessionEntryCard.vue'
import SkippedEntryCard from '@/components/sessions/SkippedEntryCard.vue'
import SortableList from '@/components/ui/SortableList.vue'
import CompactExerciseCard from '@/components/exercises/CompactExerciseCard.vue'
import RoutineUpdatePrompt from '@/components/sessions/RoutineUpdatePrompt.vue'
import LockerField from '@/components/sessions/LockerField.vue'
import { useLockersStore } from '@/stores/lockers'

const props = defineProps<{ id: string }>()

const router = useRouter()
const workout = useWorkoutStore()
const editor = useSessionEditor(props.id)
const { session, saved, hasUnsavedChanges } = editor
const lockers = useLockersStore()
const tracksLocker = computed(() => !saved.value)
const locker = computed(() => lockers.lockerOf(props.id))
const { busy, error, run } = useAsyncAction()
const pickerOpen = ref(false)
const confirm = useConfirm()
const exerciseDefaults = useExerciseDefaultsUpdate('session')
const { dialog: updateDialog, respond: respondToUpdate } = exerciseDefaults
const routineUpdate = useAsyncAction()
useScrollToFocusedEntry()

const routine = computed(() => {
  const routineId = session.value?.routineId
  return routineId ? (findById(workout.routines, routineId) ?? null) : null
})
const missingFromRoutine = computed(() =>
  routine.value && session.value ? exercisesMissingFromRoutine(routine.value, session.value, workout.exercisesById) : [],
)
const missingNames = computed(() => missingFromRoutine.value.map((exercise) => exercise.name))
const showsRoutineUpdate = computed(() => missingFromRoutine.value.length > 0)

function updateRoutine() {
  const current = session.value
  if (current) void routineUpdate.run(() => workout.addSessionExercisesToItsRoutine(current))
}

function exerciseUpdateFor(entry: SessionEntry) {
  const exercise = workout.exercisesById.get(entry.exerciseId)
  if (!exercise) return null
  const targets = targetsFromEntry(entry, exercise.defaults)
  const upToDate = hasSameTargets(exercise, targets)
  return { upToDate, changes: targetChanges(exercise, targets), ...exerciseDefaults.stateOf(entry.id) }
}

function applyToExercise(entry: SessionEntry) {
  const exercise = workout.exercisesById.get(entry.exerciseId)
  if (exercise) void exerciseDefaults.apply(entry.id, exercise.id, targetsFromEntry(entry, exercise.defaults))
}

const subtitle = computed(() => (session.value ? formatLongDate(session.value.date) : ''))
const currentIds = computed(() => (session.value && !saved.value ? currentEntryIds(session.value) : new Set<string>()))
const rows = computed(() =>
  (session.value?.entries ?? []).map((entry, index) => {
    const known = workout.exercisesById.get(entry.exerciseId)
    const exercise = known ?? exerciseFromEntry(entry)
    return {
      entry,
      index,
      exercise,
      imageSrc: exerciseImageSrc(exercise, workout.images),
      previous: editor.previousEntryFor(entry.exerciseId),
      exerciseUpdate: exerciseUpdateFor(entry),
      current: currentIds.value.has(entry.id),
      reference: known ? describeTargets(known.defaults, known.category) : '',
    }
  }),
)
type Row = (typeof rows.value)[number]
const rowKey = (row: Row) => row.entry.id

function moveBy(row: Row, offset: -1 | 1) {
  editor.moveEntry(row.index, row.index + offset)
}
const canCompleteAll = computed(() => (session.value ? hasPendingEntries(session.value) : false))
const discardLabel = computed(() => (saved.value ? 'Annuler les modifications' : 'Abandonner'))
const canDiscard = computed(() => hasUnsavedChanges.value)
const saveLabel = computed(() => (saved.value ? 'Enregistrer' : 'Terminer la séance'))

function fieldValue(event: Event): string {
  return (event.target as HTMLInputElement | HTMLTextAreaElement).value
}

function setTitle(event: Event) {
  editor.update({ title: fieldValue(event) })
}

function setDate(event: Event) {
  const date = fieldValue(event)
  if (date) editor.update({ date })
}

function setNotes(event: Event) {
  editor.update({ notes: fieldValue(event) })
}

function addExercise(exercise: Exercise) {
  editor.addExercise(exercise)
  pickerOpen.value = false
}

async function save() {
  const finishing = !saved.value
  await run(async () => {
    await editor.save()
    await router.push(finishing ? { name: 'session-recap', params: { id: props.id } } : { name: 'sessions' })
  })
}

async function discard() {
  const confirmed = await confirm.ask({
    title: saved.value ? 'Annuler les modifications ?' : 'Abandonner la séance ?',
    message: 'Les modifications non enregistrées de cette séance seront perdues.',
    confirmLabel: saved.value ? 'Effacer' : 'Abandonner',
    cancelLabel: 'Continuer',
    destructive: true,
  })
  if (!confirmed) return
  if (tracksLocker.value) lockers.clear(props.id)
  editor.discard()
  await router.push({ name: saved.value ? 'sessions' : 'home' })
}

async function remove() {
  const confirmed = await confirm.ask({
    title: 'Supprimer la séance ?',
    message: 'Elle disparaîtra de ton historique et de tes statistiques.',
    confirmLabel: 'Supprimer',
    destructive: true,
  })
  if (!confirmed) return
  await run(async () => {
    await editor.remove()
    await router.push({ name: 'sessions' })
  })
}
</script>

<template>
  <div class="page">
    <EmptyState v-if="!session" icon="history" title="Séance introuvable" message="Elle a peut-être été supprimée.">
      <AppButton :to="{ name: 'sessions' }">Retour à l’historique</AppButton>
    </EmptyState>

    <template v-else>
      <PageHeader :title="session.title" :subtitle="subtitle" :back-to="{ name: 'sessions' }">
        <template v-if="saved" #actions>
          <AppButton variant="ghost" icon="trash" icon-only label="Supprimer la séance" :disabled="busy" @click="remove" />
        </template>
      </PageHeader>

      <div class="grid-2">
        <FormField v-slot="field" label="Titre">
          <input :id="field.id" type="text" :value="session.title" @change="setTitle" />
        </FormField>
        <FormField v-slot="field" label="Date">
          <input :id="field.id" type="date" required :value="session.date" @change="setDate" />
        </FormField>
        <LockerField v-if="tracksLocker" :model-value="locker" @update:model-value="lockers.set(id, $event)" />
      </div>

      <EmptyState v-if="rows.length === 0" title="Séance vide" message="Ajoute les exercices au fur et à mesure." />

      <AppButton v-if="canCompleteAll" icon="check" block @click="editor.completeAll">Tout cocher</AppButton>

      <SortableList :items="rows" :item-key="rowKey" @move="editor.moveEntry">
        <template #default="{ item: row, compact }">
          <CompactExerciseCard v-if="compact" :exercise="row.exercise" :image-src="row.imageSrc" :muted="row.entry.skipped" />
          <SkippedEntryCard
            v-else-if="row.entry.skipped"
            :entry="row.entry"
            :exercise="row.exercise"
            :image-src="row.imageSrc"
            @update="editor.updateEntry"
            @move="moveBy(row, $event)"
            @remove="editor.removeEntry(row.entry.id)"
          />
          <SessionEntryCard
            v-else
            :session-id="id"
            :entry="row.entry"
            :exercise="row.exercise"
            :image-src="row.imageSrc"
            :previous="row.previous"
            :exercise-update="row.exerciseUpdate"
            :current="row.current"
            :reference="row.reference"
            @update="editor.updateEntry"
            @move="moveBy(row, $event)"
            @remove="editor.removeEntry(row.entry.id)"
            @apply-to-exercise="applyToExercise(row.entry)"
          />
        </template>
      </SortableList>

      <AppButton icon="plus" block @click="pickerOpen = true">Ajouter un exercice</AppButton>

      <RoutineUpdatePrompt
        v-if="showsRoutineUpdate && routine"
        :routine-name="routine.name"
        :missing-names="missingNames"
        :busy="routineUpdate.busy.value"
        :error="routineUpdate.error.value"
        @apply="updateRoutine"
      />

      <FormField v-slot="field" label="Notes de séance">
        <textarea
          :id="field.id"
          :value="session.notes"
          placeholder="Forme du jour, sensations…"
          @change="setNotes"
        />
      </FormField>

      <ErrorMessage v-if="error" :message="error" />

      <div class="sticky-actions">
        <AppButton v-if="canDiscard" variant="ghost" :disabled="busy" @click="discard">{{ discardLabel }}</AppButton>
        <AppButton variant="primary" icon="check" :loading="busy" @click="save">{{ saveLabel }}</AppButton>
      </div>
    </template>

    <AddExerciseDialog
      :open="pickerOpen"
      :exercises="workout.exercises"
      :images="workout.images"
      @pick="addExercise"
      @close="pickerOpen = false"
    />

    <ConfirmActionDialog :request="confirm.request.value" @respond="confirm.respond" />
    <ExerciseUpdateDialog :open="updateDialog.open" :message="updateDialog.message" @respond="respondToUpdate" />
  </div>
</template>
