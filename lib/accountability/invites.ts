import type { AppDataSnapshot } from '@/types/appData';
import type {
  AppNotification,
  WorkoutAccountabilityInvite,
  WorkoutInviteRecurrence,
  WorkoutInviteType,
} from '@/types';
import { generateId } from '@/lib/utils';
import { createLinkedSessionForInvitee } from './linkedSessions';
import { ensureConnectionForInvite } from './connections';
import { getSessionById } from './sharedStatus';

export interface CreateWorkoutInviteInput {
  plannedSessionId: string;
  inviterProfileId: string;
  inviteeProfileId: string;
  inviteType: WorkoutInviteType;
  recurrenceType: WorkoutInviteRecurrence;
  message?: string | null;
  scheduledAt?: string;
}

export function createWorkoutInvite(
  state: AppDataSnapshot,
  input: CreateWorkoutInviteInput
): AppDataSnapshot {
  const session = getSessionById(state, input.plannedSessionId);
  if (!session) return state;

  let next = ensureConnectionForInvite(state, input.inviterProfileId, input.inviteeProfileId);

  const now = new Date().toISOString();
  const token = generateId();
  const scheduledAt =
    input.scheduledAt ??
    (session.scheduled_time
      ? `${session.scheduled_date}T${session.scheduled_time}:00`
      : `${session.scheduled_date}T06:30:00`);

  const invite: WorkoutAccountabilityInvite = {
    id: generateId(),
    planned_session_id: input.plannedSessionId,
    inviter_profile_id: input.inviterProfileId,
    invitee_profile_id: input.inviteeProfileId,
    invite_type: input.inviteType,
    recurrence_type: input.recurrenceType,
    scheduled_at: scheduledAt,
    status: 'pending',
    message: input.message ?? null,
    linked_session_id: null,
    invite_token: token,
    created_at: now,
    updated_at: now,
  };

  const notification: AppNotification = {
    id: generateId(),
    profile_id: input.inviteeProfileId,
    type: 'accountability_invite_received',
    title: 'Accountability invite',
    body:
      input.inviteType === 'train_together'
        ? `${session.title} — Train With Me`
        : `${session.title} — Keep Me Accountable`,
    read_at: null,
    created_at: now,
    metadata: { invite_id: invite.id },
  };

  return {
    ...next,
    workoutAccountabilityInvites: [...next.workoutAccountabilityInvites, invite],
    activityFeed: [
      {
        id: generateId(),
        profile_id: input.inviterProfileId,
        team_id: null,
        solo_race_prep_cycle_id: session.solo_race_prep_cycle_id ?? null,
        activity_type: 'accountability_invite',
        metadata: { invite_id: invite.id, session_title: session.title },
        created_at: now,
      },
      ...next.activityFeed,
    ],
  };
}

export function respondToWorkoutInvite(
  state: AppDataSnapshot,
  inviteId: string,
  response: 'accepted' | 'declined' | 'canceled',
  options?: { suggestedScheduledAt?: string }
): AppDataSnapshot {
  const invite = state.workoutAccountabilityInvites.find((i) => i.id === inviteId);
  if (!invite) return state;

  const now = new Date().toISOString();
  let next: AppDataSnapshot = { ...state };

  if (options?.suggestedScheduledAt) {
    return {
      ...next,
      workoutAccountabilityInvites: next.workoutAccountabilityInvites.map((i) =>
        i.id === inviteId
          ? {
              ...i,
              status: 'rescheduled',
              scheduled_at: options.suggestedScheduledAt!,
              updated_at: now,
            }
          : i
      ),
    };
  }

  if (response === 'accepted') {
    let linkedSessionId = invite.linked_session_id;
    if (invite.invite_type === 'train_together' && !linkedSessionId) {
      const linked = createLinkedSessionForInvitee(next, invite, invite.invitee_profile_id);
      if (linked) {
        next = {
          ...next,
          plannedSessions: [...next.plannedSessions, linked],
        };
        linkedSessionId = linked.id;
      }
    }

    next = {
      ...next,
      workoutAccountabilityInvites: next.workoutAccountabilityInvites.map((i) =>
        i.id === inviteId
          ? {
              ...i,
              status: 'accepted',
              linked_session_id: linkedSessionId,
              updated_at: now,
            }
          : i
      ),
    };

    if (invite.recurrence_type === 'weekly') {
      next = scheduleWeeklyFollowUp(next, inviteId);
    }
  } else if (response === 'declined') {
    next = {
      ...next,
      workoutAccountabilityInvites: next.workoutAccountabilityInvites.map((i) =>
        i.id === inviteId ? { ...i, status: 'declined', updated_at: now } : i
      ),
    };
  } else {
    next = {
      ...next,
      workoutAccountabilityInvites: next.workoutAccountabilityInvites.map((i) =>
        i.id === inviteId ? { ...i, status: 'canceled', updated_at: now } : i
      ),
    };
  }

  return next;
}

function scheduleWeeklyFollowUp(state: AppDataSnapshot, sourceInviteId: string): AppDataSnapshot {
  const source = state.workoutAccountabilityInvites.find((i) => i.id === sourceInviteId);
  if (!source) return state;

  const nextWeek = new Date(source.scheduled_at);
  nextWeek.setDate(nextWeek.getDate() + 7);
  const token = generateId();
  const now = new Date().toISOString();

  const followUp: WorkoutAccountabilityInvite = {
    ...source,
    id: generateId(),
    scheduled_at: nextWeek.toISOString(),
    status: 'pending',
    linked_session_id: null,
    invite_token: token,
    created_at: now,
    updated_at: now,
  };

  return {
    ...state,
    workoutAccountabilityInvites: [...state.workoutAccountabilityInvites, followUp],
  };
}

export function acceptWorkoutInviteByToken(
  state: AppDataSnapshot,
  token: string,
  acceptingProfileId: string
): AppDataSnapshot {
  const inviteId = state.workoutAccountabilityInvites.find((i) => i.invite_token === token)?.id;
  if (!inviteId) return state;

  const invite = state.workoutAccountabilityInvites.find((i) => i.id === inviteId);
  if (!invite || invite.status !== 'pending') return state;

  let next: AppDataSnapshot = {
    ...state,
    workoutAccountabilityInvites: state.workoutAccountabilityInvites.map((i) =>
      i.id === inviteId
        ? { ...i, invitee_profile_id: acceptingProfileId, updated_at: new Date().toISOString() }
        : i
    ),
  };

  return respondToWorkoutInvite(next, inviteId, 'accepted');
}

export function markInviteCompletedIfSessionsDone(state: AppDataSnapshot, sessionId: string): AppDataSnapshot {
  const session = getSessionById(state, sessionId);
  if (!session || session.status !== 'completed') return state;

  const now = new Date().toISOString();
  return {
    ...state,
    workoutAccountabilityInvites: state.workoutAccountabilityInvites.map((invite) => {
      const related =
        invite.planned_session_id === sessionId || invite.linked_session_id === sessionId;
      if (!related || invite.status !== 'accepted') return invite;

      const inviterSession = getSessionById(state, invite.planned_session_id);
      const inviteeSession = invite.linked_session_id
        ? getSessionById(state, invite.linked_session_id)
        : undefined;

      const inviterDone = inviterSession?.status === 'completed';
      const inviteeDone =
        invite.invite_type === 'keep_accountable' ? true : inviteeSession?.status === 'completed';

      if (inviterDone && inviteeDone) {
        return { ...invite, status: 'completed', updated_at: now };
      }
      return invite;
    }),
  };
}
