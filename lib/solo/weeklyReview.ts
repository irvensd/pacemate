import type { AppDataSnapshot } from '@/types/appData';
import { getSessionsForWeek } from '@/lib/crew/helpers';
import { getActiveContextId, getActiveSoloCycle } from '@/lib/solo/helpers';
import { getSoloWeeklyFocus } from '@/lib/solo/focus';
import { getMondayWeekStart, isThisWeek } from '@/lib/utils';
import { WORKOUT_TYPE_LABELS } from '@/types';

export interface SoloWeeklyReviewData {
  weekLabel: string;
  planned: number;
  completed: number;
  missed: number;
  moved: number;
  completionPct: number;
  mostFrequentType: string | null;
  stationScoresLogged: number;
  recommendation: string;
}

export function buildSoloWeeklyReview(state: AppDataSnapshot, userId: string): SoloWeeklyReviewData {
  const weekStart = getMondayWeekStart();
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);
  const weekLabel = `${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;

  const sessions = getSessionsForWeek(state, weekStart, userId);
  const planned = sessions.filter((s) => s.status !== 'skipped').length;
  const completed = sessions.filter((s) => s.status === 'completed').length;
  const missed = sessions.filter((s) => s.status === 'skipped').length;
  const moved = sessions.filter((s) => s.status === 'rescheduled').length;
  const completionPct = planned > 0 ? Math.round((completed / planned) * 100) : 0;

  const ctx = getActiveContextId(state);
  const typeCounts: Record<string, number> = {};
  state.workouts
    .filter(
      (w) =>
        w.profile_id === userId &&
        w.completed_at &&
        isThisWeek(w.completed_at) &&
        w.solo_race_prep_cycle_id === ctx.soloCycleId
    )
    .forEach((w) => {
      typeCounts[w.workout_type] = (typeCounts[w.workout_type] ?? 0) + 1;
    });

  const topType = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0];
  const mostFrequentType = topType
    ? WORKOUT_TYPE_LABELS[topType[0] as keyof typeof WORKOUT_TYPE_LABELS]
    : null;

  const stationScoresLogged = state.stationScores.filter(
    (s) =>
      s.profile_id === userId &&
      isThisWeek(s.recorded_at) &&
      s.solo_race_prep_cycle_id === ctx.soloCycleId
  ).length;

  return {
    weekLabel,
    planned,
    completed,
    missed,
    moved,
    completionPct,
    mostFrequentType,
    stationScoresLogged,
    recommendation: getSoloWeeklyFocus({
      sessions,
      commitment: state.commitments.find((c) => c.profile_id === userId),
      cycle: getActiveSoloCycle(state),
    }),
  };
}
