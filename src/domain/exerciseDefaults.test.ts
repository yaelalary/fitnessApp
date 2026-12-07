import { describe, expect, it } from 'vitest'
import type { Exercise } from './types'
import { anySetChange, applyTargetsToExercise, exerciseUpdateMessage, hasSameTargets, intervalChangeAt, setChangeAt, targetChanges, targetsFromEntry } from './exerciseDefaults'
import { createExercise } from './exercises'
import { createEntry, updateSet } from './sessions'
import { targetSets, withTargetSets } from './setTargets'
import { targetIntervals, updateInterval } from './intervals'

const press: Exercise = {
  ...createExercise('strength'),
  id: 'presse',
  name: 'Presse',
  defaults: { sets: 3, reps: 10, weightKg: 40, restSeconds: 90, durationMinutes: 0 },
}

describe('mettre à jour l’exercice depuis la séance', () => {
  it('reprend les répétitions, charges et récup réellement faites', () => {
    let entry = createEntry(press, press.defaults)
    entry = updateSet(entry, 1, { weightKg: 45 })
    entry = updateSet(entry, 2, { weightKg: 50, reps: 8 })
    entry = { ...entry, restSeconds: 120 }
    const targets = targetsFromEntry(entry, press.defaults)
    expect(targetSets(targets)).toEqual([
      { reps: 10, weightKg: 40 },
      { reps: 10, weightKg: 45 },
      { reps: 8, weightKg: 50 },
    ])
    expect(targets.restSeconds).toBe(120)
  })

  it('indique que l’exercice est à jour tant que la séance n’a rien changé', () => {
    const entry = createEntry(press, press.defaults)
    expect(hasSameTargets(press, targetsFromEntry(entry, press.defaults))).toBe(true)
    const heavier = updateSet(entry, 0, { weightKg: 42.5 })
    expect(hasSameTargets(press, targetsFromEntry(heavier, press.defaults))).toBe(false)
  })

  it('ignore les cases cochées, qui ne font pas partie de l’objectif', () => {
    const entry = updateSet(createEntry(press, press.defaults), 0, { done: true })
    expect(hasSameTargets(press, targetsFromEntry(entry, press.defaults))).toBe(true)
  })

  it('reprend les paliers du cardio et leurs réglages', () => {
    const treadmill: Exercise = { ...createExercise('cardio'), id: 'tapis', name: 'Tapis', settings: ['speed'] }
    let entry = createEntry(treadmill, treadmill.defaults)
    entry = updateInterval(entry, 0, { durationMinutes: 12, values: { speed: 10, incline: 2 }, done: true })
    const updated = applyTargetsToExercise(treadmill, targetsFromEntry(entry, treadmill.defaults))
    expect(targetIntervals(updated.defaults)).toEqual([{ durationMinutes: 12, values: { speed: 10, incline: 2 }, done: false }])
    expect(updated.defaults.durationMinutes).toBe(12)
    expect(updated.settings).toEqual(['speed', 'incline'])
  })
})

describe('mettre à jour l’exercice depuis le parcours', () => {
  it('compare l’objectif du parcours à celui de l’exercice', () => {
    expect(hasSameTargets(press, { ...press.defaults })).toBe(true)
    const changed = withTargetSets(press.defaults, [
      { reps: 10, weightKg: 40 },
      { reps: 10, weightKg: 50 },
    ])
    expect(hasSameTargets(press, changed)).toBe(false)
    expect(hasSameTargets(applyTargetsToExercise(press, changed), changed)).toBe(true)
  })
})

describe('champs modifiés par rapport à l’exercice', () => {
  it('ne signale aucun champ tant que rien n’a changé', () => {
    const changes = targetChanges(press, targetsFromEntry(createEntry(press, press.defaults), press.defaults))
    expect(changes.sets.every((set) => !set.reps && !set.weightKg)).toBe(true)
    expect(changes.restSeconds).toBe(false)
    expect(changes.setCount).toBe(false)
  })

  it('signale précisément la charge, les répétitions et la récup modifiées', () => {
    let entry = createEntry(press, press.defaults)
    entry = updateSet(entry, 1, { weightKg: 45 })
    entry = updateSet(entry, 2, { reps: 8 })
    entry = { ...entry, restSeconds: 120 }
    const changes = targetChanges(press, targetsFromEntry(entry, press.defaults))
    expect(changes.sets).toEqual([
      { reps: false, weightKg: false },
      { reps: false, weightKg: true },
      { reps: true, weightKg: false },
    ])
    expect(changes.restSeconds).toBe(true)
    expect(anySetChange(changes)).toEqual({ reps: true, weightKg: true })
  })

  it('signale une série ajoutée comme entièrement nouvelle, et le changement du nombre de séries', () => {
    const fourSets = withTargetSets(press.defaults, [...targetSets(press.defaults), { reps: 10, weightKg: 40 }])
    const changes = targetChanges(press, fourSets)
    expect(changes.setCount).toBe(true)
    expect(setChangeAt(changes, 3)).toEqual({ reps: true, weightKg: true })
    expect(setChangeAt(changes, 9)).toEqual({ reps: false, weightKg: false })
  })

  it('signale la durée et les réglages modifiés d’un palier de cardio', () => {
    const bike: Exercise = {
      ...createExercise('cardio'),
      settings: ['speed', 'incline'],
      defaults: { sets: 0, reps: 0, weightKg: 0, restSeconds: 0, durationMinutes: 0, intervals: [{ durationMinutes: 10, values: { speed: 8, incline: 2 }, done: false }] },
    }
    let entry = createEntry(bike, bike.defaults)
    entry = updateInterval(entry, 0, { values: { speed: 9, incline: 2 } })
    const change = intervalChangeAt(targetChanges(bike, targetsFromEntry(entry, bike.defaults)), 0)
    expect(change).toEqual({ durationMinutes: false, values: { speed: true, incline: false } })
  })
})

describe('confirmation de la mise à jour', () => {
  it('explique d’où viennent les nouvelles valeurs et ce qu’elles changent', () => {
    expect(exerciseUpdateMessage('session')).toContain('Les valeurs de cette séance remplaceront celles de l’exercice')
    expect(exerciseUpdateMessage('routine')).toContain('Les valeurs de ce parcours remplaceront celles de l’exercice')
    expect(exerciseUpdateMessage('session')).toContain('prochaines séances')
  })
})
