import { Redirect } from 'expo-router';
import { useAuthStore } from '@/store/authStore';

function hasProfileProgress(profile: { firstName?: string; username?: string }) {
  return !!(profile.firstName?.trim() || profile.username?.trim());
}

export default function Index() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const onboardingComplete = useAuthStore((s) => s.onboardingComplete);
  const pendingRaceSetup = useAuthStore((s) => s.pendingRaceSetup);
  const onboardingProfile = useAuthStore((s) => s.onboardingProfile);
  const isLoading = useAuthStore((s) => s.isLoading);

  if (isLoading) return null;

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/welcome" />;
  }

  if (!onboardingComplete) {
    if (pendingRaceSetup) {
      return <Redirect href="/(tabs)/home" />;
    }
    if (hasProfileProgress(onboardingProfile)) {
      return <Redirect href="/(onboarding)/event-setup" />;
    }
    return <Redirect href="/(onboarding)/profile" />;
  }

  return <Redirect href="/(tabs)/home" />;
}
