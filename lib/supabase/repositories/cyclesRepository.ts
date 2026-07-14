import { getSupabaseClient } from '../client';
import { requireSupabaseClient } from '../errors';
import { mapSoloCycle, mapWeeklyCommitment } from '../mappers';
import type { MainGoal, SoloEventType, SoloRacePrepCycle, StationName, WeeklyCommitment } from '@/types';

export interface UserPreferences {
  profile_id: string;
  active_solo_race_prep_cycle_id: string | null;
  training_mode: 'solo' | 'race_partner' | 'crew';
}

export async function fetchPreferences(userId: string): Promise<UserPreferences | null> {
  const supabase = requireSupabaseClient(getSupabaseClient());
  const { data, error } = await supabase
    .from('user_preferences')
    .select('*')
    .eq('profile_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data as UserPreferences | null;
}

export async function fetchCycles(userId: string): Promise<SoloRacePrepCycle[]> {
  const supabase = requireSupabaseClient(getSupabaseClient());
  const { data, error } = await supabase
    .from('solo_race_prep_cycles')
    .select('*')
    .eq('profile_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data ?? []).map(mapSoloCycle);
}

export async function fetchActiveCycle(userId: string): Promise<SoloRacePrepCycle | null> {
  const prefs = await fetchPreferences(userId);
  const cycles = await fetchCycles(userId);
  if (prefs?.active_solo_race_prep_cycle_id) {
    return cycles.find((c) => c.id === prefs.active_solo_race_prep_cycle_id) ?? cycles[0] ?? null;
  }
  return cycles.find((c) => c.status === 'active') ?? cycles[0] ?? null;
}

export async function createCycle(
  userId: string,
  input: {
    event_name: string;
    event_type: SoloEventType;
    event_date: string | null;
    event_city: string | null;
    goal_finish_time_seconds: number | null;
    projected_finish_time_seconds: number | null;
    training_days_per_week: number;
    main_objective: MainGoal;
    reminder_time: string | null;
    preferred_training_days: number[];
    station_focus: StationName[];
  }
): Promise<SoloRacePrepCycle> {
  const supabase = requireSupabaseClient(getSupabaseClient());
  const { data, error } = await supabase
    .from('solo_race_prep_cycles')
    .insert({ profile_id: userId, status: 'active', ...input })
    .select('*')
    .single();
  if (error) throw error;
  const cycle = mapSoloCycle(data);

  await supabase.from('user_preferences').upsert({
    profile_id: userId,
    active_solo_race_prep_cycle_id: cycle.id,
    training_mode: 'solo',
  });

  return cycle;
}

export async function setActiveCycle(userId: string, cycleId: string): Promise<void> {
  const supabase = requireSupabaseClient(getSupabaseClient());
  const { data: owned, error: ownError } = await supabase
    .from('solo_race_prep_cycles')
    .select('id')
    .eq('id', cycleId)
    .eq('profile_id', userId)
    .maybeSingle();
  if (ownError) throw ownError;
  if (!owned) throw new Error('Cycle not found for this user');

  const { error } = await supabase.from('user_preferences').upsert({
    profile_id: userId,
    active_solo_race_prep_cycle_id: cycleId,
  });
  if (error) throw error;
}

export async function archiveCycle(userId: string, cycleId: string): Promise<void> {
  const supabase = requireSupabaseClient(getSupabaseClient());
  const { error } = await supabase
    .from('solo_race_prep_cycles')
    .update({ status: 'archived', updated_at: new Date().toISOString() })
    .eq('id', cycleId)
    .eq('profile_id', userId);
  if (error) throw error;
}

export async function fetchCommitment(
  userId: string,
  cycleId: string | null
): Promise<WeeklyCommitment | null> {
  const supabase = requireSupabaseClient(getSupabaseClient());
  let query = supabase.from('weekly_commitments').select('*').eq('profile_id', userId);
  if (cycleId) query = query.eq('solo_race_prep_cycle_id', cycleId);
  else query = query.is('team_id', null);
  const { data, error } = await query.maybeSingle();
  if (error) throw error;
  return data ? mapWeeklyCommitment(data) : null;
}

export async function upsertCommitment(
  input: Omit<WeeklyCommitment, 'created_at'> & { created_at?: string }
): Promise<WeeklyCommitment> {
  const supabase = requireSupabaseClient(getSupabaseClient());
  const { data, error } = await supabase
    .from('weekly_commitments')
    .upsert({
      id: input.id,
      profile_id: input.profile_id,
      team_id: input.team_id,
      solo_race_prep_cycle_id: input.solo_race_prep_cycle_id,
      weekly_target_sessions: input.weekly_target_sessions,
      planned_days: input.planned_days,
      accountability_level: input.accountability_level,
      preferred_training_time: input.preferred_training_time,
    })
    .select('*')
    .single();
  if (error) throw error;
  return mapWeeklyCommitment(data);
}
