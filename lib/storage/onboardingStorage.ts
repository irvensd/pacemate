import AsyncStorage from '@react-native-async-storage/async-storage';
import type { OnboardingProfileData } from '@/types';

const ONBOARDING_PROFILE_KEY = '@pacemate/onboarding_profile';
const ONBOARDING_COMPLETE_KEY = '@pacemate/onboarding';

export async function saveOnboardingProfileDraft(
  profile: Partial<OnboardingProfileData>
): Promise<void> {
  await AsyncStorage.setItem(ONBOARDING_PROFILE_KEY, JSON.stringify(profile));
}

export async function loadOnboardingProfileDraft(): Promise<Partial<OnboardingProfileData> | null> {
  try {
    const raw = await AsyncStorage.getItem(ONBOARDING_PROFILE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return null;
}

export async function clearOnboardingProfileDraft(): Promise<void> {
  await AsyncStorage.removeItem(ONBOARDING_PROFILE_KEY);
}

export async function setLocalOnboardingComplete(complete: boolean): Promise<void> {
  await AsyncStorage.setItem(ONBOARDING_COMPLETE_KEY, complete ? 'true' : 'false');
}

export async function getLocalOnboardingComplete(): Promise<boolean> {
  return (await AsyncStorage.getItem(ONBOARDING_COMPLETE_KEY)) === 'true';
}

export async function clearOnboardingStorage(): Promise<void> {
  await Promise.all([
    AsyncStorage.removeItem(ONBOARDING_PROFILE_KEY),
    AsyncStorage.removeItem(ONBOARDING_COMPLETE_KEY),
  ]);
}
