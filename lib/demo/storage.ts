import AsyncStorage from '@react-native-async-storage/async-storage';
import { getInitialDemoState, type DemoState, DEMO_USER_ID } from './seed';

const STORAGE_KEYS = {
  demoState: '@pacemate/demo_state',
  auth: '@pacemate/auth',
  onboarding: '@pacemate/onboarding',
  subscription: '@pacemate/subscription',
  theme: '@pacemate/theme',
} as const;

export async function loadDemoState(): Promise<DemoState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.demoState);
    if (raw) return JSON.parse(raw) as DemoState;
  } catch {
    // fall through to seed
  }
  const initial = getInitialDemoState();
  await saveDemoState(initial);
  return initial;
}

export async function saveDemoState(state: DemoState): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.demoState, JSON.stringify(state));
}

export async function getAuthState(): Promise<{
  isAuthenticated: boolean;
  userId: string | null;
  onboardingComplete: boolean;
}> {
  try {
    const auth = await AsyncStorage.getItem(STORAGE_KEYS.auth);
    const onboarding = await AsyncStorage.getItem(STORAGE_KEYS.onboarding);
    if (auth) {
      const parsed = JSON.parse(auth);
      return {
        isAuthenticated: parsed.isAuthenticated ?? false,
        userId: parsed.userId ?? null,
        onboardingComplete: onboarding === 'true',
      };
    }
  } catch {
    // ignore
  }
  return { isAuthenticated: false, userId: null, onboardingComplete: false };
}

export async function setAuthState(
  isAuthenticated: boolean,
  userId: string | null = DEMO_USER_ID
): Promise<void> {
  await AsyncStorage.setItem(
    STORAGE_KEYS.auth,
    JSON.stringify({ isAuthenticated, userId })
  );
}

export async function setOnboardingComplete(complete: boolean): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.onboarding, complete ? 'true' : 'false');
}

export async function getSubscriptionPlan(): Promise<string> {
  return (await AsyncStorage.getItem(STORAGE_KEYS.subscription)) ?? 'free';
}

export async function setSubscriptionPlan(plan: string): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEYS.subscription, plan);
}

export async function clearAllData(): Promise<void> {
  await Promise.all(Object.values(STORAGE_KEYS).map((key) => AsyncStorage.removeItem(key)));
}

export { STORAGE_KEYS };
