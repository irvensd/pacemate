import type { AppDataSnapshot } from '@/types/appData';
import type { PlannedSession, SharedWorkoutStatus, WorkoutAccountabilityInvite } from '@/types';

export function getSessionById(state: AppDataSnapshot, sessionId: string): PlannedSession | undefined {
  return state.plannedSessions.find((s) => s.id === sessionId);
}

export function getInviteById(
  state: AppDataSnapshot,
  inviteId: string
): WorkoutAccountabilityInvite | undefined {
  return state.workoutAccountabilityInvites.find((i) => i.id === inviteId);
}

export function getInviteByToken(
  state: AppDataSnapshot,
  token: string
): WorkoutAccountabilityInvite | undefined {
  return state.workoutAccountabilityInvites.find((i) => i.invite_token === token);
}

export function computeSharedWorkoutStatus(
  inviterSession: PlannedSession | undefined,
  inviteeSession: PlannedSession | undefined,
  invite: WorkoutAccountabilityInvite
): SharedWorkoutStatus {
  if (invite.status === 'rescheduled') return 'rescheduled';

  const sessions = [inviterSession, inviteeSession].filter(Boolean) as PlannedSession[];
  if (sessions.length === 0) return 'planned';

  const now = Date.now();
  const scheduledMs = new Date(invite.scheduled_at).getTime();
  const completedCount = sessions.filter((s) => s.status === 'completed').length;
  const skippedCount = sessions.filter((s) => s.status === 'skipped').length;

  if (completedCount >= 2) return 'both_completed';
  if (completedCount === 1) return 'one_completed';
  if (skippedCount > 0 && completedCount === 0 && now > scheduledMs + 2 * 60 * 60 * 1000) {
    return 'missed';
  }
  if (now > scheduledMs + 24 * 60 * 60 * 1000 && completedCount === 0) return 'missed';

  return 'planned';
}

export function getSharedStatusLabel(status: SharedWorkoutStatus): string {
  switch (status) {
    case 'planned':
      return 'Planned';
    case 'one_completed':
      return 'One completed';
    case 'both_completed':
      return 'Both completed';
    case 'rescheduled':
      return 'Rescheduled';
    case 'missed':
      return 'Missed';
  }
}
