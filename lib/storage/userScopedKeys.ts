import AsyncStorage from '@react-native-async-storage/async-storage';

/** Legacy device-global keys (pre user-scoping). Never hydrate these into a session. */
export const LEGACY_GLOBAL_STORAGE_KEYS = [
  '@pacemate/onboarding_profile',
  '@pacemate/onboarding',
  '@pacemate/account_training_onboarding_v1',
  '@pacemate/onboarding_event_progress',
  '@pacemate/race_setup_progress',
  '@pacemate/subscription',
] as const;

const LEGACY_WIPE_FLAG = '@pacemate/legacy_global_keys_wiped_v1';

export function scopedKey(base: string, userId: string): string {
  return `${base}:${userId}`;
}

export const STORAGE_BASE = {
  onboardingProfile: '@pacemate/onboarding_profile',
  onboardingComplete: '@pacemate/onboarding',
  accountTraining: '@pacemate/account_training_onboarding_v1',
  eventProgress: '@pacemate/onboarding_event_progress',
  raceSetupProgress: '@pacemate/race_setup_progress',
} as const;

/** Removes unscoped keys so they cannot leak across accounts. */
export async function wipeLegacyGlobalOnboardingKeys(): Promise<void> {
  await AsyncStorage.multiRemove([...LEGACY_GLOBAL_STORAGE_KEYS]);
}

/** One-time wipe of legacy globals on app upgrade. */
export async function ensureLegacyGlobalKeysWiped(): Promise<void> {
  try {
    const done = await AsyncStorage.getItem(LEGACY_WIPE_FLAG);
    if (done === 'true') return;
    await wipeLegacyGlobalOnboardingKeys();
    await AsyncStorage.setItem(LEGACY_WIPE_FLAG, 'true');
  } catch {
    await wipeLegacyGlobalOnboardingKeys();
  }
}

/** Clears all known user-scoped onboarding keys for a user. */
export async function clearUserScopedOnboardingKeys(userId: string): Promise<void> {
  await AsyncStorage.multiRemove([
    scopedKey(STORAGE_BASE.onboardingProfile, userId),
    scopedKey(STORAGE_BASE.onboardingComplete, userId),
    scopedKey(STORAGE_BASE.accountTraining, userId),
    scopedKey(STORAGE_BASE.eventProgress, userId),
    scopedKey(STORAGE_BASE.raceSetupProgress, userId),
  ]);
}
