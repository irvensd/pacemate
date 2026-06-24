import { useMemo } from 'react';
import { useCurrentUser } from '@/hooks/useTeamData';
import { useAppDataSnapshot } from '@/hooks/useAppDataSnapshot';
import {
  getAccountabilityHomeItems,
  getInviteTargets,
  getActiveInvitesForSession,
  type AccountabilityHomeItem,
  type InviteTarget,
} from '@/lib/accountability/homeItems';
import { getAcceptedConnections } from '@/lib/accountability/connections';
import type { AccountabilityConnection, WorkoutAccountabilityInvite } from '@/types';

export type { AccountabilityHomeItem, InviteTarget };

export function useAccountabilityConnections() {
  const { data } = useAppDataSnapshot();
  const user = useCurrentUser();

  return useMemo(() => {
    if (!data || !user) {
      return { accepted: [] as AccountabilityConnection[], pendingInbound: [] as AccountabilityConnection[], pendingOutbound: [] as AccountabilityConnection[] };
    }
    const all = data.accountabilityConnections;
    const accepted = getAcceptedConnections(data, user.id);
    const pendingInbound = all.filter(
      (c) => c.recipient_profile_id === user.id && c.status === 'pending'
    );
    const pendingOutbound = all.filter(
      (c) => c.requester_profile_id === user.id && c.status === 'pending'
    );
    return { accepted, pendingInbound, pendingOutbound };
  }, [data, user]);
}

export function useAcceptedBuddies() {
  const { accepted } = useAccountabilityConnections();
  const user = useCurrentUser();
  const { data } = useAppDataSnapshot();

  return useMemo(() => {
    if (!data || !user) return [];
    return accepted.map((conn) => {
      const buddyId =
        conn.requester_profile_id === user.id
          ? conn.recipient_profile_id
          : conn.requester_profile_id;
      return data.profiles.find((p) => p.id === buddyId);
    }).filter(Boolean);
  }, [accepted, data, user]);
}

export function usePendingConnectionRequests() {
  const { pendingInbound } = useAccountabilityConnections();
  return pendingInbound;
}

export function useWorkoutInvites(): WorkoutAccountabilityInvite[] {
  const { data } = useAppDataSnapshot();
  return data?.workoutAccountabilityInvites ?? [];
}

export function usePendingWorkoutInvites() {
  const user = useCurrentUser();
  const invites = useWorkoutInvites();
  return useMemo(
    () => invites.filter((i) => i.invitee_profile_id === user?.id && i.status === 'pending'),
    [invites, user?.id]
  );
}

export function useAccountabilityHomeItems(): AccountabilityHomeItem[] {
  const { data } = useAppDataSnapshot();
  const user = useCurrentUser();
  return useMemo(() => {
    if (!data || !user) return [];
    return getAccountabilityHomeItems(data, user.id);
  }, [data, user]);
}

export function useInviteTargets(): InviteTarget[] {
  const { data } = useAppDataSnapshot();
  const user = useCurrentUser();
  return useMemo(() => {
    if (!data || !user) return [];
    return getInviteTargets(data, user.id);
  }, [data, user]);
}

export function useSessionAccountabilityInvites(sessionId: string | undefined) {
  const { data } = useAppDataSnapshot();
  return useMemo(() => {
    if (!data || !sessionId) return [];
    return getActiveInvitesForSession(data, sessionId);
  }, [data, sessionId]);
}

export function useBuddySessions(_buddyId: string | null) {
  return [];
}

export function useSharedWorkoutStatus(_inviteId: string | null) {
  return null;
}

export function useAccountabilityNotificationPreference() {
  return 'all' as const;
}

export function useIsAccountabilityEnabled() {
  const user = useCurrentUser();
  return useMemo(() => Boolean(user), [user]);
}
