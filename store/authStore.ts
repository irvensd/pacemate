import { create } from 'zustand';
import type { OnboardingCommitmentData, OnboardingProfileData, OnboardingRaceData } from '@/types';
import {
  getAuthState,
  setAuthState,
  setOnboardingComplete,
  loadDemoState,
  saveDemoState,
  clearAllData,
} from '@/lib/demo/storage';
import type { DemoState } from '@/lib/demo/seed';
import { DEMO_USER_ID, getInitialDemoState } from '@/lib/demo/seed';

interface AuthStore {
  isAuthenticated: boolean;
  userId: string | null;
  onboardingComplete: boolean;
  isLoading: boolean;
  isDemoMode: boolean;
  demoState: DemoState | null;
  onboardingProfile: Partial<OnboardingProfileData>;
  onboardingRace: Partial<OnboardingRaceData>;
  onboardingCommitment: Partial<OnboardingCommitmentData>;
  initialize: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  completeOnboarding: () => Promise<void>;
  setOnboardingProfile: (data: Partial<OnboardingProfileData>) => void;
  setOnboardingRace: (data: Partial<OnboardingRaceData>) => void;
  setOnboardingCommitment: (data: Partial<OnboardingCommitmentData>) => void;
  updateDemoState: (updater: (state: DemoState) => DemoState) => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  isAuthenticated: false,
  userId: null,
  onboardingComplete: false,
  isLoading: true,
  isDemoMode: true,
  demoState: null,
  onboardingProfile: {},
  onboardingRace: {},
  onboardingCommitment: {},

  initialize: async () => {
    set({ isLoading: true });
    const auth = await getAuthState();
    const demoState = await loadDemoState();
    set({
      isAuthenticated: auth.isAuthenticated,
      userId: auth.userId,
      onboardingComplete: auth.onboardingComplete,
      demoState,
      isDemoMode: true,
      isLoading: false,
    });
  },

  signIn: async (_email, _password) => {
    await setAuthState(true, DEMO_USER_ID);
    const demoState = await loadDemoState();
    set({ isAuthenticated: true, userId: DEMO_USER_ID, demoState });
  },

  signUp: async (_email, _password) => {
    await setAuthState(true, DEMO_USER_ID);
    set({ isAuthenticated: true, userId: DEMO_USER_ID, onboardingComplete: false });
  },

  signOut: async () => {
    await clearAllData();
    const demoState = getInitialDemoState();
    await saveDemoState(demoState);
    set({
      isAuthenticated: false,
      userId: null,
      onboardingComplete: false,
      demoState,
      onboardingProfile: {},
      onboardingRace: {},
      onboardingCommitment: {},
    });
  },

  completeOnboarding: async () => {
    await setOnboardingComplete(true);
    set({ onboardingComplete: true });
  },

  setOnboardingProfile: (data) =>
    set((s) => ({ onboardingProfile: { ...s.onboardingProfile, ...data } })),

  setOnboardingRace: (data) =>
    set((s) => ({ onboardingRace: { ...s.onboardingRace, ...data } })),

  setOnboardingCommitment: (data) =>
    set((s) => ({ onboardingCommitment: { ...s.onboardingCommitment, ...data } })),

  updateDemoState: async (updater) => {
    const current = get().demoState;
    if (!current) return;
    const next = updater(current);
    await saveDemoState(next);
    set({ demoState: next });
  },
}));
