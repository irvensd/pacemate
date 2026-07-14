import AsyncStorage from '@react-native-async-storage/async-storage';
import type { OnboardingSoloRaceData } from '@/types';
import { STORAGE_BASE, scopedKey } from '@/lib/storage/userScopedKeys';

export interface OnboardingEventProgress {
  step: number;
  data: Partial<OnboardingSoloRaceData>;
}

export async function saveOnboardingProgress(
  userId: string,
  progress: OnboardingEventProgress
): Promise<void> {
  const payload = JSON.stringify(progress);
  await AsyncStorage.multiSet([
    [scopedKey(STORAGE_BASE.eventProgress, userId), payload],
    [scopedKey(STORAGE_BASE.raceSetupProgress, userId), payload],
  ]);
}

export async function loadOnboardingProgress(
  userId: string
): Promise<OnboardingEventProgress | null> {
  try {
    const raw =
      (await AsyncStorage.getItem(scopedKey(STORAGE_BASE.eventProgress, userId))) ??
      (await AsyncStorage.getItem(scopedKey(STORAGE_BASE.raceSetupProgress, userId)));
    if (raw) return JSON.parse(raw) as OnboardingEventProgress;
  } catch {
    // ignore
  }
  return null;
}

export async function clearOnboardingProgress(userId: string): Promise<void> {
  await AsyncStorage.multiRemove([
    scopedKey(STORAGE_BASE.eventProgress, userId),
    scopedKey(STORAGE_BASE.raceSetupProgress, userId),
  ]);
}

export const DEFAULT_ONBOARDING_EVENT: Partial<OnboardingSoloRaceData> = {
  eventCategory: undefined,
  eventFormat: undefined,
  eventType: 'hybrid_singles',
  trainingModeChoice: 'solo',
  startingPointMode: 'baseline_sessions',
  useBaselineForLevel: true,
  targetNotSure: false,
  trainingDaysPerWeek: 4,
  noReminder: true,
  preferredTrainingDays: [],
  sessionDurationPreference: '60',
  stationFocus: [],
  runningFocus: [],
  baselineChoice: 'week1_sessions',
  setupStep: 1,
};
