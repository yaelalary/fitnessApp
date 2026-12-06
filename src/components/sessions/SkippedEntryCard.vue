<script setup lang="ts">
import { computed } from 'vue'
import type { Exercise, SessionEntry } from '@/domain/types'
import AppButton from '@/components/ui/AppButton.vue'
import DragHandle from '@/components/ui/DragHandle.vue'
import RemoveItemButton from '@/components/ui/RemoveItemButton.vue'
import ExerciseSummary from '@/components/exercises/ExerciseSummary.vue'
import SessionNoteField from './SessionNoteField.vue'
import { entryAnchorId } from '@/router/sessionLinks'

const props = defineProps<{ entry: SessionEntry; exercise: Exercise; imageSrc: string | null }>()
const emit = defineEmits<{ update: [entry: SessionEntry]; move: [offset: -1 | 1]; remove: [] }>()

const anchorId = computed(() => entryAnchorId(props.entry.id))

function patch(changes: Partial<SessionEntry>) {
  emit('update', { ...props.entry, ...changes })
}
</script>

<template>
  <article :id="anchorId" class="card stack skipped-entry">
    <ExerciseSummary :exercise="exercise" :image-src="imageSrc" hide-equipment>
      <DragHandle :item-label="exercise.name" @move="emit('move', $event)" />
    </ExerciseSummary>
    <p class="small muted">Exercice passé : il ne compte pas dans cette séance.</p>
    <SessionNoteField
      :model-value="entry.sessionNote"
      placeholder="Pourquoi ? Machine en panne, occupée…"
      @update:model-value="patch({ sessionNote: $event })"
    />
    <RemoveItemButton @remove="emit('remove')">
      <template #beside>
        <AppButton size="sm" variant="ghost" icon="play" @click="patch({ skipped: false })">Faire l’exercice</AppButton>
      </template>
    </RemoveItemButton>
  </article>
</template>

<style scoped>
.skipped-entry {
  scroll-margin-top: calc(var(--header-height) + var(--space-3));
  background: var(--color-surface-sunken);
  box-shadow: none;
}
</style>
