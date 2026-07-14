import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_ACCOUNT_ONBOARDING_STATE,
  resolveAccountOnboardingState,
} from '@/lib/onboarding/accountOnboardingState';
import { scopedKey, STORAGE_BASE } from '@/lib/storage/userScopedKeys';

test('namespaces storage keys by user id', () => {
  assert.equal(
    scopedKey(STORAGE_BASE.eventProgress, 'user-a'),
    '@pacemate/onboarding_event_progress:user-a'
  );
  assert.notEqual(
    scopedKey(STORAGE_BASE.eventProgress, 'user-a'),
    scopedKey(STORAGE_BASE.eventProgress, 'user-b')
  );
});

test('resolveAccountOnboardingState prefers remote over leftover local', () => {
  const local = {
    ...DEFAULT_ACCOUNT_ONBOARDING_STATE,
    accountOnboardingStatus: 'completed' as const,
    trainingSetupStatus: 'in_progress' as const,
    trainingCategory: 'hybrid_race' as const,
    accountOnboardingStep: 4,
    trainingSetupStep: 3,
  };
  const remote = {
    accountOnboardingStatus: 'account_created' as const,
    trainingSetupStatus: 'not_started' as const,
    trainingCategory: null,
  };
  const resolved = resolveAccountOnboardingState(local, remote);
  assert.equal(resolved.accountOnboardingStatus, 'account_created');
  assert.equal(resolved.trainingSetupStatus, 'not_started');
});

test('resolveAccountOnboardingState keeps local when remote missing', () => {
  const local = {
    ...DEFAULT_ACCOUNT_ONBOARDING_STATE,
    accountOnboardingStatus: 'goal_selected' as const,
    trainingCategory: 'running_race' as const,
  };
  assert.deepEqual(resolveAccountOnboardingState(local, null), local);
  assert.deepEqual(resolveAccountOnboardingState(local, {}), local);
});
