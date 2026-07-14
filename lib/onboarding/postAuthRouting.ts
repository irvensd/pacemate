import { useMemo } from 'react';
import type { Href } from 'expo-router';
import type { AccountOnboardingStatus, TrainingSetupStatus } from '@/lib/onboarding/accountOnboardingState';
import { resumeAccountRoute } from '@/lib/onboarding/accountOnboardingState';

export function resolvePostAuthHref(input: {
  accountOnboardingStatus: AccountOnboardingStatus;
  trainingSetupStatus: TrainingSetupStatus;
  onboardingComplete: boolean;
  hasProfileProgress: boolean;
}): Href {
  if (input.onboardingComplete || input.trainingSetupStatus === 'completed') {
    return '/(tabs)/home';
  }
  if (input.accountOnboardingStatus === 'completed') {
    return '/(tabs)/home';
  }
  return resumeAccountRoute(input.accountOnboardingStatus);
}

export function useHasProfileProgress(profile: { firstName?: string; username?: string }) {
  return useMemo(
    () => !!(profile.firstName?.trim() || profile.username?.trim()),
    [profile.firstName, profile.username]
  );
}
