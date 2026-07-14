import AsyncStorage from '@react-native-async-storage/async-storage';
import type { EventCategory } from '@/types';
import { STORAGE_BASE, scopedKey } from '@/lib/storage/userScopedKeys';

export type AccountOnboardingStatus =
  | 'not_started'
  | 'account_created'
  | 'profile_completed'
  | 'goal_selected'
  | 'completed';

export type TrainingSetupStatus = 'not_started' | 'in_progress' | 'completed';

export interface AccountOnboardingState {
  accountOnboardingStatus: AccountOnboardingStatus;
  trainingSetupStatus: TrainingSetupStatus;
  trainingCategory: EventCategory | null;
  accountOnboardingStep: number;
  trainingSetupStep: number;
}

export const DEFAULT_ACCOUNT_ONBOARDING_STATE: AccountOnboardingState = {
  accountOnboardingStatus: 'not_started',
  trainingSetupStatus: 'not_started',
  trainingCategory: null,
  accountOnboardingStep: 1,
  trainingSetupStep: 1,
};

export async function loadAccountOnboardingState(
  userId: string
): Promise<AccountOnboardingState> {
  try {
    const raw = await AsyncStorage.getItem(scopedKey(STORAGE_BASE.accountTraining, userId));
    if (!raw) return { ...DEFAULT_ACCOUNT_ONBOARDING_STATE };
    const parsed = JSON.parse(raw) as Partial<AccountOnboardingState>;
    return {
      ...DEFAULT_ACCOUNT_ONBOARDING_STATE,
      ...parsed,
    };
  } catch {
    return { ...DEFAULT_ACCOUNT_ONBOARDING_STATE };
  }
}

export async function saveAccountOnboardingState(
  userId: string,
  patch: Partial<AccountOnboardingState>
): Promise<AccountOnboardingState> {
  const current = await loadAccountOnboardingState(userId);
  const next = { ...current, ...patch };
  await AsyncStorage.setItem(scopedKey(STORAGE_BASE.accountTraining, userId), JSON.stringify(next));
  return next;
}

export async function clearAccountOnboardingState(userId: string): Promise<void> {
  await AsyncStorage.removeItem(scopedKey(STORAGE_BASE.accountTraining, userId));
}

/** Existing fully-onboarded users: both account + training complete. */
export function stateFromLegacyOnboardingComplete(): AccountOnboardingState {
  return {
    accountOnboardingStatus: 'completed',
    trainingSetupStatus: 'completed',
    trainingCategory: null,
    accountOnboardingStep: 4,
    trainingSetupStep: 6,
  };
}

/**
 * Prefer server statuses when present. Local is fallback only when remote
 * columns are missing (migration not applied) — never prefer "more advanced" local.
 */
export function resolveAccountOnboardingState(
  local: AccountOnboardingState,
  remote: Partial<AccountOnboardingState> | null | undefined
): AccountOnboardingState {
  if (!remote?.accountOnboardingStatus) return local;
  return {
    accountOnboardingStatus: remote.accountOnboardingStatus,
    trainingSetupStatus: remote.trainingSetupStatus ?? 'not_started',
    trainingCategory:
      remote.trainingCategory !== undefined ? remote.trainingCategory : local.trainingCategory,
    accountOnboardingStep: remote.accountOnboardingStep ?? local.accountOnboardingStep,
    trainingSetupStep: remote.trainingSetupStep ?? local.trainingSetupStep,
  };
}

/** @deprecated Use resolveAccountOnboardingState */
export const mergeAccountOnboardingState = resolveAccountOnboardingState;

export function resumeAccountRoute(
  status: AccountOnboardingStatus
):
  | '/(onboarding)/profile'
  | '/(onboarding)/training-goal'
  | '/(onboarding)/entry-confirmation'
  | '/(tabs)/home' {
  switch (status) {
    case 'not_started':
    case 'account_created':
      return '/(onboarding)/profile';
    case 'profile_completed':
      return '/(onboarding)/training-goal';
    case 'goal_selected':
      return '/(onboarding)/entry-confirmation';
    case 'completed':
      return '/(tabs)/home';
  }
}
