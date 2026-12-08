import type { Session } from './types'
import { entryToSample, mergeSamples, performedEntries, sortSessionsDesc, summarizeSession } from './sessions'
import { categoryOf } from './categories'
import { METRICS } from './metrics'
import { RECENT_DAYS, sessionsWithinDays } from './stats'
import { formatMass, formatNumber, formatWithUnit, roundTo } from './numbers'
import { formatHoursAndMinutes } from './dates'
import { capitalize, withDe, withQue } from './text'
import { pickOne, seededRandom, seedFromText } from './random'

export type FactPeriod = 'all' | 'recent' | 'last'

export const FACT_PERIODS: Record<FactPeriod, { label: string; select: (sessions: readonly Session[], today: string) => Session[] }> = {
  all: { label: 'Total', select: (sessions) => [...sessions] },
  recent: { label: `${RECENT_DAYS} jours`, select: (sessions, today) => sessionsWithinDays(sessions, today, RECENT_DAYS) },
  last: { label: 'Dernière séance', select: (sessions) => sortSessionsDesc(sessions).slice(0, 1) },
}

export const FACT_PERIOD_ORDER: FactPeriod[] = ['all', 'recent', 'last']

export function sessionsForPeriod(sessions: readonly Session[], period: FactPeriod, today: string): Session[] {
  return FACT_PERIODS[period].select(sessions, today)
}

export interface FactTotals {
  volumeKg: number
  reps: number
  cardioMinutes: number
  distanceKm: number
}

function countsRepetitions(category: Session['entries'][number]['category']): boolean {
  const config = categoryOf(category)
  return config.tracking === 'sets' && config.repsUnit === 'reps'
}

function repsOf(session: Session): number {
  const entries = performedEntries(session).filter((entry) => countsRepetitions(entry.category))
  return METRICS.totalReps.compute(mergeSamples(entries.map(entryToSample))) ?? 0
}

export function factTotals(sessions: readonly Session[]): FactTotals {
  return sessions.reduce<FactTotals>(
    (totals, session) => {
      const summary = summarizeSession(session)
      const distanceKm = performedEntries(session).reduce((sum, entry) => sum + entry.distanceKm, 0)
      return {
        volumeKg: totals.volumeKg + summary.volumeKg,
        reps: totals.reps + repsOf(session),
        cardioMinutes: totals.cardioMinutes + summary.cardioMinutes,
        distanceKm: totals.distanceKm + distanceKm,
      }
    },
    { volumeKg: 0, reps: 0, cardioMinutes: 0, distanceKm: 0 },
  )
}

export interface Reference {
  amount: number
  one: string
  many: string
}

export type FactSentence = (total: string, comparison: string) => string

interface FunFactKind {
  id: keyof FactTotals
  icon: 'dumbbell' | 'refresh' | 'timer' | 'route'
  format: (total: number) => string
  sentences: FactSentence[]
  references: Reference[]
}

function formatMassText(kg: number): string {
  const { value, unit } = formatMass(kg)
  return `${value} ${unit}`
}

function formatDistance(km: number): string {
  return formatWithUnit(km < 10 ? roundTo(km, 1) : Math.round(km), 'km')
}

export const FUN_FACT_KINDS: FunFactKind[] = [
  {
    id: 'volumeKg',
    icon: 'dumbbell',
    format: formatMassText,
    sentences: [
      (total, thing) => `Wow ! Tu as soulevé ${total}, autant ${withQue(thing)} !`,
      (total, thing) => `${total} au total : c’est le poids ${withDe(thing)} !`,
      (total, thing) => `Tout soulevé d’un coup, ça ferait ${total}. Autrement dit, tu as porté ${thing} !`,
      (total, thing) => `${capitalize(thing)} ? Tu as soulevé l’équivalent : ${total} !`,
      (total, thing) => `À la force des bras, tu as déplacé ${total}, soit le poids ${withDe(thing)}.`,
    ],
    references: [
      { amount: 4, one: 'un chat', many: 'chats' },
      { amount: 9, one: 'un pack de six bouteilles d’eau', many: 'packs de six bouteilles d’eau' },
      { amount: 23, one: 'une valise en soute', many: 'valises en soute' },
      { amount: 30, one: 'un manchot empereur', many: 'manchots empereurs' },
      { amount: 70, one: 'une machine à laver', many: 'machines à laver' },
      { amount: 100, one: 'un panda géant', many: 'pandas géants' },
      { amount: 160, one: 'un gorille', many: 'gorilles' },
      { amount: 190, one: 'un lion', many: 'lions' },
      { amount: 250, one: 'un piano droit', many: 'pianos droits' },
      { amount: 450, one: 'un ours polaire', many: 'ours polaires' },
      { amount: 500, one: 'un cheval', many: 'chevaux' },
      { amount: 600, one: 'une vache', many: 'vaches' },
      { amount: 800, one: 'une Formule 1', many: 'Formule 1' },
      { amount: 1_000, one: 'une petite citadine', many: 'petites citadines' },
      { amount: 1_500, one: 'un hippopotame', many: 'hippopotames' },
      { amount: 2_300, one: 'un rhinocéros blanc', many: 'rhinocéros blancs' },
      { amount: 6_000, one: 'un éléphant d’Afrique', many: 'éléphants d’Afrique' },
      { amount: 8_000, one: 'un tyrannosaure', many: 'tyrannosaures' },
      { amount: 12_000, one: 'un bus', many: 'bus' },
      { amount: 30_000, one: 'une baleine à bosse', many: 'baleines à bosse' },
      { amount: 56_000, one: 'un char Leclerc', many: 'chars Leclerc' },
      { amount: 150_000, one: 'une baleine bleue', many: 'baleines bleues' },
      { amount: 575_000, one: 'un Airbus A380 au décollage', many: 'Airbus A380 au décollage' },
      { amount: 7_300_000, one: 'la tour Eiffel', many: 'tours Eiffel' },
    ],
  },
  {
    id: 'reps',
    icon: 'refresh',
    format: (reps) => `${formatNumber(reps)} répétitions`,
    sentences: [
      (total, thing) => `${capitalize(total)}, plus ${withQue(thing)} !`,
      (total, thing) => `Tu as enchaîné ${total}, autant ${withQue(thing)} !`,
      (total, thing) => `${capitalize(total)} au compteur : tu dépasses ${thing} !`,
    ],
    references: [
      { amount: 88, one: 'les touches d’un piano', many: 'fois les touches d’un piano' },
      { amount: 206, one: 'les os du corps humain', many: 'fois les os du corps humain' },
      { amount: 674, one: 'les marches jusqu’au 2e étage de la tour Eiffel', many: 'fois les marches jusqu’au 2e étage de la tour Eiffel' },
      { amount: 1_000, one: 'un puzzle de 1 000 pièces', many: 'puzzles de 1 000 pièces' },
      { amount: 1_576, one: 'les marches de l’Empire State Building', many: 'fois les marches de l’Empire State Building' },
      { amount: 7_000, one: 'les langues parlées dans le monde', many: 'fois les langues parlées dans le monde' },
      { amount: 10_000, one: 'les pas conseillés pour une journée', many: 'journées à 10 000 pas' },
      { amount: 20_000, one: 'les lieues sous les mers de Jules Verne', many: 'fois les lieues sous les mers de Jules Verne' },
      { amount: 100_000, one: 'les cheveux d’une tête', many: 'chevelures entières' },
    ],
  },
  {
    id: 'cardioMinutes',
    icon: 'timer',
    format: formatHoursAndMinutes,
    sentences: [
      (total, thing) => `${total} de cardio au compteur : c’est la durée ${withDe(thing)} !`,
      (total, thing) => `Tu as fait ${total} de cardio, aussi long ${withQue(thing)} !`,
      (total, thing) => `${total} à transpirer : le temps ${withDe(thing)} !`,
      (total, thing) => `Ton cardio cumulé dure ${total}, de quoi caser ${thing} !`,
    ],
    references: [
      { amount: 3, one: 'la cuisson d’un œuf à la coque', many: 'cuissons d’œufs à la coque' },
      { amount: 8, one: 'le voyage de la lumière du Soleil jusqu’à la Terre', many: 'voyages de la lumière du Soleil jusqu’à la Terre' },
      { amount: 10, one: 'la cuisson d’un plat de pâtes', many: 'cuissons de pâtes' },
      { amount: 22, one: 'un épisode de sitcom', many: 'épisodes de sitcom' },
      { amount: 55, one: 'un cours au lycée', many: 'cours au lycée' },
      { amount: 90, one: 'un match de foot', many: 'matchs de foot' },
      { amount: 92, one: 'un tour de la Terre à bord de la Station spatiale', many: 'tours de la Terre à bord de la Station spatiale' },
      { amount: 121, one: 'le marathon le plus rapide de l’histoire', many: 'marathons au rythme du record du monde' },
      { amount: 152, one: 'la sortie de Neil Armstrong sur la Lune', many: 'sorties de Neil Armstrong sur la Lune' },
      { amount: 194, one: 'le film Titanic', many: 'visionnages de Titanic' },
      { amount: 510, one: 'un vol Paris–New York', many: 'vols Paris–New York' },
      { amount: 1_440, one: 'les 24 Heures du Mans', many: 'éditions des 24 Heures du Mans' },
      { amount: 4_560, one: 'le voyage d’Apollo 11 jusqu’à la Lune', many: 'voyages d’Apollo 11 jusqu’à la Lune' },
      { amount: 115_200, one: 'le tour du monde en 80 jours', many: 'tours du monde en 80 jours' },
    ],
  },
  {
    id: 'distanceKm',
    icon: 'route',
    format: formatDistance,
    sentences: [
      (total, thing) => `Tu as parcouru ${total} : c’est ${thing} !`,
      (total, thing) => `${total} avalés en cardio, soit ${thing}.`,
      (total, thing) => `Mis bout à bout, tes ${total} font ${thing} !`,
      (total, thing) => `${total} au compteur, l’équivalent ${withDe(thing)} !`,
    ],
    references: [
      { amount: 0.33, one: 'la hauteur de la tour Eiffel', many: 'fois la hauteur de la tour Eiffel' },
      { amount: 1.9, one: 'les Champs-Élysées', many: 'fois les Champs-Élysées' },
      { amount: 8.8, one: 'la hauteur de l’Everest', many: 'fois la hauteur de l’Everest' },
      { amount: 21, one: 'un semi-marathon', many: 'semi-marathons' },
      { amount: 42, one: 'un marathon', many: 'marathons' },
      { amount: 50, one: 'le tunnel sous la Manche', many: 'fois le tunnel sous la Manche' },
      { amount: 100, one: 'la montée jusqu’à l’espace', many: 'fois la montée jusqu’à l’espace' },
      { amount: 400, one: 'l’altitude de la Station spatiale', many: 'fois l’altitude de la Station spatiale' },
      { amount: 465, one: 'la route de Paris à Lyon', many: 'fois la route de Paris à Lyon' },
      { amount: 1_000, one: 'la Loire de sa source à l’océan', many: 'fois la Loire de bout en bout' },
      { amount: 3_400, one: 'le Tour de France', many: 'Tours de France' },
      { amount: 6_650, one: 'la longueur du Nil', many: 'fois la longueur du Nil' },
      { amount: 40_075, one: 'le tour de la Terre', many: 'tours de la Terre' },
      { amount: 384_400, one: 'la distance de la Terre à la Lune', many: 'fois la distance de la Terre à la Lune' },
    ],
  },
]

export const MAX_COMPARISON_COUNT = 100
export const MAX_COMPARISON_GAP = 0.2

export interface FunFact {
  id: string
  icon: FunFactKind['icon']
  message: string
}

export function describeComparison(total: number, reference: Reference): string {
  const count = Math.floor(total / reference.amount)
  return count === 1 ? reference.one : `${formatNumber(count)} ${reference.many}`
}

function comparisonGap(total: number, reference: Reference): number {
  return (total - Math.floor(total / reference.amount) * reference.amount) / total
}

export function telling(total: number, references: readonly Reference[]): Reference[] {
  const reached = references.filter((reference) => reference.amount <= total)
  const readable = reached.filter((reference) => total / reference.amount < MAX_COMPARISON_COUNT + 1)
  const close = readable.filter((reference) => comparisonGap(total, reference) <= MAX_COMPARISON_GAP)
  if (close.length > 0) return close
  return readable.length > 0 ? readable : reached.slice(-1)
}

export function funFacts(totals: FactTotals, seed: number): FunFact[] {
  return FUN_FACT_KINDS.flatMap((kind) => {
    const total = totals[kind.id]
    const candidates = telling(total, kind.references)
    if (candidates.length === 0) return []
    const random = seededRandom(seed ^ seedFromText(kind.id))
    const reference = pickOne(candidates, random)
    const sentence = pickOne(kind.sentences, random)
    return [{ id: kind.id, icon: kind.icon, message: sentence(kind.format(total), describeComparison(total, reference)) }]
  })
}
