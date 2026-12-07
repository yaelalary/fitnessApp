<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import type { Exercise, SessionEntry, SetLog } from '@/domain/types'
import { categoryOf } from '@/domain/categories'
import { setNounTitle } from '@/domain/setNouns'
import { addSet, describePerformance, isEntryComplete, removeSet, updateSet } from '@/domain/sessions'
import { NO_TARGET_CHANGES, setChangeAt } from '@/domain/exerciseDefaults'
import AppButton from '@/components/ui/AppButton.vue'
import DragHandle from '@/components/ui/DragHandle.vue'
import RemoveItemButton from '@/components/ui/RemoveItemButton.vue'
import ErrorMessage from '@/components/ui/ErrorMessage.vue'
import ApplyToExerciseButton, { type ExerciseUpdateProps } from '@/components/exercises/ApplyToExerciseButton.vue'
import ExerciseNoteField from '@/components/exercises/ExerciseNoteField.vue'
import ExerciseSummary from '@/components/exercises/ExerciseSummary.vue'
import RestField from '@/components/exercises/RestField.vue'
import RestTimer from './RestTimer.vue'
import SessionNoteField from './SessionNoteField.vue'
import IntervalsEditor from './IntervalsEditor.vue'
import MovementDialog from '@/components/movements/MovementDialog.vue'
import { resolveMovement } from '@/domain/movements'
import { useMovementCatalog } from '@/composables/useMovementCatalog'
import SetRow from './SetRow.vue'
import { entryAnchorId } from '@/router/sessionLinks'

const props = defineProps<{
  sessionId: string
  entry: SessionEntry
  exercise: Exercise
  imageSrc: string | null
  previous: SessionEntry | null
  exerciseUpdate?: ExerciseUpdateProps | null
  current?: boolean
  reference?: string
}>()

const emit = defineEmits<{ update: [entry: SessionEntry]; move: [offset: -1 | 1]; remove: []; 'apply-to-exercise': [] }>()

const config = computed(() => categoryOf(props.entry.category))
const addSetLabel = computed(() => setNounTitle(config.value.setNoun))
const previousSummary = computed(() => (props.previous ? describePerformance(props.previous) : ''))
const complete = computed(() => isEntryComplete(props.entry))
const demoOpen = ref(false)
const anchorId = computed(() => entryAnchorId(props.entry.id))
const changes = computed(() => props.exerciseUpdate?.changes ?? NO_TARGET_CHANGES)
const setRows = computed(() => props.entry.sets.map((set, index) => ({ set, index, changes: setChangeAt(changes.value, index) })))
const restChanged = computed(() => changes.value.restSeconds)
const { movements, ensureLoaded } = useMovementCatalog()
const movement = computed(() => resolveMovement(movements.value, props.exercise))

onMounted(() => {
  void ensureLoaded()
})

function patch(changes: Partial<SessionEntry>) {
  emit('update', { ...props.entry, ...changes })
}

function patchSet(index: number, changes: Partial<SetLog>) {
  emit('update', updateSet(props.entry, index, changes))
}
</script>

<template>
  <article :id="anchorId" class="card stack entry" :class="{ 'entry--complete': complete, 'entry--current': current }">
    <ExerciseSummary :exercise="exercise" :image-src="imageSrc" zoomable renamable hide-equipment>
      <DragHandle :item-label="exercise.name" @move="emit('move', $event)" />
    </ExerciseSummary>
    <div v-if="reference || previousSummary">
      <p v-if="reference" class="small muted">Référence : {{ reference }}</p>
      <p v-if="previousSummary" class="small muted">Dernière fois : {{ previousSummary }}</p>
    </div>
    <div v-if="movement">
      <AppButton size="sm" variant="ghost" icon="play" @click="demoOpen = true">Voir le mouvement</AppButton>
      <MovementDialog :open="demoOpen" :movement="movement" :title="exercise.name" @close="demoOpen = false" />
    </div>

    <template v-if="config.tracking === 'sets'">
      <ol class="stack">
        <SetRow
          v-for="row in setRows"
          :key="row.index"
          :set="row.set"
          :index="row.index"
          :config="config"
          :changes="row.changes"
          @update="patchSet(row.index, $event)"
          @remove="emit('update', removeSet(entry, row.index))"
        />
      </ol>
      <RestField v-if="config.usesRest" :changed="restChanged" :model-value="entry.restSeconds" @update:model-value="patch({ restSeconds: $event })" />
      <div class="cluster">
        <AppButton size="sm" icon="plus" @click="emit('update', addSet(entry))">{{ addSetLabel }}</AppButton>
        <RestTimer
          v-if="config.usesRest"
          :seconds="entry.restSeconds"
          :session-id="sessionId"
          :entry-id="entry.id"
          :exercise-name="exercise.name"
        />
      </div>
    </template>

    <IntervalsEditor v-else :entry="entry" :config="config" :changes="changes" @update="emit('update', $event)" />

    <ExerciseNoteField :exercise="exercise" />
    <SessionNoteField :model-value="entry.sessionNote" @update:model-value="patch({ sessionNote: $event })" />

    <ErrorMessage v-if="exerciseUpdate?.error" :message="exerciseUpdate.error" />
    <RemoveItemButton @remove="emit('remove')">
      <template #beside>
        <AppButton size="sm" variant="ghost" icon="forward" @click="patch({ skipped: true })">Passer</AppButton>
      </template>
      <ApplyToExerciseButton
        v-if="exerciseUpdate"
        :up-to-date="exerciseUpdate.upToDate"
        :busy="exerciseUpdate.busy"
        @apply="emit('apply-to-exercise')"
      />
    </RemoveItemButton>
  </article>
</template>

<style scoped>
.entry {
  scroll-margin-top: calc(var(--header-height) + var(--space-3));
  transition: border-color var(--duration-medium) var(--easing);
}

.entry--complete,
.entry--current {
  border-color: var(--color-success);
}

.entry--current {
  border-style: dashed;
}
</style>
