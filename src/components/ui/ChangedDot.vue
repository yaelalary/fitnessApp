<template>
  <span class="changed-dot" role="img" aria-label="Modifié par rapport à l’exercice" />
</template>

<style scoped>
.changed-dot {
  position: absolute;
  top: calc(var(--changed-dot-size) / -2);
  right: calc(var(--changed-dot-size) / -2);
  width: var(--changed-dot-size);
  height: var(--changed-dot-size);
  border-radius: var(--radius-pill);
  background: var(--color-success);
  box-shadow: 0 0 0 var(--border-width) var(--color-surface);
}
</style>
