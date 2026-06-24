import { getSupabaseClient } from '../client';
import { requireSupabaseClient } from '../errors';
import { fetchActiveCycle } from './cyclesRepository';
import { countSessionsByStatus } from './sessionsRepository';
import { formatDateKey, getMondayWeekStart } from '@/lib/utils';
import type { SoloRacePrepCycle } from '@/types';

export interface DashboardMetrics {
  activeCycle: SoloRacePrepCycle | null;
  currentWeekStart: string;
  planned: number;
  completed: number;
  skipped: number;
  rescheduled: number;
  hasPlan: boolean;
  daysUntilRace: number | null;
}

export async function fetchDashboardMetrics(userId: string): Promise<DashboardMetrics> {
  const activeCycle = await fetchActiveCycle(userId);
  const weekStart = formatDateKey(getMondayWeekStart());
  const cycleId = activeCycle?.id ?? null;

  const counts = await countSessionsByStatus(userId, cycleId, weekStart);
  const allTimeCounts = await countSessionsByStatus(userId, cycleId);

  let daysUntilRace: number | null = null;
  if (activeCycle?.event_date) {
    const race = new Date(activeCycle.event_date);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    race.setHours(0, 0, 0, 0);
    daysUntilRace = Math.ceil((race.getTime() - today.getTime()) / 86400000);
  }

  const hasPlan =
    allTimeCounts.planned + allTimeCounts.completed + allTimeCounts.skipped + allTimeCounts.rescheduled > 0;

  return {
    activeCycle,
    currentWeekStart: weekStart,
    planned: counts.planned,
    completed: counts.completed,
    skipped: counts.skipped,
    rescheduled: counts.rescheduled,
    hasPlan,
    daysUntilRace,
  };
}

export async function fetchSoloActivity(userId: string, limit = 30) {
  const supabase = requireSupabaseClient(getSupabaseClient());
  const { data, error } = await supabase
    .from('activity_feed')
    .select('*')
    .eq('profile_id', userId)
    .is('team_id', null)
    .order('created_at', { ascending: false })
    .limit(limit);
  if (error) throw error;
  return data ?? [];
}
