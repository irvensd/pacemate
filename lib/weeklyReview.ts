import type { AppDataSnapshot } from '@/types/appData';
import type { Profile } from '@/types';
import { formatDateKey, getMondayWeekStart, isDateInWeek, isThisWeek } from '@/lib/utils';
import { getWeeklyCompletedCount, getMemberStatus } from '@/lib/crew/helpers';

export interface WeeklyReviewData {
  weekLabel: string;
  userPlanned: number;
  userCompleted: number;
  crewPlanned: number;
  crewCompleted: number;
  missedOrMoved: number;
  mostConsistent: { name: string; count: number } | null;
  needsEncouragement: Profile[];
  stationScoresThisWeek: number;
  recommendation: string;
}

export function buildWeeklyReview(
  state: AppDataSnapshot,
  userId: string,
  members: Profile[]
): WeeklyReviewData {
  const weekStart = getMondayWeekStart();
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);
  const weekLabel = `${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;

  const crewSessions = state.plannedSessions.filter(
    (s) => s.crew_id === state.team?.id && isDateInWeek(s.scheduled_date, weekStart)
  );

  const userSessions = crewSessions.filter((s) => s.profile_id === userId);
  const userPlanned = userSessions.filter((s) => s.status !== 'skipped').length;
  const userCompleted = userSessions.filter((s) => s.status === 'completed').length;

  const crewPlanned = crewSessions.filter((s) => s.status !== 'skipped').length;
  const crewCompleted = crewSessions.filter((s) => s.status === 'completed').length;

  const missedOrMoved = crewSessions.filter(
    (s) => s.status === 'skipped' || s.status === 'rescheduled'
  ).length;

  let mostConsistent: { name: string; count: number } | null = null;
  let bestCount = 0;
  for (const member of members) {
    const count = getWeeklyCompletedCount(state, member.id);
    if (count > bestCount) {
      bestCount = count;
      mostConsistent = { name: member.first_name, count };
    }
  }

  const needsEncouragement = members.filter((m) => {
    if (m.id === userId) return false;
    const status = getMemberStatus(state, m.id);
    const completed = getWeeklyCompletedCount(state, m.id);
    return status === 'needs_attention' || status === 'catching_up' || completed === 0;
  });

  const stationScoresThisWeek = state.stationScores.filter(
    (s) => isThisWeek(s.recorded_at)
  ).length;

  let recommendation = 'Keep your current rhythm — consistency beats perfection.';
  if (userCompleted < userPlanned) {
    recommendation = 'You have open sessions this week. Complete or reschedule them so your Crew stays aligned.';
  } else if (userCompleted >= userPlanned && userPlanned > 0) {
    recommendation = 'Strong week. Consider adding one station score before planning next week.';
  } else if (crewCompleted < crewPlanned * 0.5) {
    recommendation = 'Your Crew is behind on the plan. Send encouragement and lock in next week together.';
  } else if (needsEncouragement.length > 0) {
    recommendation = `Check in with ${needsEncouragement.map((m) => m.first_name).join(' and ')} — a nudge goes a long way.`;
  }

  return {
    weekLabel,
    userPlanned,
    userCompleted,
    crewPlanned,
    crewCompleted,
    missedOrMoved,
    mostConsistent,
    needsEncouragement,
    stationScoresThisWeek,
    recommendation,
  };
}
