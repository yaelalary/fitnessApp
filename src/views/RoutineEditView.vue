<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import type { Exercise, Routine, RoutineItem } from '@/domain/types'
import { createRoutine, createRoutineItem, duplicateRoutine, validateRoutine, type RoutineField } from '@/domain/routines'
import { cloneData, findById, isSameData, moveItem, removeById } from '@/domain/collections'
import { exerciseImageSrc } from '@/domain/images'
import { hasSameTargets, targetChanges } from '@/domain/exerciseDefaults'
import { hasErrors, type ValidationErrors } from '@/domain/validation'
import { useWorkoutStore } from '@/stores/workout'
import { useAsyncAction } from '@/composables/useAsyncAction'
import { useLeaveGuard } from '@/composables/useLeaveGuard'
import { useConfirm } from '@/composables/useConfirm'
import { useExerciseDefaultsUpdate } from '@/composables/useExerciseDefaultsUpdate'
import AppButton from '@/components/ui/AppButton.vue'
import ConfirmActionDialog from '@/components/ui/ConfirmActionDialog.vue'
import ExerciseUpdateDialog from '@/components/exercises/ExerciseUpdateDialog.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import ErrorMessage from '@/components/ui/ErrorMessage.vue'
import FormField from '@/components/ui/FormField.vue'
import PageHeader from '@/components/ui/PageHeader.vue'
import AddExerciseDialog from '@/components/exercises/AddExerciseDialog.vue'
import RoutineItemRow from '@/components/routines/RoutineItemRow.vue'
import SortableList from '@/components/ui/SortableList.vue'
import CompactExerciseCard from '@/components/exercises/CompactExerciseCard.vue'
import UnsavedChangesDialog from '@/components/ui/UnsavedChangesDialog.vue'

const props = defineProps<{ id?: string; sourceId?: string }>()

const router = useRouter()
const workout = useWorkoutStore()
const { busy, error, run } = useAsyncAction()

const existing = props.id === undefined ? null : (findById(workout.routines, props.id) ?? null)
const notFound = props.id !== undefined && existing === null
const source = props.sourceId === undefined ? null : (findById(workout.routines, props.sourceId) ?? null)
const draft = ref<Routine>(initialDraft())
const baseline = cloneData(draft.value)
const errors = ref<ValidationErrors<RoutineField>>({})
const pickerOpen = ref(false)
const confirm = useConfirm()
const exerciseDefaults = useExerciseDefaultsUpdate('routine')
const { dialog: updateDialog, respond: respondToUpdate } = exerciseDefaults

function initialDraft(): Routine {
  if (existing) return cloneData(existing)
  return source ? duplicateRoutine(source) : createRoutine()
}

const title = computed(() => (existing ? existing.name : 'Nouveau parcours'))
const rows = computed(() =>
  draft.value.items.flatMap((item, index) => {
    const exercise = workout.exercisesById.get(item.exerciseId)
    if (!exercise) return []
    const exerciseUpdate = {
      upToDate: hasSameTargets(exercise, item.targets),
      changes: targetChanges(exercise, item.targets),
      ...exerciseDefaults.stateOf(item.id),
    }
    return [{ item, index, exercise, imageSrc: exerciseImageSrc(exercise, workout.images), exerciseUpdate }]
  }),
)

function addExercise(exercise: Exercise) {
  draft.value.items = [...draft.value.items, createRoutineItem(exercise)]
  errors.value.items = undefined
  pickerOpen.value = false
}

function updateItem(itemId: string, changes: Partial<RoutineItem>) {
  draft.value.items = draft.value.items.map((item) => (item.id === itemId ? { ...item, ...changes } : item))
}

type Row = (typeof rows.value)[number]
const rowKey = (row: Row) => row.item.id

function moveRow(fromRow: number, toRow: number) {
  const from = rows.value[fromRow]
  const to = rows.value[toRow]
  if (from && to) draft.value.items = moveItem(draft.value.items, from.index, to.index)
}

function moveBy(row: Row, offset: -1 | 1) {
  const position = rows.value.indexOf(row)
  moveRow(position, position + offset)
}

function removeItem(itemId: string) {
  draft.value.items = removeById(draft.value.items, itemId)
}

async function persist(): Promise<boolean> {
  errors.value = validateRoutine(draft.value)
  if (hasErrors(errors.value)) return false
  return (await run(() => workout.saveRoutine(draft.value).then(() => true))) === true
}

const leaveGuard = useLeaveGuard({ isDirty: () => !isSameData(draft.value, baseline), save: persist })

async function save() {
  if (!(await persist())) return
  leaveGuard.allowLeave()
  await router.push({ name: 'routines' })
}

async function remove() {
  if (!existing) return
  const confirmed = await confirm.ask({
    title: 'Supprimer le parcours ?',
    message: `« ${existing.name} » sera supprimé. Tes séances passées sont conservées.`,
    confirmLabel: 'Supprimer',
    destructive: true,
  })
  if (!confirmed) return
  await run(async () => {
    await workout.deleteRoutine(existing.id)
    leaveGuard.allowLeave()
    await router.push({ name: 'routines' })
  })
}
</script>

<template>
  <div class="page">
    <PageHeader :title="title" :back-to="{ name: 'routines' }" />

    <EmptyState v-if="notFound" icon="route" title="Parcours introuvable" message="Il a peut-être été supprimé.">
      <AppButton :to="{ name: 'routines' }">Retour aux parcours</AppButton>
    </EmptyState>

    <form v-else class="stack-lg" novalidate @submit.prevent="save">
      <FormField v-slot="field" label="Nom du parcours" :error="errors.name" data-tour="routine-name">
        <input
          :id="field.id"
          v-model="draft.name"
          type="text"
          placeholder="Haut du corps, Jambes, Full body…"
          :aria-describedby="field.describedBy"
          :aria-invalid="field.invalid"
        />
      </FormField>

      <section class="stack">
        <h2 class="section-title">Exercices</h2>
        <EmptyState v-if="rows.length === 0" title="Parcours vide" message="Ajoute les exercices dans l’ordre où tu les fais." />
        <SortableList :items="rows" :item-key="rowKey" @move="moveRow">
          <template #default="{ item: row, index, compact }">
            <CompactExerciseCard v-if="compact" :exercise="row.exercise" :image-src="row.imageSrc" :position="index + 1" />
            <RoutineItemRow
              v-else
              :item="row.item"
              :exercise="row.exercise"
              :image-src="row.imageSrc"
              :index="index"
              :exercise-update="row.exerciseUpdate"
              @update:targets="updateItem(row.item.id, { targets: $event })"
              @update:notes="updateItem(row.item.id, { notes: $event })"
              @move="moveBy(row, $event)"
              @remove="removeItem(row.item.id)"
              @apply-to-exercise="exerciseDefaults.apply(row.item.id, row.exercise.id, row.item.targets)"
            />
          </template>
        </SortableList>
        <ErrorMessage v-if="errors.items" :message="errors.items" />
        <AppButton icon="plus" block data-tour="routine-add-exercise" @click="pickerOpen = true">Ajouter un exercice</AppButton>
      </section>

      <FormField v-slot="field" label="Notes">
        <textarea :id="field.id" v-model="draft.notes" />
      </FormField>

      <ErrorMessage v-if="error" :message="error" />

      <div class="sticky-actions">
        <AppButton v-if="existing" variant="danger" icon="trash" :disabled="busy" @click="remove">Supprimer</AppButton>
        <AppButton type="submit" variant="primary" icon="check" :loading="busy">Enregistrer</AppButton>
      </div>
    </form>

    <AddExerciseDialog
      :open="pickerOpen"
      :exercises="workout.exercises"
      :images="workout.images"
      @pick="addExercise"
      @close="pickerOpen = false"
    />

    <UnsavedChangesDialog
      :open="leaveGuard.open.value"
      :can-save="leaveGuard.canSave"
      :saving="leaveGuard.saving.value"
      @choose="leaveGuard.choose"
    />
    <ConfirmActionDialog :request="confirm.request.value" @respond="confirm.respond" />
    <ExerciseUpdateDialog :open="updateDialog.open" :message="updateDialog.message" @respond="respondToUpdate" />
  </div>
</template>
