import { create } from 'zustand';
import type {
  OnboardingCommitmentData,
  OnboardingCrewData,
  OnboardingProfileData,
  OnboardingRaceData,
  OnboardingSoloRaceData,
  PlanBuilderInput,
  PlanningMode,
  SharedGoalType,
  TrainingMode,
  EventCategory,
} from '@/types';
import type { ParsedPlan } from '@/lib/plan-import/types';
import {
  clearOnboardingProfileDraft,
  clearOnboardingStorage,
  getLocalOnboardingComplete,
  loadOnboardingProfileDraft,
  saveOnboardingProfileDraft,
  setLocalOnboardingComplete,
} from '@/lib/storage/onboardingStorage';
import { loadRaceSetupProgress } from '@/lib/onboarding/raceSetupProgress';
import { clearOnboardingProgress } from '@/lib/onboarding/onboardingProgress';
import {
  type AccountOnboardingStatus,
  type TrainingSetupStatus,
  DEFAULT_ACCOUNT_ONBOARDING_STATE,
  loadAccountOnboardingState,
  saveAccountOnboardingState,
  stateFromLegacyOnboardingComplete,
  resolveAccountOnboardingState,
} from '@/lib/onboarding/accountOnboardingState';
import { getSupabaseClient } from '@/lib/supabase/client';
import { requireSupabaseClient, SupabaseNotConfiguredError } from '@/lib/supabase/errors';
import {
  isOnboardingComplete,
  setOnboardingComplete,
  upsertProfile,
  syncOnboardingStatuses,
  fetchOnboardingStatuses,
} from '@/lib/supabase/repositories/profilesRepository';
import {
  createSoloCycleWithCommitment,
  cycleInputFromPlanBuilder,
  persistProfileFromOnboarding,
} from '@/lib/onboarding/persistSoloOnboarding';
import { persistGeneratedPlan } from '@/lib/supabase/repositories/plansRepository';
import { persistImportedPlan } from '@/lib/plan-import/persistImportedPlan';
import { generateTrainingPlan } from '@/lib/training-engine/planGenerator';
import { clearAppQueryCache } from '@/lib/supabase/queryClient';
import { archiveCycle, setActiveCycle } from '@/lib/supabase/repositories/cyclesRepository';
import { canAddAnotherRaceCycle } from '@/lib/subscription/features';
import { useSubscriptionStore } from '@/store/subscriptionStore';
import { soloSubscriptionKey } from '@/lib/solo/helpers';
import type { SubscriptionPlan } from '@/types';
import {
  EMPTY_AUTH_DRAFTS,
  resetLocalStateForAuthTransition,
} from '@/lib/storage/resetLocalUserState';
import { ensureLegacyGlobalKeysWiped } from '@/lib/storage/userScopedKeys';

export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthError';
  }
}

interface AuthStore {
  isAuthenticated: boolean;
  userId: string | null;
  onboardingComplete: boolean;
  accountOnboardingStatus: AccountOnboardingStatus;
  trainingSetupStatus: TrainingSetupStatus;
  trainingCategory: EventCategory | null;
  accountOnboardingStep: number;
  trainingSetupStep: number;
  isLoading: boolean;
  authError: string | null;
  onboardingProfile: Partial<OnboardingProfileData>;
  onboardingRace: Partial<OnboardingRaceData>;
  onboardingCommitment: Partial<OnboardingCommitmentData>;
  onboardingCrew: Partial<OnboardingCrewData>;
  onboardingSoloRace: Partial<OnboardingSoloRaceData>;
  onboardingTrainingMode: TrainingMode | null;
  onboardingPlanningMode: PlanningMode | null;
  onboardingPlanBuilder: Partial<PlanBuilderInput>;
  pendingInviteToken: string | null;
  pendingAccountabilityToken: string | null;
  pendingRaceSetup: boolean;
  addingNewRaceCycle: boolean;
  accountEmail: string | null;
  pendingImportedPlan: ParsedPlan | null;

  initialize: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  completeOnboarding: () => Promise<void>;
  completeGeneratedOnboarding: (input: PlanBuilderInput) => Promise<void>;
  completeManualOnboarding: () => Promise<void>;
  completeImportedOnboarding: (plan: ParsedPlan) => Promise<void>;
  completeAccountOnboarding: () => Promise<void>;
  startTrainingSetup: () => Promise<void>;
  markTrainingSetupInProgress: (step?: number) => Promise<void>;
  setTrainingCategory: (category: EventCategory) => Promise<void>;
  patchAccountOnboarding: (patch: {
    accountOnboardingStatus?: AccountOnboardingStatus;
    trainingSetupStatus?: TrainingSetupStatus;
    trainingCategory?: EventCategory | null;
    accountOnboardingStep?: number;
    trainingSetupStep?: number;
  }) => Promise<void>;
  setPendingImportedPlan: (plan: ParsedPlan | null) => void;
  setOnboardingProfile: (data: Partial<OnboardingProfileData>) => void;
  setOnboardingRace: (data: Partial<OnboardingRaceData>) => void;
  setOnboardingCommitment: (data: Partial<OnboardingCommitmentData>) => void;
  setOnboardingCrew: (data: Partial<OnboardingCrewData>) => void;
  setOnboardingSoloRace: (data: Partial<OnboardingSoloRaceData>) => void;
  persistAuthSession: () => Promise<void>;
  saveRaceSetupAndExit: () => Promise<void>;
  clearPendingRaceSetup: () => void;
  setOnboardingTrainingMode: (mode: TrainingMode) => void;
  setOnboardingPlanningMode: (mode: PlanningMode) => void;
  setOnboardingPlanBuilder: (data: Partial<PlanBuilderInput>) => void;
  setPendingInviteToken: (token: string | null) => void;
  setPendingAccountabilityToken: (token: string | null) => void;
  startNewRaceCycle: () => Promise<boolean>;
  switchActiveRaceCycle: (cycleId: string) => Promise<void>;
  deleteRaceCycle: (cycleId: string) => Promise<void>;
  clearAddingNewRaceCycle: () => void;
  deleteAccount: () => Promise<void>;
  // Phase 2 stubs — no fake data
  createCrew: (params: {
    name: string;
    raceName?: string;
    raceDate?: string;
    city?: string;
    goalType?: SharedGoalType;
  }) => Promise<void>;
  joinCrewByCode: (code: string) => Promise<{ success: boolean; error?: string; crewName?: string }>;
  joinCrewByToken: (token: string) => Promise<{ success: boolean; error?: string; crewName?: string }>;
  setRacePartners: (athleteOneId: string, athleteTwoId: string) => Promise<void>;
  createCrewFromSolo: (params: { name: string; shareRacePrep: boolean }) => Promise<void>;
  inviteRacePartnerFromSolo: (crewName?: string) => Promise<{ inviteCode: string }>;
  sendAccountabilityConnectionRequest: (profileId: string) => Promise<void>;
  respondToConnectionRequest: (
    connectionId: string,
    response: 'accepted' | 'declined' | 'blocked'
  ) => Promise<void>;
  createWorkoutAccountabilityInvite: (payload: {
    plannedSessionId: string;
    inviteeProfileId: string;
    inviteType: 'train_together' | 'keep_accountable';
    recurrenceType: 'one_time' | 'weekly' | 'custom';
    message?: string | null;
    scheduledAt?: string;
  }) => Promise<{ inviteToken: string | null }>;
  respondToWorkoutInvite: (
    inviteId: string,
    response: 'accepted' | 'declined' | 'canceled',
    options?: { suggestedScheduledAt?: string }
  ) => Promise<void>;
  acceptAccountabilityInviteByToken: (
    token: string
  ) => Promise<{ success: boolean; error?: string }>;
  sendAccountabilityInteraction: (
    inviteId: string,
    type: 'encouragement' | 'nudge' | 'completion_check' | 'comment',
    content?: string | null
  ) => Promise<void>;
  removeAccountabilityConnection: (connectionId: string) => Promise<void>;
  setAccountabilityNotificationPreference: (
    preference: 'all' | 'important_only' | 'none'
  ) => Promise<void>;
  cacheYearInMotionRecap: (recap: import('@/types').AnnualRecap) => Promise<void>;
  shareYearInMotionWithCrew: (params: {
    recapId: string;
    cardType?: import('@/types').AnnualRecapCardType | 'full_recap';
  }) => Promise<void>;
  logYearInMotionShare: (params: {
    recapId: string;
    cardType: import('@/types').AnnualRecapCardType | 'full_recap';
    shareType: 'native_share' | 'exported_image' | 'crew_share';
    privacy?: import('@/types').SharePrivacySettings;
  }) => Promise<void>;
}

function getUserSubscriptionPlan(userId: string | null): SubscriptionPlan {
  if (!userId) return 'free';
  const sub = useSubscriptionStore.getState().getSubscription(soloSubscriptionKey(userId));
  return sub?.plan ?? 'free';
}

async function refreshOnboardingStatus(userId: string): Promise<boolean> {
  try {
    return await isOnboardingComplete(userId);
  } catch {
    return false;
  }
}

async function hydrateUserLocalState(userId: string): Promise<{
  onboardingComplete: boolean;
  accountState: Awaited<ReturnType<typeof loadAccountOnboardingState>>;
  profileDraft: Awaited<ReturnType<typeof loadOnboardingProfileDraft>>;
  resumePatch: Record<string, unknown>;
}> {
  const raceProgress = await loadRaceSetupProgress(userId);
  const profileDraft = await loadOnboardingProfileDraft(userId);
  let accountState = await loadAccountOnboardingState(userId);

  let onboardingComplete = await refreshOnboardingStatus(userId);
  if (!onboardingComplete) {
    onboardingComplete = await getLocalOnboardingComplete(userId);
  }

  const remote = await fetchOnboardingStatuses(userId);
  if (onboardingComplete || remote.onboardingComplete) {
    accountState = stateFromLegacyOnboardingComplete();
    await saveAccountOnboardingState(userId, accountState);
    onboardingComplete = true;
  } else if (remote.accountOnboardingStatus) {
    accountState = resolveAccountOnboardingState(accountState, {
      accountOnboardingStatus: remote.accountOnboardingStatus,
      trainingSetupStatus: remote.trainingSetupStatus ?? undefined,
      trainingCategory: remote.trainingCategory,
    });
    await saveAccountOnboardingState(userId, accountState);
  }

  const trainingIncomplete = accountState.trainingSetupStatus !== 'completed';
  const resumePatch =
    raceProgress && trainingIncomplete
      ? {
          onboardingSoloRace: {
            ...raceProgress.data,
            setupStep: raceProgress.step,
          },
          pendingRaceSetup: true,
          onboardingTrainingMode: 'solo' as TrainingMode,
          trainingSetupStatus: 'in_progress' as TrainingSetupStatus,
          trainingSetupStep: raceProgress.step,
        }
      : {
          onboardingSoloRace: {},
          pendingRaceSetup: false,
        };

  return { onboardingComplete, accountState, profileDraft, resumePatch };
}

let authListenerBound = false;

export const useAuthStore = create<AuthStore>((set, get) => ({
  isAuthenticated: false,
  userId: null,
  onboardingComplete: false,
  accountOnboardingStatus: DEFAULT_ACCOUNT_ONBOARDING_STATE.accountOnboardingStatus,
  trainingSetupStatus: DEFAULT_ACCOUNT_ONBOARDING_STATE.trainingSetupStatus,
  trainingCategory: null,
  accountOnboardingStep: 1,
  trainingSetupStep: 1,
  isLoading: true,
  authError: null,
  onboardingProfile: {},
  onboardingRace: {},
  onboardingCommitment: {},
  onboardingCrew: {},
  onboardingSoloRace: {},
  onboardingTrainingMode: null,
  onboardingPlanningMode: null,
  onboardingPlanBuilder: {},
  pendingInviteToken: null,
  pendingAccountabilityToken: null,
  pendingImportedPlan: null,
  pendingRaceSetup: false,
  addingNewRaceCycle: false,
  accountEmail: null,

  initialize: async () => {
    set({ isLoading: true, authError: null });
    try {
      await ensureLegacyGlobalKeysWiped();
      const supabase = getSupabaseClient();
      if (!supabase) {
        set({ isLoading: false, authError: new SupabaseNotConfiguredError().message });
        return;
      }

      const { data: sessionData, error } = await supabase.auth.getSession();
      if (error) throw error;

      const session = sessionData.session;

      if (!session?.user) {
        await resetLocalStateForAuthTransition({ nextUserId: null });
        set({
          isAuthenticated: false,
          userId: null,
          accountEmail: null,
          ...EMPTY_AUTH_DRAFTS,
          isLoading: false,
        });
      } else {
        const userId = session.user.id;
        await resetLocalStateForAuthTransition({ nextUserId: userId });
        const hydrated = await hydrateUserLocalState(userId);
        set({
          isAuthenticated: true,
          userId,
          accountEmail: session.user.email ?? null,
          onboardingComplete: hydrated.onboardingComplete,
          onboardingProfile: hydrated.profileDraft ?? {},
          ...hydrated.accountState,
          isLoading: false,
          ...hydrated.resumePatch,
        });
      }

      if (!authListenerBound) {
        authListenerBound = true;
        supabase.auth.onAuthStateChange(async (_event, nextSession) => {
          const previousUserId = get().userId;
          const nextUserId = nextSession?.user?.id ?? null;

          if (!nextUserId) {
            await resetLocalStateForAuthTransition({
              previousUserId,
              nextUserId: null,
            });
            set({
              isAuthenticated: false,
              userId: null,
              accountEmail: null,
              ...EMPTY_AUTH_DRAFTS,
            });
            return;
          }

          if (previousUserId === nextUserId) {
            return;
          }

          await resetLocalStateForAuthTransition({
            previousUserId,
            nextUserId,
          });
          const hydrated = await hydrateUserLocalState(nextUserId);
          set({
            isAuthenticated: true,
            userId: nextUserId,
            accountEmail: nextSession?.user?.email ?? null,
            ...EMPTY_AUTH_DRAFTS,
            onboardingComplete: hydrated.onboardingComplete,
            onboardingProfile: hydrated.profileDraft ?? {},
            ...hydrated.accountState,
            ...hydrated.resumePatch,
            authError: null,
          });
        });
      }
    } catch (e) {
      set({
        isLoading: false,
        authError: e instanceof Error ? e.message : 'Could not restore session',
      });
    }
  },

  signIn: async (email, password) => {
    const previousUserId = get().userId;
    const supabase = requireSupabaseClient(getSupabaseClient());
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw new AuthError(error.message);
    const userId = data.user?.id;
    if (!userId) throw new AuthError('Sign in failed');

    await resetLocalStateForAuthTransition({ previousUserId, nextUserId: userId });
    const hydrated = await hydrateUserLocalState(userId);

    set({
      isAuthenticated: true,
      userId,
      accountEmail: data.user?.email ?? email.trim(),
      ...EMPTY_AUTH_DRAFTS,
      onboardingComplete: hydrated.onboardingComplete,
      onboardingProfile: hydrated.profileDraft ?? {},
      ...hydrated.accountState,
      ...hydrated.resumePatch,
      authError: null,
    });
  },

  signUp: async (email, password) => {
    const previousUserId = get().userId;
    const supabase = requireSupabaseClient(getSupabaseClient());
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });
    if (error) throw new AuthError(error.message);
    const userId = data.user?.id;
    if (!userId) throw new AuthError('Sign up failed');

    await resetLocalStateForAuthTransition({ previousUserId, nextUserId: userId });
    // New account: never inherit another user's drafts.
    await clearOnboardingStorage(userId);

    const accountState = await saveAccountOnboardingState(userId, {
      accountOnboardingStatus: 'account_created',
      trainingSetupStatus: 'not_started',
      trainingCategory: null,
      accountOnboardingStep: 2,
      trainingSetupStep: 1,
    });

    set({
      isAuthenticated: true,
      userId,
      accountEmail: data.user?.email ?? email.trim(),
      ...EMPTY_AUTH_DRAFTS,
      ...accountState,
      authError: null,
    });

    void syncOnboardingStatuses(userId, {
      accountOnboardingStatus: 'account_created',
      trainingSetupStatus: 'not_started',
      onboardingComplete: false,
    });
  },

  resetPassword: async (email) => {
    const supabase = requireSupabaseClient(getSupabaseClient());
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: 'veyrivo://reset-password',
    });
    if (error) throw new AuthError(error.message);
  },

  signOut: async () => {
    const previousUserId = get().userId;
    const supabase = getSupabaseClient();
    if (supabase) await supabase.auth.signOut();
    await resetLocalStateForAuthTransition({ previousUserId, nextUserId: null });
    set({
      isAuthenticated: false,
      userId: null,
      accountEmail: null,
      ...EMPTY_AUTH_DRAFTS,
    });
  },

  persistAuthSession: async () => {
    const { onboardingProfile, userId } = get();
    if (userId && Object.keys(onboardingProfile).length > 0) {
      await saveOnboardingProfileDraft(userId, onboardingProfile);
    }
  },

  patchAccountOnboarding: async (patch) => {
    const userId = get().userId;
    if (!userId) return;
    const next = await saveAccountOnboardingState(userId, patch);
    set({ ...next });
    void syncOnboardingStatuses(userId, {
      accountOnboardingStatus: next.accountOnboardingStatus,
      trainingSetupStatus: next.trainingSetupStatus,
      trainingCategory: next.trainingCategory,
    });
  },

  setTrainingCategory: async (category) => {
    const userId = get().userId;
    if (!userId) return;
    await get().patchAccountOnboarding({
      trainingCategory: category,
      accountOnboardingStatus: 'goal_selected',
      accountOnboardingStep: 4,
    });
    set((s) => ({
      onboardingSoloRace: { ...s.onboardingSoloRace, eventCategory: category },
    }));
  },

  completeAccountOnboarding: async () => {
    const userId = get().userId;
    if (!userId) return;
    const next = await saveAccountOnboardingState(userId, {
      accountOnboardingStatus: 'completed',
      accountOnboardingStep: 4,
      trainingSetupStatus: 'not_started',
    });
    set({ ...next, pendingRaceSetup: false });
    const { onboardingProfile } = get();
    if (onboardingProfile.firstName && onboardingProfile.username) {
      try {
        await persistProfileFromOnboarding(userId, onboardingProfile);
      } catch {
        // Profile may already exist; continue.
      }
    }
    void syncOnboardingStatuses(userId, {
      accountOnboardingStatus: 'completed',
      trainingSetupStatus: 'not_started',
      trainingCategory: next.trainingCategory,
      onboardingComplete: false,
    });
  },

  startTrainingSetup: async () => {
    const { trainingCategory, onboardingProfile, userId } = get();
    if (!userId) return;
    const next = await saveAccountOnboardingState(userId, {
      accountOnboardingStatus: 'completed',
      accountOnboardingStep: 4,
      trainingSetupStatus: 'in_progress',
      trainingSetupStep: 1,
      trainingCategory,
    });
    set({
      ...next,
      pendingRaceSetup: true,
      onboardingSoloRace: {
        ...get().onboardingSoloRace,
        ...(trainingCategory ? { eventCategory: trainingCategory } : {}),
      },
    });
    if (onboardingProfile.firstName && onboardingProfile.username) {
      try {
        await persistProfileFromOnboarding(userId, onboardingProfile);
      } catch {
        // Profile may already exist; continue.
      }
    }
    void syncOnboardingStatuses(userId, {
      accountOnboardingStatus: 'completed',
      trainingSetupStatus: 'in_progress',
      trainingCategory,
      onboardingComplete: false,
    });
  },

  markTrainingSetupInProgress: async (step = 1) => {
    const userId = get().userId;
    if (!userId) return;
    const next = await saveAccountOnboardingState(userId, {
      trainingSetupStatus: 'in_progress',
      trainingSetupStep: step,
      accountOnboardingStatus: 'completed',
    });
    set({ ...next, pendingRaceSetup: true });
    void syncOnboardingStatuses(userId, {
      accountOnboardingStatus: 'completed',
      trainingSetupStatus: 'in_progress',
    });
  },

  setOnboardingProfile: (data) =>
    set((s) => ({ onboardingProfile: { ...s.onboardingProfile, ...data } })),
  setOnboardingRace: (data) => set((s) => ({ onboardingRace: { ...s.onboardingRace, ...data } })),
  setOnboardingCommitment: (data) =>
    set((s) => ({ onboardingCommitment: { ...s.onboardingCommitment, ...data } })),
  setOnboardingCrew: (data) => set((s) => ({ onboardingCrew: { ...s.onboardingCrew, ...data } })),
  setOnboardingSoloRace: (data) =>
    set((s) => ({ onboardingSoloRace: { ...s.onboardingSoloRace, ...data } })),
  setOnboardingTrainingMode: (mode) => set({ onboardingTrainingMode: mode }),
  setOnboardingPlanningMode: (mode) => set({ onboardingPlanningMode: mode }),
  setOnboardingPlanBuilder: (data) =>
    set((s) => ({ onboardingPlanBuilder: { ...s.onboardingPlanBuilder, ...data } })),
  setPendingInviteToken: (token) => set({ pendingInviteToken: token }),
  setPendingAccountabilityToken: (token) => set({ pendingAccountabilityToken: token }),
  setPendingImportedPlan: (plan) => set({ pendingImportedPlan: plan }),
  clearPendingRaceSetup: () => set({ pendingRaceSetup: false }),
  clearAddingNewRaceCycle: () => set({ addingNewRaceCycle: false }),

  saveRaceSetupAndExit: async () => {
    const step =
      get().onboardingSoloRace.setupStep ?? get().trainingSetupStep ?? 1;
    await get().markTrainingSetupInProgress(step);
  },

  completeOnboarding: async () => {
    const userId = get().userId;
    if (!userId) return;
    const { onboardingProfile, onboardingTrainingMode } = get();

    if (onboardingTrainingMode === 'crew') {
      await persistProfileFromOnboarding(userId, onboardingProfile);
      await setOnboardingComplete(userId, true);
      await setLocalOnboardingComplete(userId, true);
      await clearOnboardingProgress(userId);
      await clearOnboardingProfileDraft(userId);
      const done = stateFromLegacyOnboardingComplete();
      await saveAccountOnboardingState(userId, done);
      clearAppQueryCache();
      set({ onboardingComplete: true, pendingRaceSetup: false, ...done });
      void syncOnboardingStatuses(userId, {
        accountOnboardingStatus: 'completed',
        trainingSetupStatus: 'completed',
        onboardingComplete: true,
      });
      return;
    }

    await get().completeManualOnboarding();
  },

  completeGeneratedOnboarding: async (input) => {
    const userId = get().userId;
    if (!userId) return;
    const { onboardingProfile, onboardingCommitment, onboardingSoloRace } = get();

    await persistProfileFromOnboarding(userId, onboardingProfile);
    const cycleOverrides = cycleInputFromPlanBuilder(input, onboardingSoloRace);
    const cycle = await createSoloCycleWithCommitment(
      userId,
      onboardingSoloRace,
      {
        ...onboardingCommitment,
        weeklyMinimumSessions: input.trainingDaysPerWeek,
        plannedDays: input.preferredTrainingDays,
        preferredTrainingTime: input.preferredTrainingTime,
      },
      cycleOverrides
    );

    const output = generateTrainingPlan({
      ...input,
      profileId: userId,
      racePrepCycleId: cycle.id,
      planningMode: 'generated',
      isPro: getUserSubscriptionPlan(userId) === 'pro',
    });

    await persistGeneratedPlan(output, {
      profileId: userId,
      soloCycleId: cycle.id,
      preferredTime: input.preferredTrainingTime,
    });

    await setOnboardingComplete(userId, true);
    await setLocalOnboardingComplete(userId, true);
    await clearOnboardingProgress(userId);
    await clearOnboardingProfileDraft(userId);
    const done = stateFromLegacyOnboardingComplete();
    await saveAccountOnboardingState(userId, done);
    clearAppQueryCache();
    set({
      onboardingComplete: true,
      pendingRaceSetup: false,
      addingNewRaceCycle: false,
      ...done,
    });
    void syncOnboardingStatuses(userId, {
      accountOnboardingStatus: 'completed',
      trainingSetupStatus: 'completed',
      onboardingComplete: true,
    });
  },

  completeManualOnboarding: async () => {
    const userId = get().userId;
    if (!userId) return;
    const { onboardingProfile, onboardingSoloRace, onboardingCommitment } = get();

    await persistProfileFromOnboarding(userId, onboardingProfile);
    await createSoloCycleWithCommitment(userId, onboardingSoloRace, onboardingCommitment);

    await setOnboardingComplete(userId, true);
    await setLocalOnboardingComplete(userId, true);
    await clearOnboardingProgress(userId);
    await clearOnboardingProfileDraft(userId);
    const done = stateFromLegacyOnboardingComplete();
    await saveAccountOnboardingState(userId, done);
    clearAppQueryCache();
    set({
      onboardingComplete: true,
      pendingRaceSetup: false,
      addingNewRaceCycle: false,
      ...done,
    });
    void syncOnboardingStatuses(userId, {
      accountOnboardingStatus: 'completed',
      trainingSetupStatus: 'completed',
      onboardingComplete: true,
    });
  },

  completeImportedOnboarding: async (plan) => {
    const userId = get().userId;
    if (!userId) return;
    const { onboardingProfile, onboardingSoloRace, onboardingCommitment } = get();

    await persistProfileFromOnboarding(userId, onboardingProfile);
    const cycle = await createSoloCycleWithCommitment(userId, onboardingSoloRace, onboardingCommitment);
    await persistImportedPlan(plan, {
      profileId: userId,
      soloCycleId: cycle.id,
      preferredTime: onboardingCommitment.preferredTrainingTime ?? onboardingSoloRace.reminderTime,
    });

    await setOnboardingComplete(userId, true);
    await setLocalOnboardingComplete(userId, true);
    await clearOnboardingProgress(userId);
    await clearOnboardingProfileDraft(userId);
    const done = stateFromLegacyOnboardingComplete();
    await saveAccountOnboardingState(userId, done);
    clearAppQueryCache();
    set({
      onboardingComplete: true,
      pendingRaceSetup: false,
      addingNewRaceCycle: false,
      ...done,
    });
    void syncOnboardingStatuses(userId, {
      accountOnboardingStatus: 'completed',
      trainingSetupStatus: 'completed',
      onboardingComplete: true,
    });
  },

  startNewRaceCycle: async () => {
    const userId = get().userId;
    if (!userId) return false;
    const { fetchCycles } = await import('@/lib/supabase/repositories/cyclesRepository');
    const cycles = await fetchCycles(userId);
    if (!canAddAnotherRaceCycle(getUserSubscriptionPlan(userId), cycles.length)) return false;
    set({ addingNewRaceCycle: true });
    return true;
  },

  switchActiveRaceCycle: async (cycleId) => {
    const userId = get().userId;
    if (!userId) return;
    await setActiveCycle(userId, cycleId);
    clearAppQueryCache();
  },

  deleteRaceCycle: async (cycleId) => {
    const userId = get().userId;
    if (!userId) return;
    await archiveCycle(userId, cycleId);
    clearAppQueryCache();
  },

  deleteAccount: async () => {
    const userId = get().userId;
    if (!userId) throw new AuthError('Not signed in');
    const supabase = requireSupabaseClient(getSupabaseClient());

    const { error: rpcError } = await supabase.rpc('delete_own_account');
    if (rpcError) {
      // Fallback when RPC is unavailable: remove owned app rows, then profile.
      await supabase.from('solo_race_prep_cycles').delete().eq('profile_id', userId);
      const { error: profileError } = await supabase.from('profiles').delete().eq('id', userId);
      if (profileError) throw new AuthError(profileError.message);
    }

    await get().signOut();
  },

  createCrew: async () => {
    throw new Error('Crew creation is not available yet. Coming in a future update.');
  },
  joinCrewByCode: async () => ({ success: false, error: 'Crew join is not available yet.' }),
  joinCrewByToken: async () => ({ success: false, error: 'Crew join is not available yet.' }),
  setRacePartners: async () => {},
  createCrewFromSolo: async () => {
    throw new Error('Crew creation is not available yet.');
  },
  inviteRacePartnerFromSolo: async () => {
    throw new Error('Race partner invites are not available yet.');
  },
  sendAccountabilityConnectionRequest: async () => {},
  respondToConnectionRequest: async () => {},
  createWorkoutAccountabilityInvite: async () => ({ inviteToken: null }),
  respondToWorkoutInvite: async () => {},
  acceptAccountabilityInviteByToken: async () => ({
    success: false,
    error: 'Accountability is not available yet.',
  }),
  sendAccountabilityInteraction: async () => {},
  removeAccountabilityConnection: async () => {},
  setAccountabilityNotificationPreference: async () => {},
  cacheYearInMotionRecap: async (recap) => {
    const userId = get().userId;
    if (!userId) return;
    const supabase = requireSupabaseClient(getSupabaseClient());
    await supabase.from('annual_recaps').upsert({
      id: recap.id,
      profile_id: userId,
      recap_year: recap.recap_year,
      generated_at: recap.generated_at,
      total_completed_sessions: recap.total_completed_sessions,
      total_planned_sessions: recap.total_planned_sessions,
      completion_rate: recap.completion_rate,
      longest_streak_days: recap.longest_streak_days,
      total_training_minutes: recap.total_training_minutes,
      total_distance_meters: recap.total_distance_meters,
      workout_type_breakdown: recap.workout_type_breakdown,
      events_summary: recap.events_summary,
      progress_summary: recap.progress_summary,
      accountability_summary: recap.accountability_summary,
      biggest_win_type: recap.biggest_win_type,
      biggest_win_value: recap.biggest_win_value,
      next_year_recommendation: recap.next_year_recommendation,
      recap_version: recap.recap_version,
      strongest_month: recap.strongest_month,
      athlete_focus: recap.athlete_focus,
    });
  },
  shareYearInMotionWithCrew: async () => {},
  logYearInMotionShare: async (params) => {
    const userId = get().userId;
    if (!userId) return;
    const supabase = requireSupabaseClient(getSupabaseClient());
    await supabase.from('annual_recap_shares').insert({
      annual_recap_id: params.recapId,
      profile_id: userId,
      share_type: params.shareType,
      card_type: params.cardType,
      privacy_settings: params.privacy ?? {},
    });
  },
}));
