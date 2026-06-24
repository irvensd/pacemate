import type { AppDataSnapshot } from '@/types/appData';
import type { PlannedSession, Profile, Workout } from '@/types';
import { generateId } from '@/lib/utils';
import { notifyBuddyOfSessionComplete } from '@/lib/accountability/interactions';

export interface QuickCompletePayload {
  workout: Workout;
  previousSession: PlannedSession | null;
  feedItemId: string;
}

export function buildQuickCompleteUpdate(
  state: AppDataSnapshot,
  params: {
    session: PlannedSession;
    user: Profile;
  }
): { next: AppDataSnapshot; payload: QuickCompletePayload } {
  const { session, user } = params;
  const workoutId = generateId();
  const feedItemId = generateId();

  const workout: Workout = {
    id: workoutId,
    profile_id: user.id,
    team_id: session.crew_id,
    solo_race_prep_cycle_id: session.solo_race_prep_cycle_id,
    workout_type: session.workout_type,
    title: session.title,
    completed_at: new Date().toISOString(),
    duration_minutes: session.target_duration_minutes,
    distance_meters: session.target_distance_meters,
    perceived_effort: null,
    notes: null,
    proof_image_url: null,
    skipped: false,
    skip_reason: null,
    station_focus: session.target_station,
    created_at: new Date().toISOString(),
  };

  const previousSession = state.plannedSessions.find((s) => s.id === session.id) ?? null;

  const next: AppDataSnapshot = notifyBuddyOfSessionComplete(
    {
      ...state,
      workouts: [workout, ...state.workouts],
      plannedSessions: state.plannedSessions.map((ps) =>
        ps.id === session.id
          ? {
              ...ps,
              status: 'completed' as const,
              completed_workout_id: workoutId,
              updated_at: new Date().toISOString(),
            }
          : ps
      ),
      activityFeed: [
        {
          id: feedItemId,
          team_id: session.crew_id,
          solo_race_prep_cycle_id: session.solo_race_prep_cycle_id,
          profile_id: user.id,
          activity_type: 'workout_completed' as const,
          metadata: { workout_type: session.workout_type, title: session.title },
          created_at: new Date().toISOString(),
        },
        ...state.activityFeed,
      ],
    },
    session.id,
    user.id
  );

  return { next, payload: { workout, previousSession, feedItemId } };
}

export function buildUndoQuickCompleteUpdate(
  state: AppDataSnapshot,
  payload: QuickCompletePayload,
  sessionId: string
): AppDataSnapshot {
  return {
    ...state,
    workouts: state.workouts.filter((w) => w.id !== payload.workout.id),
    plannedSessions: state.plannedSessions.map((ps) =>
      ps.id === sessionId && payload.previousSession ? payload.previousSession : ps
    ),
    activityFeed: state.activityFeed.filter((a) => a.id !== payload.feedItemId),
  };
}
