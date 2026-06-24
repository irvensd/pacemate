import type { AppDataSnapshot } from '@/types/appData';
import type { Profile, WorkoutAccountabilityInvite } from '@/types';
import { getAcceptedConnections } from './connections';
import { computeSharedWorkoutStatus, getInviteById, getSessionById } from './sharedStatus';

export interface InviteTarget {
  profileId: string;
  label: string;
  source: 'buddy' | 'race_partner' | 'crew';
}

export function getInviteTargets(state: AppDataSnapshot, userId: string): InviteTarget[] {
  const targets: InviteTarget[] = [];
  const seen = new Set<string>([userId]);

  for (const conn of getAcceptedConnections(state, userId)) {
    const id =
      conn.requester_profile_id === userId
        ? conn.recipient_profile_id
        : conn.requester_profile_id;
    if (!seen.has(id)) {
      seen.add(id);
      const profile = state.profiles.find((p) => p.id === id);
      targets.push({
        profileId: id,
        label: profile ? `${profile.first_name} ${profile.last_name}` : 'Buddy',
        source: 'buddy',
      });
    }
  }

  if (state.racePartnerPair?.status === 'active') {
    const partnerId =
      state.racePartnerPair.athlete_one_profile_id === userId
        ? state.racePartnerPair.athlete_two_profile_id
        : state.racePartnerPair.athlete_one_profile_id;
    if (!seen.has(partnerId)) {
      seen.add(partnerId);
      const profile = state.profiles.find((p) => p.id === partnerId);
      targets.push({
        profileId: partnerId,
        label: profile ? `${profile.first_name} (Race Partner)` : 'Race Partner',
        source: 'race_partner',
      });
    }
  }

  if (state.team?.id) {
    // Crew member targets require team membership data from Supabase.
  }

  return targets;
}

export interface AccountabilityHomeItem {
  id: string;
  message: string;
  route: '/accountability-support' | '/accountability-inbox' | '/session-details';
  params?: Record<string, string>;
}

export function getAccountabilityHomeItems(
  state: AppDataSnapshot,
  userId: string
): AccountabilityHomeItem[] {
  const items: AccountabilityHomeItem[] = [];
  const profileName = (id: string) => state.profiles.find((p) => p.id === id)?.first_name ?? 'Someone';

  const pendingInbound = state.workoutAccountabilityInvites.filter(
    (i) => i.invitee_profile_id === userId && i.status === 'pending'
  );
  if (pendingInbound.length > 0) {
    items.push({
      id: 'pending-invites',
      message: `${pendingInbound.length} accountability request${pendingInbound.length === 1 ? '' : 's'} waiting`,
      route: '/accountability-inbox',
    });
  }

  for (const invite of state.workoutAccountabilityInvites.filter(
    (i) => i.status === 'accepted' && (i.inviter_profile_id === userId || i.invitee_profile_id === userId)
  )) {
    const otherId =
      invite.inviter_profile_id === userId ? invite.invitee_profile_id : invite.inviter_profile_id;
    const session = getSessionById(state, invite.planned_session_id);
    if (!session) continue;

    if (invite.invite_type === 'keep_accountable' && invite.invitee_profile_id === userId) {
      items.push({
        id: `support-${invite.id}`,
        message: `${profileName(invite.inviter_profile_id)} wants you to keep them accountable for ${session.title}.`,
        route: '/accountability-support',
        params: { inviteId: invite.id },
      });
    } else if (invite.invite_type === 'train_together') {
      const inviterSession = getSessionById(state, invite.planned_session_id);
      const inviteeSession = invite.linked_session_id
        ? getSessionById(state, invite.linked_session_id)
        : undefined;
      const status = computeSharedWorkoutStatus(inviterSession, inviteeSession, invite);
      items.push({
        id: `train-${invite.id}`,
        message:
          status === 'both_completed'
            ? `You and ${profileName(otherId)} completed ${session.title}.`
            : `You and ${profileName(otherId)} are training together for ${session.title}.`,
        route: '/session-details',
        params: { id: session.id },
      });
    } else if (invite.invite_type === 'keep_accountable' && invite.inviter_profile_id === userId) {
      items.push({
        id: `accountable-${invite.id}`,
        message: `${profileName(otherId)} is keeping you accountable for ${session.title}.`,
        route: '/session-details',
        params: { id: session.id },
      });
    }
  }

  return items.slice(0, 4);
}

export function getProfile(state: AppDataSnapshot, profileId: string): Profile | undefined {
  return state.profiles.find((p) => p.id === profileId);
}

export function getActiveInvitesForSession(
  state: AppDataSnapshot,
  sessionId: string
): WorkoutAccountabilityInvite[] {
  return state.workoutAccountabilityInvites.filter(
    (i) =>
      (i.planned_session_id === sessionId || i.linked_session_id === sessionId) &&
      (i.status === 'accepted' || i.status === 'pending')
  );
}
