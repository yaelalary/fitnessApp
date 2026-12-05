import { describe, expect, it } from 'vitest'
import { planImageChange, releaseImage, resolveImageSrc } from './images'
import type { Profile } from './types'
import { upsertById } from './collections'
import {
  applyFileChanges,
  applyProfileUpdate,
  imagesAfterChanges,
  parseStorageFiles,
  profileFileChanges,
  profileFileName,
  README_FILE_NAME,
  snapshotFileNames,
  snapshotToFiles,
  withoutUnknownDeletions,
} from './storageFiles'
import { createProfile, normalizeProfile, normalizeSession, serializeProfile, validateProfileName } from './profiles'

describe('planImageChange', () => {
  it('ne change rien quand on garde l’image', () => {
    expect(planImageChange('gist:image-a.txt', { kind: 'keep' }, 'b')).toEqual({ imageRef: 'gist:image-a.txt', files: {} })
  })

  it('remplace une photo stockée et supprime l’ancienne', () => {
    expect(planImageChange('gist:image-a.txt', { kind: 'upload', dataUrl: 'data:x' }, 'b')).toEqual({
      imageRef: 'gist:image-b.txt',
      files: { 'image-a.txt': null, 'image-b.txt': 'data:x' },
    })
  })

  it('passe à une URL sans fichier à écrire', () => {
    expect(planImageChange(null, { kind: 'url', url: ' https://x.fr/a.jpg ' }, 'b')).toEqual({
      imageRef: 'https://x.fr/a.jpg',
      files: {},
    })
  })

  it('libère le fichier quand on retire l’image', () => {
    expect(planImageChange('gist:image-a.txt', { kind: 'none' }, 'b')).toEqual({ imageRef: null, files: { 'image-a.txt': null } })
    expect(releaseImage('https://x.fr/a.jpg')).toEqual({})
  })
})

describe('resolveImageSrc', () => {
  it('résout les fichiers stockés et les URL', () => {
    const images = { 'image-a.txt': 'data:image/jpeg;base64,AAA' }
    expect(resolveImageSrc('gist:image-a.txt', images)).toBe('data:image/jpeg;base64,AAA')
    expect(resolveImageSrc('https://x.fr/a.jpg', images)).toBe('https://x.fr/a.jpg')
    expect(resolveImageSrc('javascript:alert(1)', images)).toBeNull()
    expect(resolveImageSrc('gist:image-missing.txt', images)).toBeNull()
  })
})

describe('fichiers de stockage', () => {
  const alex = { ...createProfile('Alex'), id: 'alex' }
  const sam = { ...createProfile('Sam'), id: 'sam' }

  it('fait un aller-retour profils + images', () => {
    const files = snapshotToFiles({ profiles: [sam, alex], images: { 'image-a.txt': 'data:a' } })
    expect(files[README_FILE_NAME]).toBeDefined()
    const parsed = parseStorageFiles(files)
    expect(parsed.profiles.map((profile) => profile.id)).toEqual(['alex', 'sam'])
    expect(parsed.images).toEqual({ 'image-a.txt': 'data:a' })
  })

  it('ignore les fichiers illisibles', () => {
    const parsed = parseStorageFiles({ [profileFileName('x')]: '{pas du json', 'profile-y.json': '{"nope":1}' })
    expect(parsed.profiles).toEqual([])
  })

  it('ne demande pas la suppression de fichiers inexistants', () => {
    const existing = snapshotFileNames({ profiles: [alex], images: { 'image-a.txt': 'x' } })
    expect(withoutUnknownDeletions({ 'image-a.txt': null, 'image-z.txt': null, 'image-n.txt': 'y' }, existing)).toEqual({
      'image-a.txt': null,
      'image-n.txt': 'y',
    })
  })

  it('applique créations et suppressions', () => {
    const files = { a: '1', b: '2' }
    expect(applyFileChanges(files, { a: null, c: '3' })).toEqual({ b: '2', c: '3' })
    expect(imagesAfterChanges({ 'image-a.txt': 'x' }, { ...profileFileChanges(alex), 'image-a.txt': null, 'image-b.txt': 'y' })).toEqual({
      'image-b.txt': 'y',
    })
  })
})

describe('applyProfileUpdate', () => {
  const now = new Date('2026-12-05T09:07:08.000Z')
  const stored = normalizeProfile({
    id: 'tifenn',
    name: 'Tifenn',
    exercises: [{ id: 'presse', name: 'Presse' }],
    routines: [{ id: 'haut', name: 'Upper body', items: [] }],
    sessions: [{ id: 'ancienne', date: '2026-12-02', entries: [] }],
  })!
  const staleCopy = { ...createProfile('Tifenn'), id: 'tifenn' }
  const newSession = normalizeSession({ id: 'nouvelle', date: '2026-12-04', entries: [] })
  const addSession = (profile: Profile): Profile => ({ ...profile, sessions: upsertById(profile.sessions, newSession) })

  it('applique la modification sur la version enregistrée, pas sur une copie en mémoire périmée', () => {
    const next = applyProfileUpdate(serializeProfile(stored), staleCopy, addSession, now)
    expect(next.exercises.map((exercise) => exercise.id)).toEqual(['presse'])
    expect(next.routines.map((routine) => routine.id)).toEqual(['haut'])
    expect(next.sessions.map((session) => session.id)).toEqual(['ancienne', 'nouvelle'])
    expect(next.updatedAt).toBe(now.toISOString())
  })

  it('repart de la copie en mémoire quand le fichier est absent, illisible ou d’un autre profil', () => {
    for (const content of [null, '{pas du json', serializeProfile({ ...stored, id: 'autre' })]) {
      expect(applyProfileUpdate(content, staleCopy, addSession, now).sessions.map((session) => session.id)).toEqual(['nouvelle'])
    }
  })
})

describe('normalizeProfile', () => {
  it('complète les champs manquants d’un ancien format', () => {
    const profile = normalizeProfile({
      id: 'p',
      name: 'Alex',
      exercises: [{ id: 'e', name: 'Squat', category: 'inconnue', defaults: { sets: '4' } }],
      sessions: [{ id: 's', entries: [] }],
    })
    expect(profile?.exercises[0]).toMatchObject({ category: 'strength', brand: null, image: null, defaults: { sets: 4, reps: 0, weightKg: 0 } })
    expect(profile?.routines).toEqual([])
    expect(profile?.sessions).toEqual([])
    expect(profile?.statsExerciseIds).toEqual([])
  })

  it('garde les exercices suivis dans les statistiques en ignorant les valeurs invalides', () => {
    const profile = normalizeProfile({ id: 'p', name: 'Alex', statsExerciseIds: ['squat', 3, null, 'press'] })
    expect(profile?.statsExerciseIds).toEqual(['squat', 'press'])
  })

  it('transforme l’ancien cardio en un palier unique, en gardant sa durée et son état coché', () => {
    const profile = normalizeProfile({
      id: 'p',
      name: 'Alex',
      sessions: [{ id: 's', date: '2026-11-20', entries: [{ id: 'a', category: 'cardio', durationMinutes: 20, done: true }, { id: 'b', category: 'cardio' }] }],
    })
    const [first, second] = profile?.sessions[0].entries ?? []
    expect(first.intervals).toEqual([{ durationMinutes: 20, values: {}, done: true }])
    expect(first.durationMinutes).toBe(20)
    expect(second.intervals).toEqual([{ durationMinutes: 0, values: {}, done: false }])
  })

  it('garde la note des exercices de parcours et la crée vide sur les anciens parcours', () => {
    const profile = normalizeProfile({
      id: 'p',
      name: 'Alex',
      routines: [{ id: 'r', name: 'Jambes', items: [{ id: 'a', exerciseId: 'x', notes: 'Pieds hauts' }, { id: 'b', exerciseId: 'y' }] }],
    })
    expect(profile?.routines[0].items.map((item) => item.notes)).toEqual(['Pieds hauts', ''])
  })

  it('reprend la dernière note écrite en séance comme note de l’exercice', () => {
    const profile = normalizeProfile({
      id: 'p',
      name: 'Alex',
      exercises: [
        { id: 'press', name: 'Presse' },
        { id: 'curl', name: 'Curl', notes: 'Coudes serrés' },
        { id: 'row', name: 'Rowing', notes: 'Dos droit' },
      ],
      sessions: [
        { id: 's2', date: '2026-11-25', entries: [{ id: 'a', exerciseId: 'press', notes: ' Siège cran 5 ' }, { id: 'b', exerciseId: 'row', notes: 'Dos droit' }] },
        { id: 's1', date: '2026-11-20', entries: [{ id: 'c', exerciseId: 'press', notes: 'Siège cran 4' }, { id: 'd', exerciseId: 'curl', notes: 'Barre EZ' }] },
        { id: 's3', date: '2026-11-28', entries: [{ id: 'e', exerciseId: 'press', notes: '' }] },
      ],
    })
    expect(profile?.exercises.map((exercise) => exercise.notes)).toEqual(['Siège cran 5', 'Coudes serrés\nBarre EZ', 'Dos droit'])
  })

  it('ne recopie pas les anciennes notes de séance comme notes de séance', () => {
    const profile = normalizeProfile({
      id: 'p',
      name: 'Alex',
      sessions: [{ id: 's', date: '2026-11-20', entries: [{ id: 'a', exerciseId: 'x', notes: 'Ancienne' }, { id: 'b', exerciseId: 'y', sessionNote: 'Fatigué' }] }],
    })
    expect(profile?.sessions[0].entries.map((entry) => entry.sessionNote)).toEqual(['', 'Fatigué'])
  })

  it('rejette un profil sans identifiant', () => {
    expect(normalizeProfile({ name: 'x' })).toBeNull()
  })
})

describe('validateProfileName', () => {
  it('refuse un nom vide ou déjà pris', () => {
    const others = [createProfile('Alex')]
    expect(validateProfileName('  ', others)).toBeDefined()
    expect(validateProfileName('alex', others)).toBeDefined()
    expect(validateProfileName('Sam', others)).toBeUndefined()
  })
})
