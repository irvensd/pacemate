import { create } from 'zustand';
import type { BillingOption, CrewSubscription, SubscriptionPlan } from '@/types';
import {
  loadCrewSubscriptions,
  migrateLegacySubscription,
  setCrewSubscriptionPlan,
  createDefaultCrewSubscription,
} from '@/lib/subscription/storage';

interface SubscriptionStore {
  crewSubscriptions: Record<string, CrewSubscription>;
  isLoading: boolean;
  lastChangeMessage: string | null;
  initialize: () => Promise<void>;
  getSubscription: (crewId: string | null | undefined) => CrewSubscription | null;
  upgradeCrew: (
    crewId: string,
    billingOption: BillingOption
  ) => Promise<CrewSubscription>;
  downgradeCrew: (crewId: string) => Promise<CrewSubscription>;
  setDemoPlan: (
    crewId: string,
    plan: SubscriptionPlan,
    billingOption?: BillingOption
  ) => Promise<CrewSubscription>;
  resetDemoSubscription: (crewId: string) => Promise<CrewSubscription>;
  clearChangeMessage: () => void;
  /** Clears in-memory subscriptions on sign-out / identity change. */
  resetIsolation: () => void;
  /** Replaces in-memory map after auth transition filtering. */
  replaceSubscriptions: (subs: Record<string, CrewSubscription>) => void;
  /** @deprecated use getSubscription + isProPlan */
  plan: SubscriptionPlan;
  /** @deprecated */
  isPro: () => boolean;
  /** @deprecated */
  setPlan: (plan: SubscriptionPlan) => Promise<void>;
}

export const useSubscriptionStore = create<SubscriptionStore>((set, get) => ({
  crewSubscriptions: {},
  isLoading: true,
  lastChangeMessage: null,
  plan: 'free',

  initialize: async () => {
    let subs = await loadCrewSubscriptions();
    subs = await migrateLegacySubscription(subs);
    set({ crewSubscriptions: subs, isLoading: false, plan: subs[Object.keys(subs)[0]]?.plan ?? 'free' });
  },

  getSubscription: (crewId) => {
    if (!crewId) return null;
    return get().crewSubscriptions[crewId] ?? createDefaultCrewSubscription(crewId);
  },

  upgradeCrew: async (crewId, billingOption) => {
    const updated = await setCrewSubscriptionPlan(crewId, 'pro', billingOption);
    set((s) => ({
      crewSubscriptions: { ...s.crewSubscriptions, [crewId]: updated },
      plan: 'pro',
      lastChangeMessage: 'Veyrivo Pro is now active for your Crew.',
    }));
    return updated;
  },

  downgradeCrew: async (crewId) => {
    const updated = await setCrewSubscriptionPlan(crewId, 'free');
    set((s) => ({
      crewSubscriptions: { ...s.crewSubscriptions, [crewId]: updated },
      plan: 'free',
      lastChangeMessage: 'Switched to Veyrivo Free. Pro data is saved but locked.',
    }));
    return updated;
  },

  resetDemoSubscription: async (crewId) => {
    const updated = createDefaultCrewSubscription(crewId);
    set((s) => ({
      crewSubscriptions: { ...s.crewSubscriptions, [crewId]: updated },
      plan: 'free',
      lastChangeMessage: 'Demo subscription reset to Free.',
    }));
    return updated;
  },

  setDemoPlan: async (crewId, plan, billingOption) => {
    const updated = await setCrewSubscriptionPlan(crewId, plan, billingOption);
    const label =
      plan === 'pro' && billingOption
        ? `Switched to ${billingOption === 'monthly' ? 'Monthly Pro' : billingOption === 'yearly' ? 'Yearly Pro' : '12-Week Race Pass'}.`
        : plan === 'free'
          ? 'Switched to Veyrivo Free. Pro data is saved but locked.'
          : 'Plan updated.';
    set((s) => ({
      crewSubscriptions: { ...s.crewSubscriptions, [crewId]: updated },
      plan,
      lastChangeMessage: label,
    }));
    return updated;
  },

  clearChangeMessage: () => set({ lastChangeMessage: null }),

  resetIsolation: () => set({ crewSubscriptions: {}, plan: 'free', lastChangeMessage: null }),

  replaceSubscriptions: (subs) =>
    set({
      crewSubscriptions: subs,
      plan: Object.values(subs)[0]?.plan ?? 'free',
      lastChangeMessage: null,
    }),

  isPro: () => {
    const subs = get().crewSubscriptions;
    const first = Object.values(subs)[0];
    return first?.plan === 'pro';
  },

  setPlan: async (plan) => {
    const crewId = Object.keys(get().crewSubscriptions)[0];
    if (!crewId) return;
    if (plan === 'pro') {
      await get().upgradeCrew(crewId, 'yearly');
    } else {
      await get().downgradeCrew(crewId);
    }
  },
}));
