import { getSupabaseClient } from '../client';
import { requireSupabaseClient } from '../errors';
import { mapPlannedSession, mapWeeklyPlan, sessionToRow } from '../mappers';
import type { PlannedSession, PlannedSessionStatus, SkipReason, WeeklyPlan } from '@/types';
import { formatDateKey } from '@/lib/utils';

export async function fetchWeeklyPlan(
  userId: string,
  weekStart: string,
  cycleId: string | null
): Promise<WeeklyPlan | null> {
  const supabase = requireSupabaseClient(getSupabaseClient());
  let query = supabase
    .from('weekly_plans')
    .select('*')
    .eq('profile_id', userId)
    .eq('week_start_date', weekStart);
  if (cycleId) query = query.eq('solo_race_prep_cycle_id', cycleId);
  const { data, error } = await query.maybeSingle();
  if (error) throw error;
  return data ? mapWeeklyPlan(data) : null;
}

export async function fetchSessionsForWeek(
  userId: string,
  weekStart: string,
  cycleId: string | null
): Promise<PlannedSession[]> {
  const weekEnd = formatDateKey(new Date(new Date(weekStart).getTime() + 7 * 86400000));
  const supabase = requireSupabaseClient(getSupabaseClient());
  let query = supabase
    .from('planned_sessions')
    .select('*')
    .eq('profile_id', userId)
    .gte('scheduled_date', weekStart)
    .lt('scheduled_date', weekEnd)
    .order('scheduled_date');
  if (cycleId) query = query.eq('solo_race_prep_cycle_id', cycleId);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []).map(mapPlannedSession);
}

export async function fetchAllSessions(
  userId: string,
  cycleId: string | null
): Promise<PlannedSession[]> {
  const supabase = requireSupabaseClient(getSupabaseClient());
  let query = supabase
    .from('planned_sessions')
    .select('*')
    .eq('profile_id', userId)
    .order('scheduled_date', { ascending: false });
  if (cycleId) query = query.eq('solo_race_prep_cycle_id', cycleId);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []).map(mapPlannedSession);
}

export async function fetchSessionById(
  sessionId: string,
  profileId?: string
): Promise<PlannedSession | null> {
  const supabase = requireSupabaseClient(getSupabaseClient());
  let query = supabase.from('planned_sessions').select('*').eq('id', sessionId);
  if (profileId) query = query.eq('profile_id', profileId);
  const { data, error } = await query.maybeSingle();
  if (error) throw error;
  return data ? mapPlannedSession(data) : null;
}

export async function insertWeeklyPlan(plan: WeeklyPlan): Promise<WeeklyPlan> {
  const supabase = requireSupabaseClient(getSupabaseClient());
  const { data, error } = await supabase
    .from('weekly_plans')
    .insert({
      id: plan.id,
      profile_id: plan.profile_id,
      crew_id: plan.crew_id,
      solo_race_prep_cycle_id: plan.solo_race_prep_cycle_id,
      week_start_date: plan.week_start_date,
      weekly_target_sessions: plan.weekly_target_sessions,
    })
    .select('*')
    .single();
  if (error) throw error;
  return mapWeeklyPlan(data);
}

export async function insertSessions(sessions: PlannedSession[]): Promise<void> {
  if (!sessions.length) return;
  const supabase = requireSupabaseClient(getSupabaseClient());
  const { error } = await supabase.from('planned_sessions').insert(sessions.map(sessionToRow));
  if (error) throw error;
}

export async function updateSession(
  sessionId: string,
  patch: Partial<PlannedSession>,
  profileId?: string
): Promise<PlannedSession> {
  const supabase = requireSupabaseClient(getSupabaseClient());
  const row: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (patch.status !== undefined) row.status = patch.status;
  if (patch.scheduled_date !== undefined) row.scheduled_date = patch.scheduled_date;
  if (patch.scheduled_time !== undefined) row.scheduled_time = patch.scheduled_time;
  if (patch.completed_workout_id !== undefined) row.completed_workout_id = patch.completed_workout_id;
  if (patch.skip_reason !== undefined) row.skip_reason = patch.skip_reason;
  if (patch.note !== undefined) row.note = patch.note;
  if (patch.title !== undefined) row.title = patch.title;
  if (patch.workout_type !== undefined) row.workout_type = patch.workout_type;
  if (patch.target_duration_minutes !== undefined)
    row.target_duration_minutes = patch.target_duration_minutes;

  let query = supabase.from('planned_sessions').update(row).eq('id', sessionId);
  if (profileId) query = query.eq('profile_id', profileId);
  const { data, error } = await query.select('*').single();
  if (error) throw error;
  return mapPlannedSession(data);
}

export async function addSession(session: PlannedSession): Promise<PlannedSession> {
  const supabase = requireSupabaseClient(getSupabaseClient());
  const { data, error } = await supabase
    .from('planned_sessions')
    .insert(sessionToRow(session))
    .select('*')
    .single();
  if (error) throw error;
  return mapPlannedSession(data);
}

export async function rescheduleSession(
  sessionId: string,
  newDate: string,
  profileId?: string
): Promise<PlannedSession> {
  return updateSession(sessionId, { status: 'rescheduled', scheduled_date: newDate }, profileId);
}

export async function skipSession(
  sessionId: string,
  reason: SkipReason,
  profileId?: string
): Promise<PlannedSession> {
  return updateSession(sessionId, { status: 'skipped', skip_reason: reason }, profileId);
}

export async function completeSessionLink(
  sessionId: string,
  workoutId: string,
  profileId?: string
): Promise<PlannedSession> {
  return updateSession(
    sessionId,
    {
      status: 'completed',
      completed_workout_id: workoutId,
    },
    profileId
  );
}

export async function countSessionsByStatus(
  userId: string,
  cycleId: string | null,
  weekStart?: string
): Promise<Record<PlannedSessionStatus, number>> {
  const supabase = requireSupabaseClient(getSupabaseClient());
  let query = supabase.from('planned_sessions').select('status').eq('profile_id', userId);
  if (cycleId) query = query.eq('solo_race_prep_cycle_id', cycleId);
  if (weekStart) {
    const weekEnd = formatDateKey(new Date(new Date(weekStart).getTime() + 7 * 86400000));
    query = query.gte('scheduled_date', weekStart).lt('scheduled_date', weekEnd);
  }
  const { data, error } = await query;
  if (error) throw error;
  const counts: Record<PlannedSessionStatus, number> = {
    planned: 0,
    completed: 0,
    skipped: 0,
    rescheduled: 0,
  };
  for (const row of data ?? []) {
    const status = row.status as PlannedSessionStatus;
    if (status in counts) counts[status]++;
  }
  return counts;
}
