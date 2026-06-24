import { useMemo } from 'react';
import { useRouter } from 'expo-router';
import { useSubscriptionStore } from '@/store/subscriptionStore';
import { createDefaultCrewSubscription } from '@/lib/subscription/storage';
import { useTeam, useCrewMembers, useIsCrewAdmin, useCurrentUser } from '@/hooks/useTeamData';
import { soloSubscriptionKey } from '@/lib/solo/helpers';
import { useIsSoloTraining } from '@/hooks/useTrainingMode';
import type { BillingOption, ProFeature, SubscriptionPlan } from '@/types';
import {
  canInviteMoreMembers,
  getMemberLimit,
  hasFeature,
  isProPlan,
} from '@/lib/subscription/features';

export function useSubscription() {
  const router = useRouter();
  const team = useTeam();
  const user = useCurrentUser();
  const members = useCrewMembers();
  const isAdmin = useIsCrewAdmin();
  const isSolo = useIsSoloTraining();
  const crewId = team?.id ?? (isSolo && user ? soloSubscriptionKey(user.id) : null);

  const storedSubscription = useSubscriptionStore((s) =>
    crewId ? (s.crewSubscriptions[crewId] ?? null) : null
  );
  const subscription = useMemo(() => {
    if (!crewId) return null;
    return storedSubscription ?? createDefaultCrewSubscription(crewId);
  }, [storedSubscription, crewId]);
  const isLoading = useSubscriptionStore((s) => s.isLoading);
  const upgradeCrew = useSubscriptionStore((s) => s.upgradeCrew);
  const downgradeCrew = useSubscriptionStore((s) => s.downgradeCrew);
  const setDemoPlan = useSubscriptionStore((s) => s.setDemoPlan);
  const lastChangeMessage = useSubscriptionStore((s) => s.lastChangeMessage);
  const clearChangeMessage = useSubscriptionStore((s) => s.clearChangeMessage);
  const resetDemoSubscription = useSubscriptionStore((s) => s.resetDemoSubscription);

  const plan: SubscriptionPlan = subscription?.plan ?? 'free';
  const billingOption = subscription?.billingOption;
  const isPro = isProPlan(plan);
  const memberLimit = getMemberLimit(plan);
  const memberCount = members.length;
  const canInvite = canInviteMoreMembers(plan, memberCount);
  const isDemoMode = subscription?.isDemoMode ?? false;

  const hasProFeature = useMemo(
    () => (feature: ProFeature) => hasFeature(plan, feature),
    [plan]
  );

  const openPaywall = () => router.push('/paywall');

  const upgrade = async (billing: BillingOption) => {
    if (!crewId) return null;
    return upgradeCrew(crewId, billing);
  };

  const downgrade = async () => {
    if (!crewId) return null;
    return downgradeCrew(crewId);
  };

  const resetDemo = async () => {
    if (!crewId) return null;
    return resetDemoSubscription(crewId);
  };

  const switchDemoPlan = async (
    nextPlan: SubscriptionPlan,
    billing?: BillingOption
  ) => {
    if (!crewId) return null;
    return setDemoPlan(crewId, nextPlan, billing);
  };

  return {
    subscription,
    plan,
    billingOption,
    isPro,
    isLoading,
    isDemoMode,
    isAdmin,
    memberLimit: isSolo ? 1 : memberLimit,
    memberCount: isSolo ? 1 : memberCount,
    canInvite: isSolo ? false : canInvite,
    crewId,
    crewName: team?.name ?? (isSolo ? 'Solo Race Prep' : 'Your Crew'),
    hasFeature: hasProFeature,
    openPaywall,
    upgrade,
    downgrade,
    resetDemo,
    switchDemoPlan,
    lastChangeMessage,
    clearChangeMessage,
  };
}
