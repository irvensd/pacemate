import { useMemo } from 'react';
import { useAuthStore } from '@/store/authStore';
import { DEMO_PARTNER_ID, DEMO_USER_ID } from '@/lib/demo/seed';
import type { Profile, Team, WeeklyCommitment } from '@/types';

export function useCurrentUser(): Profile | null {
  const demoState = useAuthStore((s) => s.demoState);
  const userId = useAuthStore((s) => s.userId);
  return useMemo(() => {
    if (!demoState || !userId) return null;
    return demoState.profiles.find((p) => p.id === userId) ?? null;
  }, [demoState, userId]);
}

export function usePartner(): Profile | null {
  const demoState = useAuthStore((s) => s.demoState);
  const userId = useAuthStore((s) => s.userId);
  return useMemo(() => {
    if (!demoState || !userId) return null;
    const partnerId = userId === DEMO_USER_ID ? DEMO_PARTNER_ID : DEMO_USER_ID;
    return demoState.profiles.find((p) => p.id === partnerId) ?? null;
  }, [demoState, userId]);
}

export function useTeam(): Team | null {
  return useAuthStore((s) => s.demoState?.team ?? null);
}

export function useUserCommitment(): WeeklyCommitment | undefined {
  const demoState = useAuthStore((s) => s.demoState);
  const userId = useAuthStore((s) => s.userId);
  return useMemo(() => {
    if (!demoState || !userId) return undefined;
    return demoState.commitments.find((c) => c.profile_id === userId);
  }, [demoState, userId]);
}

export function usePartnerCommitment(): WeeklyCommitment | undefined {
  const demoState = useAuthStore((s) => s.demoState);
  const userId = useAuthStore((s) => s.userId);
  return useMemo(() => {
    if (!demoState || !userId) return undefined;
    const partnerId = userId === DEMO_USER_ID ? DEMO_PARTNER_ID : DEMO_USER_ID;
    return demoState.commitments.find((c) => c.profile_id === partnerId);
  }, [demoState, userId]);
}

export function usePartnerId(): string {
  const userId = useAuthStore((s) => s.userId);
  return userId === DEMO_USER_ID ? DEMO_PARTNER_ID : DEMO_USER_ID;
}
