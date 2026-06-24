import type { AppDataSnapshot } from '@/types/appData';
import type { PlannedSession, WorkoutAccountabilityInvite } from '@/types';
import { generateId } from '@/lib/utils';
import { getSessionById } from './sharedStatus';

export function createLinkedSessionForInvitee(
  state: AppDataSnapshot,
  invite: WorkoutAccountabilityInvite,
  inviteeProfileId: string
): PlannedSession | null {
  const source = getSessionById(state, invite.planned_session_id);
  if (!source) return null;

  const now = new Date().toISOString();
  const weeklyPlanId = generateId();

  return {
    id: generateId(),
    profile_id: inviteeProfileId,
    crew_id: null,
    solo_race_prep_cycle_id: state.activeSoloRacePrepCycleId,
    weekly_plan_id: weeklyPlanId,
    title: source.title,
    workout_type: source.workout_type,
    scheduled_date: source.scheduled_date,
    scheduled_time: source.scheduled_time,
    target_duration_minutes: null,
    target_distance_meters: null,
    target_station: null,
    note: invite.message,
    visibility: 'private',
    status: 'planned',
    completed_workout_id: null,
    skip_reason: null,
    plan_origin: source.plan_origin ?? 'manual',
    category_label: source.category_label ?? null,
    created_at: now,
    updated_at: now,
  };
}
