import type { OnboardingSoloRaceData } from '@/types';
import {
  loadOnboardingProgress,
  saveOnboardingProgress,
  clearOnboardingProgress,
  type OnboardingEventProgress,
} from '@/lib/onboarding/onboardingProgress';

export type RaceSetupProgress = OnboardingEventProgress;

/** @deprecated Use saveOnboardingProgress(userId, progress) */
export async function saveRaceSetupProgress(
  userId: string,
  progress: RaceSetupProgress
): Promise<void> {
  await saveOnboardingProgress(userId, progress);
}

/** @deprecated Use loadOnboardingProgress(userId) */
export async function loadRaceSetupProgress(
  userId: string
): Promise<RaceSetupProgress | null> {
  return loadOnboardingProgress(userId);
}

/** @deprecated Use clearOnboardingProgress(userId) */
export async function clearRaceSetupProgress(userId: string): Promise<void> {
  await clearOnboardingProgress(userId);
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
