export interface OnboardingContext {
  seen: boolean
  exerciseCount: number
  sessionCount: number
}

export function shouldOfferOnboarding(context: OnboardingContext): boolean {
  return !context.seen && context.exerciseCount === 0 && context.sessionCount === 0
}

export function withOnboardedProfile(profileIds: readonly string[], profileId: string): string[] {
  return profileIds.includes(profileId) ? [...profileIds] : [...profileIds, profileId]
}

export function normalizeOnboardedProfileIds(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((id): id is string => typeof id === 'string' && id !== '') : []
}
