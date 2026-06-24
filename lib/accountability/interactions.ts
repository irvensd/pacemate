import type { AppDataSnapshot } from '@/types/appData';
import type {
  AccountabilityInteraction,
  AccountabilityInteractionType,
  AppNotification,
} from '@/types';
import { generateId } from '@/lib/utils';
import { markInviteCompletedIfSessionsDone } from './invites';
import { getInviteById } from './sharedStatus';

export function sendAccountabilityInteraction(
  state: AppDataSnapshot,
  inviteId: string,
  senderProfileId: string,
  interactionType: AccountabilityInteractionType,
  content?: string | null
): AppDataSnapshot {
  const invite = getInviteById(state, inviteId);
  if (!invite) return state;

  const recipientId =
    senderProfileId === invite.inviter_profile_id
      ? invite.invitee_profile_id
      : invite.inviter_profile_id;

  const now = new Date().toISOString();
  const interaction: AccountabilityInteraction = {
    id: generateId(),
    workout_accountability_invite_id: inviteId,
    sender_profile_id: senderProfileId,
    interaction_type: interactionType,
    content: content ?? null,
    created_at: now,
  };

  const notificationType =
    interactionType === 'nudge'
      ? 'nudge'
      : interactionType === 'completion_check'
        ? 'accountability_check_after'
        : 'accountability_invite_received';

  const notification: AppNotification = {
    id: generateId(),
    profile_id: recipientId,
    type: notificationType,
    title:
      interactionType === 'completion_check'
        ? 'Completion check'
        : interactionType === 'nudge'
          ? 'Accountability nudge'
          : 'Encouragement',
    body: content ?? 'Your accountability buddy checked in.',
    read_at: null,
    created_at: now,
    metadata: { invite_id: inviteId },
  };

  return {
    ...state,
    accountabilityInteractions: [...state.accountabilityInteractions, interaction],
    activityFeed: [
      {
        id: generateId(),
        profile_id: senderProfileId,
        team_id: null,
        solo_race_prep_cycle_id: null,
        activity_type:
          interactionType === 'nudge' ? 'accountability_nudge' : 'accountability_invite',
        metadata: { invite_id: inviteId, interaction_type: interactionType },
        created_at: now,
      },
      ...state.activityFeed,
    ],
  };
}

export function notifyBuddyOfSessionComplete(
  state: AppDataSnapshot,
  sessionId: string,
  athleteProfileId: string
): AppDataSnapshot {
  const relatedInvites = state.workoutAccountabilityInvites.filter(
    (i) =>
      i.status === 'accepted' &&
      (i.planned_session_id === sessionId || i.linked_session_id === sessionId)
  );

  let next = markInviteCompletedIfSessionsDone(state, sessionId);
  const session = next.plannedSessions.find((s) => s.id === sessionId);
  if (!session) return next;

  for (const invite of relatedInvites) {
    const buddyId =
      invite.inviter_profile_id === athleteProfileId
        ? invite.invitee_profile_id
        : invite.inviter_profile_id;

    if (invite.invite_type === 'keep_accountable' && buddyId) {
      const now = new Date().toISOString();
      next = {
        ...next,
        activityFeed: [
          {
            id: generateId(),
            profile_id: athleteProfileId,
            team_id: null,
            solo_race_prep_cycle_id: session.solo_race_prep_cycle_id ?? null,
            activity_type: 'buddy_workout_completed',
            metadata: { invite_id: invite.id, session_title: session.title },
            created_at: now,
          },
          ...next.activityFeed,
        ],
      };
    }
  }

  return next;
}
