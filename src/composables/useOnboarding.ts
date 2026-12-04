import { onMounted } from 'vue'
import { shouldOfferOnboarding } from '@/domain/onboarding'
import { useSettingsStore } from '@/stores/settings'
import { useTourStore } from '@/stores/tour'
import { useWorkoutStore } from '@/stores/workout'

export function useOnboarding() {
  const settings = useSettingsStore()
  const workout = useWorkoutStore()
  const tour = useTourStore()

  onMounted(() => {
    const profile = workout.activeProfile
    if (!profile || tour.active) return
    const offered = shouldOfferOnboarding({
      seen: settings.onboardedProfileIds.includes(profile.id),
      exerciseCount: profile.exercises.length,
      sessionCount: profile.sessions.length,
    })
    if (offered) tour.start()
  })
}
