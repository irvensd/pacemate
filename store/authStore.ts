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
import { getSupabaseClient } from '@/lib/supabase/client';
import { requireSupabaseClient, SupabaseNotConfiguredError } from '@/lib/supabase/errors';
import {
  isOnboardingComplete,
  setOnboardingComplete,
  upsertProfile,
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

export const useAuthStore = create<AuthStore>((set, get) => ({
  isAuthenticated: false,
  userId: null,
  onboardingComplete: false,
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
      const supabase = getSupabaseClient();
      if (!supabase) {
        set({ isLoading: false, authError: new SupabaseNotConfiguredError().message });
        return;
      }

      const { data: sessionData, error } = await supabase.auth.getSession();
      if (error) throw error;

      const session = sessionData.session;
      const raceProgress = await loadRaceSetupProgress();
      const profileDraft = await loadOnboardingProfileDraft();

      if (!session?.user) {
        set({
          isAuthenticated: false,
          userId: null,
          onboardingComplete: false,
          accountEmail: null,
          onboardingProfile: profileDraft ?? {},
          isLoading: false,
        });
        return;
      }

      const userId = session.user.id;
      const email = session.user.email ?? null;
      let onboardingComplete = await refreshOnboardingStatus(userId);
      if (!onboardingComplete) {
        onboardingComplete = await getLocalOnboardingComplete();
      }

      const resumePatch =
        raceProgress && !onboardingComplete
          ? {
              onboardingSoloRace: {
                ...raceProgress.data,
                setupStep: raceProgress.step,
              },
              pendingRaceSetup: true,
              onboardingTrainingMode: 'solo' as TrainingMode,
            }
          : {};

      set({
        isAuthenticated: true,
        userId,
        onboardingComplete,
        accountEmail: email,
        onboardingProfile: profileDraft ?? {},
        isLoading: false,
        ...resumePatch,
      });

      supabase.auth.onAuthStateChange(async (_event, nextSession) => {
        if (!nextSession?.user) {
          set({
            isAuthenticated: false,
            userId: null,
            onboardingComplete: false,
            accountEmail: null,
          });
          return;
        }
        const complete = await refreshOnboardingStatus(nextSession.user.id);
        set({
          isAuthenticated: true,
          userId: nextSession.user.id,
          accountEmail: nextSession.user.email ?? null,
          onboardingComplete: complete,
        });
      });
    } catch (e) {
      set({
        isLoading: false,
        authError: e instanceof Error ? e.message : 'Could not restore session',
      });
    }
  },

  signIn: async (email, password) => {
    const supabase = requireSupabaseClient(getSupabaseClient());
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw new AuthError(error.message);
    const userId = data.user?.id;
    if (!userId) throw new AuthError('Sign in failed');

    const complete = await refreshOnboardingStatus(userId);
    set({
      isAuthenticated: true,
      userId,
      accountEmail: data.user?.email ?? email.trim(),
      onboardingComplete: complete,
      authError: null,
    });
  },

  signUp: async (email, password) => {
    const supabase = requireSupabaseClient(getSupabaseClient());
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });
    if (error) throw new AuthError(error.message);
    const userId = data.user?.id;
    if (!userId) throw new AuthError('Sign up failed');

    set({
      isAuthenticated: true,
      userId,
      accountEmail: data.user?.email ?? email.trim(),
      onboardingComplete: false,
      authError: null,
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
    const supabase = getSupabaseClient();
    if (supabase) await supabase.auth.signOut();
    clearAppQueryCache();
    await clearOnboardingStorage();
    set({
      isAuthenticated: false,
      userId: null,
      onboardingComplete: false,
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
      pendingRaceSetup: false,
      addingNewRaceCycle: false,
      accountEmail: null,
      pendingImportedPlan: null,
    });
  },

  persistAuthSession: async () => {
    const { onboardingProfile } = get();
    if (Object.keys(onboardingProfile).length > 0) {
      await saveOnboardingProfileDraft(onboardingProfile);
    }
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
    set({ pendingRaceSetup: true });
  },

  completeOnboarding: async () => {
    const userId = get().userId;
    if (!userId) return;
    const { onboardingProfile, onboardingTrainingMode } = get();

    if (onboardingTrainingMode === 'crew') {
      await persistProfileFromOnboarding(userId, onboardingProfile);
      await setOnboardingComplete(userId, true);
      await setLocalOnboardingComplete(true);
      await clearOnboardingProgress();
      await clearOnboardingProfileDraft();
      clearAppQueryCache();
      set({ onboardingComplete: true, pendingRaceSetup: false });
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
    await setLocalOnboardingComplete(true);
    await clearOnboardingProgress();
    await clearOnboardingProfileDraft();
    clearAppQueryCache();
    set({ onboardingComplete: true, pendingRaceSetup: false, addingNewRaceCycle: false });
  },

  completeManualOnboarding: async () => {
    const userId = get().userId;
    if (!userId) return;
    const { onboardingProfile, onboardingSoloRace, onboardingCommitment } = get();

    await persistProfileFromOnboarding(userId, onboardingProfile);
    await createSoloCycleWithCommitment(userId, onboardingSoloRace, onboardingCommitment);

    await setOnboardingComplete(userId, true);
    await setLocalOnboardingComplete(true);
    await clearOnboardingProgress();
    await clearOnboardingProfileDraft();
    clearAppQueryCache();
    set({ onboardingComplete: true, pendingRaceSetup: false, addingNewRaceCycle: false });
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
    await setLocalOnboardingComplete(true);
    await clearOnboardingProgress();
    await clearOnboardingProfileDraft();
    clearAppQueryCache();
    set({ onboardingComplete: true, pendingRaceSetup: false, addingNewRaceCycle: false });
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
    await archiveCycle(cycleId);
    clearAppQueryCache();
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
