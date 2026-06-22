import { create } from 'zustand';
import type { SubscriptionPlan } from '@/types';
import { getSubscriptionPlan, setSubscriptionPlan } from '@/lib/demo/storage';

interface SubscriptionStore {
  plan: SubscriptionPlan;
  isLoading: boolean;
  initialize: () => Promise<void>;
  setPlan: (plan: SubscriptionPlan) => Promise<void>;
  isPro: () => boolean;
}

export const useSubscriptionStore = create<SubscriptionStore>((set, get) => ({
  plan: 'free',
  isLoading: true,

  initialize: async () => {
    const plan = (await getSubscriptionPlan()) as SubscriptionPlan;
    set({ plan, isLoading: false });
  },

  setPlan: async (plan) => {
    await setSubscriptionPlan(plan);
    set({ plan });
  },

  isPro: () => get().plan === 'pro' || get().plan === 'race_pass',
}));
