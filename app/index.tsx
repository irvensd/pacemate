import { Redirect } from 'expo-router';
import { useAuthStore } from '@/store/authStore';
import { resolvePostAuthHref } from '@/lib/onboarding/postAuthRouting';

export default function Index() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const onboardingComplete = useAuthStore((s) => s.onboardingComplete);
  const accountOnboardingStatus = useAuthStore((s) => s.accountOnboardingStatus);
  const trainingSetupStatus = useAuthStore((s) => s.trainingSetupStatus);
  const onboardingProfile = useAuthStore((s) => s.onboardingProfile);
  const isLoading = useAuthStore((s) => s.isLoading);

  if (isLoading) return null;

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/welcome" />;
  }

  const href = resolvePostAuthHref({
    accountOnboardingStatus,
    trainingSetupStatus,
    onboardingComplete,
    hasProfileProgress: !!(onboardingProfile.firstName?.trim() || onboardingProfile.username?.trim()),
  });

  return <Redirect href={href} />;
}
