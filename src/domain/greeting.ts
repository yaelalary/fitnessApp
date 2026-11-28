import type { Session } from './types'
import { daysBetween } from './dates'
import { sortSessionsDesc } from './sessions'

export interface GreetingContext {
  name: string
  hour: number
  daysSinceLastSession: number | null
  hasSessionInProgress: boolean
}

export interface Greeting {
  title: string
  message: string
}

const SALUTATIONS: Array<{ untilHour: number; word: string }> = [
  { untilHour: 5, word: 'Bonsoir' },
  { untilHour: 12, word: 'Bonjour' },
  { untilHour: 18, word: 'Salut' },
  { untilHour: 24, word: 'Bonsoir' },
]

const MESSAGES: Array<{ matches: (context: GreetingContext) => boolean; message: (context: GreetingContext) => string }> = [
  { matches: (context) => context.hasSessionInProgress, message: () => 'Ta séance t’attend, on la termine ensemble ?' },
  { matches: (context) => context.daysSinceLastSession === null, message: () => 'On attaque ta toute première séance ? Je compte les répétitions !' },
  { matches: (context) => context.daysSinceLastSession === 0, message: () => 'Déjà une séance aujourd’hui, bravo ! Pense à bien boire.' },
  { matches: (context) => (context.daysSinceLastSession ?? 0) <= 2, message: () => 'Belle régularité ! On continue sur cette lancée ?' },
  { matches: (context) => (context.daysSinceLastSession ?? 0) <= 6, message: (context) => `Ça fait ${context.daysSinceLastSession} jours… on s’y remet ?` },
  { matches: () => true, message: (context) => `Tu m’as manqué ! ${context.daysSinceLastSession} jours sans séance, on repart doucement ?` },
]

function salutation(hour: number): string {
  return SALUTATIONS.find((item) => hour < item.untilHour)?.word ?? 'Salut'
}

export function daysSinceLastSession(sessions: readonly Session[], today: string): number | null {
  const [last] = sortSessionsDesc(sessions)
  return last ? Math.max(daysBetween(last.date, today), 0) : null
}

export function greetingFor(context: GreetingContext): Greeting {
  const word = salutation(context.hour)
  const title = context.name ? `${word} ${context.name} !` : `${word} !`
  const rule = MESSAGES.find((item) => item.matches(context))
  return { title, message: rule ? rule.message(context) : '' }
}
