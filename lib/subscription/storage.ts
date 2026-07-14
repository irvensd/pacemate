import AsyncStorage from '@react-native-async-storage/async-storage';
import type { BillingOption, CrewSubscription, SubscriptionPlan } from '@/types';
import { soloSubscriptionKey } from '@/lib/solo/helpers';

const CREW_SUBSCRIPTIONS_KEY = '@pacemate/crew_subscriptions';

export function createDefaultCrewSubscription(crewId: string): CrewSubscription {
  return {
    crewId,
    plan: 'free',
    isDemoMode: false,
    updatedAt: new Date().toISOString(),
  };
}

export async function loadCrewSubscriptions(): Promise<Record<string, CrewSubscription>> {
  try {
    const raw = await AsyncStorage.getItem(CREW_SUBSCRIPTIONS_KEY);
    if (raw) {
      return JSON.parse(raw) as Record<string, CrewSubscription>;
    }
  } catch {
    // fall through
  }
  return {};
}

export async function saveCrewSubscriptions(
  subscriptions: Record<string, CrewSubscription>
): Promise<void> {
  await AsyncStorage.setItem(CREW_SUBSCRIPTIONS_KEY, JSON.stringify(subscriptions));
}

/** Keep only solo-${userId}; drop other users' solo keys and crew entries on isolation reset. */
export async function filterSubscriptionsForUser(
  userId: string
): Promise<Record<string, CrewSubscription>> {
  const all = await loadCrewSubscriptions();
  const soloKey = soloSubscriptionKey(userId);
  const next: Record<string, CrewSubscription> = {};
  if (all[soloKey]) next[soloKey] = all[soloKey];
  return next;
}

export async function clearAllCrewSubscriptions(): Promise<void> {
  await AsyncStorage.removeItem(CREW_SUBSCRIPTIONS_KEY);
  await AsyncStorage.removeItem('@pacemate/subscription');
}

export async function migrateLegacySubscription(
  subs: Record<string, CrewSubscription>
): Promise<Record<string, CrewSubscription>> {
  try {
    const legacy = await AsyncStorage.getItem('@pacemate/subscription');
    const firstKey = Object.keys(subs)[0];
    if (legacy && legacy !== 'free' && firstKey && subs[firstKey]?.plan === 'free') {
      subs[firstKey] = {
        ...subs[firstKey],
        plan: 'pro',
        billingOption: legacy === 'race_pass' ? 'race_pass' : 'yearly',
        updatedAt: new Date().toISOString(),
      };
      await saveCrewSubscriptions(subs);
      await AsyncStorage.removeItem('@pacemate/subscription');
    }
  } catch {
    // ignore
  }
  return subs;
}

export async function setCrewSubscriptionPlan(
  crewId: string,
  plan: SubscriptionPlan,
  billingOption?: BillingOption
): Promise<CrewSubscription> {
  const subs = await loadCrewSubscriptions();
  const next: CrewSubscription = {
    crewId,
    plan,
    billingOption: plan === 'pro' ? billingOption : undefined,
    isDemoMode: false,
    updatedAt: new Date().toISOString(),
  };
  subs[crewId] = next;
  await saveCrewSubscriptions(subs);
  return next;
}

export async function getOrCreateSubscription(crewOrSoloKey: string): Promise<CrewSubscription> {
  const subs = await loadCrewSubscriptions();
  if (!subs[crewOrSoloKey]) {
    subs[crewOrSoloKey] = createDefaultCrewSubscription(crewOrSoloKey);
    await saveCrewSubscriptions(subs);
  }
  return subs[crewOrSoloKey];
}

export { soloSubscriptionKey, CREW_SUBSCRIPTIONS_KEY };
