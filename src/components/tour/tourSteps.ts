import type { RouteLocationRaw } from 'vue-router'
import type { MascotGesture } from '@/composables/useMascotAnimation'
import type { MascotExpression } from '@/components/mascot/MascotSpeech.vue'

export interface TourStep {
  id: string
  route: RouteLocationRaw
  target: string | null
  title: string
  message: string
  gesture: MascotGesture
  expression: MascotExpression
}

const HOME: RouteLocationRaw = { name: 'home' }
const NEW_EXERCISE: RouteLocationRaw = { name: 'exercise-new', query: { type: 'strength' } }
const NEW_ROUTINE: RouteLocationRaw = { name: 'routine-new' }
const DEMO_SESSION: RouteLocationRaw = { name: 'tour-session' }

export const TOUR_STEPS: readonly TourStep[] = [
  {
    id: 'welcome',
    route: HOME,
    target: null,
    title: 'Salut, bienvenue !',
    message: 'Je te fais faire le tour de ton carnet. Ça prend une minute, promis.',
    gesture: 'wave',
    expression: 'smile',
  },
  {
    id: 'exercises-tab',
    route: HOME,
    target: 'nav-exercises',
    title: 'Tout commence par tes exercices',
    message: 'C’est ici que tu les retrouves. Allons voir comment on en crée un.',
    gesture: 'wave',
    expression: 'smile',
  },
  {
    id: 'exercise-name',
    route: NEW_EXERCISE,
    target: 'exercise-name',
    title: 'Donne-lui un nom',
    message: 'Leg press, développé couché… Le nom que tu veux, tu pourras le changer plus tard.',
    gesture: 'wave',
    expression: 'smile',
  },
  {
    id: 'exercise-machine',
    route: NEW_EXERCISE,
    target: 'exercise-machine',
    title: 'Choisis la machine',
    message: 'C’est facultatif, mais j’en profite pour retrouver sa photo et une démo du mouvement.',
    gesture: 'cheer',
    expression: 'amazed',
  },
  {
    id: 'exercise-save',
    route: NEW_EXERCISE,
    target: 'exercise-save',
    title: 'Enregistre',
    message: 'Ton exercice rejoint ta liste. Crées-en autant que tu veux.',
    gesture: 'wave',
    expression: 'happy',
  },
  {
    id: 'routines-tab',
    route: NEW_EXERCISE,
    target: 'nav-routines',
    title: 'Place aux parcours',
    message: 'Tes parcours se rangent dans cet onglet. Allons voir comment on en assemble un.',
    gesture: 'wave',
    expression: 'smile',
  },
  {
    id: 'routine-name',
    route: NEW_ROUTINE,
    target: 'routine-name',
    title: 'Assemble un parcours',
    message: 'Un parcours, c’est ta séance type : Haut du corps, Jambes… Donne-lui un nom.',
    gesture: 'wave',
    expression: 'smile',
  },
  {
    id: 'routine-add',
    route: NEW_ROUTINE,
    target: 'routine-add-exercise',
    title: 'Ajoute tes exercices',
    message: 'Dans l’ordre où tu les fais. Ils reprennent les séries, les répétitions, la charge et la récup réglées sur l’exercice. Si quelque chose change le jour J, tu peux les ajuster ici.',
    gesture: 'wave',
    expression: 'smile',
  },
  {
    id: 'start',
    route: HOME,
    target: 'home-start',
    title: 'Lance ta séance',
    message: 'Tes parcours s’affichent ici avec un bouton « Démarrer ». Je remplis la séance avec les valeurs de tes exercices.',
    gesture: 'cheer',
    expression: 'amazed',
  },
  {
    id: 'check',
    route: DEMO_SESSION,
    target: 'set-row',
    title: 'Coche au fur et à mesure',
    message: 'Voici une séance d’exemple. Coche chaque série dès que tu la termines : l’exercice est terminé quand toutes les séries sont effectuées.',
    gesture: 'wave',
    expression: 'happy',
  },
  {
    id: 'rest',
    route: DEMO_SESSION,
    target: 'rest-timer',
    title: 'Lance ta récup',
    message: 'Après une série, touche ce bouton. Le minuteur reste en haut de l’écran, et tu es prévenu quand c’est l’heure de repartir.',
    gesture: 'wave',
    expression: 'smile',
  },
  {
    id: 'finish',
    route: DEMO_SESSION,
    target: 'session-finish',
    title: 'Termine en beauté',
    message: 'À la fin, je t’affiche ton bilan et tes records battus. Toute ta progression t’attend dans l’onglet Stats.',
    gesture: 'cheer',
    expression: 'happy',
  },
  {
    id: 'done',
    route: HOME,
    target: null,
    title: 'À toi de jouer !',
    message: 'Commence par créer ton premier exercice. Tu peux revoir cette visite quand tu veux depuis les réglages.',
    gesture: 'cheer',
    expression: 'happy',
  },
]
