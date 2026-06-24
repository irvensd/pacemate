import type { PlannedSession, SoloRacePrepCycle, WeeklyCommitment, Workout } from '@/types';
import { getMondayWeekStart, isThisWeek } from '@/lib/utils';
import { STATION_LABELS } from '@/types';

export function getSoloWeeklyFocus(params: {
  sessions: PlannedSession[];
  commitment?: WeeklyCommitment;
  cycle?: SoloRacePrepCycle | null;
}): string {
  const { sessions, commitment, cycle } = params;
  const planned = sessions.filter((s) => s.status === 'planned');
  const completed = sessions.filter((s) => s.status === 'completed');
  const moved = sessions.filter((s) => s.status === 'rescheduled');
  const target = commitment?.weekly_target_sessions ?? cycle?.training_days_per_week ?? 4;

  if (planned.length > 0) {
    return `You have ${planned.length} planned session${planned.length === 1 ? '' : 's'} left this week.`;
  }

  if (completed.length >= target && target > 0) {
    return `You are on track for your ${target}-session commitment.`;
  }

  if (moved.length > 0) {
    return `You moved ${moved.length} session${moved.length === 1 ? '' : 's'} this week. Re-plan before Sunday.`;
  }

  if (completed.length < target) {
    return `Complete ${target - completed.length} more session${target - completed.length === 1 ? '' : 's'} to hit your weekly target.`;
  }

  const focusStations = cycle?.station_focus ?? ['wall_balls'];
  if (focusStations[0]) {
    return `Focus on ${STATION_LABELS[focusStations[0]]} this week.`;
  }

  return 'Keep your current rhythm — consistency beats perfection.';
}

export function getSoloPulse(params: {
  sessions: PlannedSession[];
  workouts: Workout[];
  cycleId?: string | null;
}) {
  const { sessions, workouts, cycleId } = params;

  const completedThisWeek = workouts.filter(
    (w) =>
      !w.skipped &&
      w.completed_at &&
      isThisWeek(w.completed_at) &&
      (!cycleId || w.solo_race_prep_cycle_id === cycleId)
  ).length;

  const missedThisWeek = sessions.filter((s) => s.status === 'skipped').length;
  const plannedCount = sessions.filter((s) => s.status !== 'skipped').length;
  const completedSessions = sessions.filter((s) => s.status === 'completed').length;
  const completionRate =
    plannedCount > 0 ? Math.round((completedSessions / plannedCount) * 100) : 0;

  let streak = 0;
  const sorted = workouts
    .filter(
      (w) =>
        !w.skipped &&
        w.completed_at &&
        (!cycleId || w.solo_race_prep_cycle_id === cycleId)
    )
    .sort((a, b) => new Date(b.completed_at!).getTime() - new Date(a.completed_at!).getTime());

  if (sorted.length > 0) {
    streak = 1;
    for (let i = 1; i < sorted.length; i++) {
      const prev = new Date(sorted[i - 1].completed_at!);
      const curr = new Date(sorted[i].completed_at!);
      const diff = Math.floor((prev.getTime() - curr.getTime()) / (1000 * 60 * 60 * 24));
      if (diff <= 1) streak++;
      else break;
    }
  }

  return {
    streak,
    sessionsThisWeek: completedThisWeek,
    missedSessions: missedThisWeek,
    completionRate,
  };
}

export function getTodaySessionFromList(
  sessions: PlannedSession[],
  userId: string,
  todayKey: string,
  cycleId?: string | null
) {
  return sessions.find(
    (s) =>
      s.profile_id === userId &&
      s.scheduled_date === todayKey &&
      (!cycleId || s.solo_race_prep_cycle_id === cycleId) &&
      (s.status === 'planned' || s.status === 'rescheduled')
  );
}

export function filterWeekSessions(sessions: PlannedSession[], weekStart = getMondayWeekStart()) {
  const weekKey = weekStart.toISOString().slice(0, 10);
  const weekEnd = new Date(weekStart.getTime() + 7 * 86400000).toISOString().slice(0, 10);
  return sessions.filter((s) => s.scheduled_date >= weekKey && s.scheduled_date < weekEnd);
}
