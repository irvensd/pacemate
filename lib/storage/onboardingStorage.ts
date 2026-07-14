import AsyncStorage from '@react-native-async-storage/async-storage';
import type { OnboardingProfileData } from '@/types';
import {
  STORAGE_BASE,
  scopedKey,
  wipeLegacyGlobalOnboardingKeys,
  clearUserScopedOnboardingKeys,
} from '@/lib/storage/userScopedKeys';

export async function saveOnboardingProfileDraft(
  userId: string,
  profile: Partial<OnboardingProfileData>
): Promise<void> {
  await AsyncStorage.setItem(
    scopedKey(STORAGE_BASE.onboardingProfile, userId),
    JSON.stringify(profile)
  );
}

export async function loadOnboardingProfileDraft(
  userId: string
): Promise<Partial<OnboardingProfileData> | null> {
  try {
    const raw = await AsyncStorage.getItem(scopedKey(STORAGE_BASE.onboardingProfile, userId));
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return null;
}

export async function clearOnboardingProfileDraft(userId: string): Promise<void> {
  await AsyncStorage.removeItem(scopedKey(STORAGE_BASE.onboardingProfile, userId));
}

export async function setLocalOnboardingComplete(
  userId: string,
  complete: boolean
): Promise<void> {
  await AsyncStorage.setItem(
    scopedKey(STORAGE_BASE.onboardingComplete, userId),
    complete ? 'true' : 'false'
  );
}

export async function getLocalOnboardingComplete(userId: string): Promise<boolean> {
  return (
    (await AsyncStorage.getItem(scopedKey(STORAGE_BASE.onboardingComplete, userId))) === 'true'
  );
}

/** Clears legacy globals and, when known, the given user's scoped onboarding keys. */
export async function clearOnboardingStorage(userId?: string | null): Promise<void> {
  await wipeLegacyGlobalOnboardingKeys();
  if (userId) {
    await clearUserScopedOnboardingKeys(userId);
  }
}
