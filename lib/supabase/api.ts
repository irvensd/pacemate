import { getSupabaseClient, isSupabaseConfigured } from './client';
import type { Workout, ActivityFeedItem, Profile } from '@/types';

/**
 * Supabase data layer — falls back to demo mode when env vars are missing.
 * Wire React Query hooks to these functions when connecting to production.
 */

export async function fetchProfile(userId: string): Promise<Profile | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) throw error;
  return data as Profile;
}

export async function fetchTeamWorkouts(teamId: string): Promise<Workout[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('workouts')
    .select('*')
    .eq('team_id', teamId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as Workout[];
}

export async function createWorkout(workout: Omit<Workout, 'id' | 'created_at'>): Promise<Workout> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error('Supabase not configured — use demo mode');

  const { data, error } = await supabase
    .from('workouts')
    .insert(workout)
    .select()
    .single();

  if (error) throw error;
  return data as Workout;
}

export async function fetchActivityFeed(teamId: string): Promise<ActivityFeedItem[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from('activity_feed')
    .select('*')
    .eq('team_id', teamId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data ?? []) as ActivityFeedItem[];
}

export function subscribeToTeamActivity(
  teamId: string,
  onInsert: (item: ActivityFeedItem) => void
) {
  const supabase = getSupabaseClient();
  if (!supabase) return () => {};

  const channel = supabase
    .channel(`activity:${teamId}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'activity_feed', filter: `team_id=eq.${teamId}` },
      (payload) => onInsert(payload.new as ActivityFeedItem)
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

export { isSupabaseConfigured };
