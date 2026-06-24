import AsyncStorage from '@react-native-async-storage/async-storage';
import type { OnboardingSoloRaceData } from '@/types';

const RACE_SETUP_PROGRESS_KEY = '@pacemate/race_setup_progress';

export interface RaceSetupProgress {
  step: number;
  data: Partial<OnboardingSoloRaceData>;
}

export async function saveRaceSetupProgress(progress: RaceSetupProgress): Promise<void> {
  await AsyncStorage.setItem(RACE_SETUP_PROGRESS_KEY, JSON.stringify(progress));
  await AsyncStorage.setItem('@pacemate/onboarding_event_progress', JSON.stringify(progress));
}

export async function loadRaceSetupProgress(): Promise<RaceSetupProgress | null> {
  try {
    const raw =
      (await AsyncStorage.getItem(RACE_SETUP_PROGRESS_KEY)) ??
      (await AsyncStorage.getItem('@pacemate/onboarding_event_progress'));
    if (raw) return JSON.parse(raw) as RaceSetupProgress;
  } catch {
    // ignore
  }
  return null;
}

export async function clearRaceSetupProgress(): Promise<void> {
  await AsyncStorage.multiRemove([
    RACE_SETUP_PROGRESS_KEY,
    '@pacemate/onboarding_event_progress',
  ]);
}

export const DEFAULT_RACE_SETUP: Partial<OnboardingSoloRaceData> = {
  raceFormat: 'solo',
  eventType: 'hybrid_singles',
  startingPointMode: 'baseline_sessions',
  useBaselineForLevel: true,
  targetNotSure: false,
  trainingDaysPerWeek: 4,
  noReminder: true,
  preferredTrainingDays: [],
  sessionDurationPreference: '60',
  stationFocus: [],
  baselineChoice: 'week1_sessions',
  setupStep: 1,
};
