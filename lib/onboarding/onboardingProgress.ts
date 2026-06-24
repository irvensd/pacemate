import AsyncStorage from '@react-native-async-storage/async-storage';
import type { OnboardingSoloRaceData } from '@/types';

const ONBOARDING_PROGRESS_KEY = '@pacemate/onboarding_event_progress';

export interface OnboardingEventProgress {
  step: number;
  data: Partial<OnboardingSoloRaceData>;
}

export async function saveOnboardingProgress(progress: OnboardingEventProgress): Promise<void> {
  await AsyncStorage.setItem(ONBOARDING_PROGRESS_KEY, JSON.stringify(progress));
  // Keep legacy key in sync for resume paths
  await AsyncStorage.setItem('@pacemate/race_setup_progress', JSON.stringify(progress));
}

export async function loadOnboardingProgress(): Promise<OnboardingEventProgress | null> {
  try {
    const raw =
      (await AsyncStorage.getItem(ONBOARDING_PROGRESS_KEY)) ??
      (await AsyncStorage.getItem('@pacemate/race_setup_progress'));
    if (raw) return JSON.parse(raw) as OnboardingEventProgress;
  } catch {
    // ignore
  }
  return null;
}

export async function clearOnboardingProgress(): Promise<void> {
  await AsyncStorage.multiRemove([ONBOARDING_PROGRESS_KEY, '@pacemate/race_setup_progress']);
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
