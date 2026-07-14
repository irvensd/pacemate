import { getSupabaseClient } from '../client';
import { requireSupabaseClient } from '../errors';
import { mapWorkout } from '../mappers';
import type { Workout } from '@/types';

export async function fetchWorkouts(userId: string, limit = 50): Promise<Workout[]> {
  const supabase = requireSupabaseClient(getSupabaseClient());
  const { data, error } = await supabase
    .from('workouts')
    .select('*')
    .eq('profile_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []).map(mapWorkout);
}

export async function createWorkout(
  workout: Omit<Workout, 'created_at'> & { planned_session_id?: string | null }
): Promise<Workout> {
  const supabase = requireSupabaseClient(getSupabaseClient());
  const { data, error } = await supabase
    .from('workouts')
    .insert({
      id: workout.id,
      profile_id: workout.profile_id,
      team_id: workout.team_id,
      solo_race_prep_cycle_id: workout.solo_race_prep_cycle_id,
      workout_type: workout.workout_type,
      title: workout.title,
      completed_at: workout.completed_at,
      duration_minutes: workout.duration_minutes,
      distance_meters: workout.distance_meters,
      perceived_effort: workout.perceived_effort,
      notes: workout.notes,
      proof_image_url: workout.proof_image_url,
      skipped: workout.skipped,
      skip_reason: workout.skip_reason,
      station_focus: workout.station_focus,
      planned_session_id: workout.planned_session_id ?? null,
    })
    .select('*')
    .single();
  if (error) throw error;
  return mapWorkout(data);
}

export async function deleteWorkout(workoutId: string, profileId?: string): Promise<void> {
  const supabase = requireSupabaseClient(getSupabaseClient());
  let query = supabase.from('workouts').delete().eq('id', workoutId);
  if (profileId) query = query.eq('profile_id', profileId);
  const { error } = await query;
  if (error) throw error;
}

export async function createActivityFeedItem(input: {
  profile_id: string;
  team_id?: string | null;
  solo_race_prep_cycle_id?: string | null;
  activity_type: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  const supabase = requireSupabaseClient(getSupabaseClient());
  const { error } = await supabase.from('activity_feed').insert({
    profile_id: input.profile_id,
    team_id: input.team_id ?? null,
    solo_race_prep_cycle_id: input.solo_race_prep_cycle_id ?? null,
    activity_type: input.activity_type,
    metadata: input.metadata ?? {},
  });
  if (error) throw error;
}
