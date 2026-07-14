import { clearAppQueryCache } from '@/lib/supabase/queryClient';
import { clearOnboardingStorage } from '@/lib/storage/onboardingStorage';
import { ensureLegacyGlobalKeysWiped } from '@/lib/storage/userScopedKeys';
import { filterSubscriptionsForUser, saveCrewSubscriptions } from '@/lib/subscription/storage';
import { DEFAULT_ACCOUNT_ONBOARDING_STATE } from '@/lib/onboarding/accountOnboardingState';

/** In-memory auth draft fields to clear on identity change. */
export const EMPTY_AUTH_DRAFTS = {
  onboardingComplete: false,
  ...DEFAULT_ACCOUNT_ONBOARDING_STATE,
  onboardingProfile: {},
  onboardingRace: {},
  onboardingCommitment: {},
  onboardingCrew: {},
  onboardingSoloRace: {},
  onboardingTrainingMode: null as null,
  onboardingPlanningMode: null as null,
  onboardingPlanBuilder: {},
  pendingInviteToken: null as null,
  pendingAccountabilityToken: null as null,
  pendingRaceSetup: false,
  addingNewRaceCycle: false,
  pendingImportedPlan: null as null,
};

/**
 * Clears React Query, legacy globals, previous user's scoped drafts,
 * and subscription entries that do not belong to the next user.
 */
export async function resetLocalStateForAuthTransition(options: {
  previousUserId?: string | null;
  nextUserId?: string | null;
}): Promise<void> {
  await ensureLegacyGlobalKeysWiped();
  clearAppQueryCache();

  if (options.previousUserId && options.previousUserId !== options.nextUserId) {
    await clearOnboardingStorage(options.previousUserId);
  }

  // Lazy-load to avoid store ↔ storage circular imports during Metro transform.
  const { useSubscriptionStore } = await import('@/store/subscriptionStore');

  if (!options.nextUserId) {
    await clearOnboardingStorage(options.previousUserId);
    useSubscriptionStore.getState().resetIsolation();
    return;
  }

  const filtered = await filterSubscriptionsForUser(options.nextUserId);
  await saveCrewSubscriptions(filtered);
  useSubscriptionStore.getState().replaceSubscriptions(filtered);
}
