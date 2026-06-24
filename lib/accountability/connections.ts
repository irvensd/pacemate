import type { AppDataSnapshot } from '@/types/appData';
import type {
  AccountabilityConnection,
  AccountabilityRelationshipType,
  WorkoutAccountabilityInvite,
} from '@/types';
import { generateId } from '@/lib/utils';

export function getAcceptedConnections(
  state: AppDataSnapshot,
  profileId: string
): AccountabilityConnection[] {
  return state.accountabilityConnections.filter(
    (c) =>
      c.status === 'accepted' &&
      (c.requester_profile_id === profileId || c.recipient_profile_id === profileId)
  );
}

export function hasAcceptedConnection(
  state: AppDataSnapshot,
  profileA: string,
  profileB: string
): boolean {
  return state.accountabilityConnections.some(
    (c) =>
      c.status === 'accepted' &&
      ((c.requester_profile_id === profileA && c.recipient_profile_id === profileB) ||
        (c.requester_profile_id === profileB && c.recipient_profile_id === profileA))
  );
}

export function createConnectionRequest(
  state: AppDataSnapshot,
  requesterId: string,
  recipientId: string,
  relationshipType: AccountabilityRelationshipType = 'accountability_buddy'
): AppDataSnapshot {
  if (requesterId === recipientId) return state;
  if (hasAcceptedConnection(state, requesterId, recipientId)) return state;

  const existingPending = state.accountabilityConnections.find(
    (c) =>
      c.status === 'pending' &&
      c.requester_profile_id === requesterId &&
      c.recipient_profile_id === recipientId
  );
  if (existingPending) return state;

  const now = new Date().toISOString();
  const connection: AccountabilityConnection = {
    id: generateId(),
    requester_profile_id: requesterId,
    recipient_profile_id: recipientId,
    status: 'pending',
    relationship_type: relationshipType,
    created_at: now,
    updated_at: now,
  };

  return {
    ...state,
    accountabilityConnections: [...state.accountabilityConnections, connection],
  };
}

export function respondToConnection(
  state: AppDataSnapshot,
  connectionId: string,
  response: 'accepted' | 'declined' | 'blocked'
): AppDataSnapshot {
  const now = new Date().toISOString();
  return {
    ...state,
    accountabilityConnections: state.accountabilityConnections.map((c) =>
      c.id === connectionId ? { ...c, status: response, updated_at: now } : c
    ),
  };
}

export function removeConnection(state: AppDataSnapshot, connectionId: string): AppDataSnapshot {
  return {
    ...state,
    accountabilityConnections: state.accountabilityConnections.filter((c) => c.id !== connectionId),
    workoutAccountabilityInvites: state.workoutAccountabilityInvites.filter(
      (i) =>
        !state.accountabilityConnections.some(
          (c) =>
            c.id === connectionId &&
            (i.inviter_profile_id === c.requester_profile_id ||
              i.invitee_profile_id === c.recipient_profile_id)
        )
    ),
  };
}

export function ensureConnectionForInvite(
  state: AppDataSnapshot,
  inviterId: string,
  inviteeId: string
): AppDataSnapshot {
  if (hasAcceptedConnection(state, inviterId, inviteeId)) return state;
  return createConnectionRequest(state, inviterId, inviteeId);
}

export function getPendingConnectionRequests(
  state: AppDataSnapshot,
  profileId: string
): AccountabilityConnection[] {
  return state.accountabilityConnections.filter(
    (c) => c.status === 'pending' && c.recipient_profile_id === profileId
  );
}

export function getInvitesForProfile(
  state: AppDataSnapshot,
  profileId: string
): WorkoutAccountabilityInvite[] {
  return state.workoutAccountabilityInvites.filter(
    (i) => i.inviter_profile_id === profileId || i.invitee_profile_id === profileId
  );
}

export function getInvitesForSession(
  state: AppDataSnapshot,
  sessionId: string
): WorkoutAccountabilityInvite[] {
  return state.workoutAccountabilityInvites.filter(
    (i) => i.planned_session_id === sessionId || i.linked_session_id === sessionId
  );
}
