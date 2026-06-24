import type { AppDataSnapshot } from '@/types/appData';
import { getSessionsForWeek } from '@/lib/crew/helpers';
import { getActiveSoloCycle } from '@/lib/solo/helpers';
import type { EventFormat, PlannedSession, WorkoutType } from '@/types';
import { WORKOUT_TYPE_LABELS } from '@/types';
import { addWeeks, formatDateKey, getWeekDays, parseDateKey } from '@/lib/utils';
import { isHybridFormat, isRunningFormat } from '@/lib/onboarding/eventCapabilities';

export const QUICK_ADD_TYPES: WorkoutType[] = ['run', 'strength', 'hybrid_conditioning', 'recovery'];

export function getQuickAddTypesForFormat(format?: EventFormat): WorkoutType[] {
  if (isRunningFormat(format)) {
    return ['run', 'strength', 'recovery', 'mobility'];
  }
  if (isHybridFormat(format)) {
    return ['run', 'strength', 'hybrid_conditioning', 'recovery', 'row', 'ski_erg', 'wall_balls'];
  }
  return QUICK_ADD_TYPES;
}

export const PRIMARY_WORKOUT_TYPES: WorkoutType[] = [
  'run',
  'strength',
  'hybrid_conditioning',
  'recovery',
  'mobility',
];

export const MORE_WORKOUT_TYPES: WorkoutType[] = [
  'ski_erg',
  'sled_push',
  'sled_pull',
  'row',
  'farmers_carry',
  'sandbag_lunges',
  'burpee_broad_jumps',
  'wall_balls',
  'other',
];

export const DISTANCE_WORKOUT_TYPES: WorkoutType[] = ['run', 'hybrid_conditioning', 'row', 'ski_erg'];

const SHORT_WORKOUT_LABELS: Partial<Record<WorkoutType, string>> = {
  hybrid_conditioning: 'Hybrid',
};

export function getWorkoutTypeLabel(type: WorkoutType): string {
  return SHORT_WORKOUT_LABELS[type] ?? WORKOUT_TYPE_LABELS[type];
}

export function getWeeklyCommitmentTarget(state: AppDataSnapshot, userId: string): number {
  const commitment = state.commitments.find((c) => c.profile_id === userId);
  if (commitment?.weekly_target_sessions) return commitment.weekly_target_sessions;
  const soloCycle = getActiveSoloCycle(state);
  if (soloCycle?.training_days_per_week) return soloCycle.training_days_per_week;
  return 4;
}

export function countActivePlannedSessions(sessions: PlannedSession[]): number {
  return sessions.filter((s) => s.status === 'planned' || s.status === 'completed' || s.status === 'rescheduled')
    .length;
}

export function getPlanningProgress(planned: number, target: number): number {
  if (target <= 0) return 0;
  return Math.min(100, Math.round((planned / target) * 100));
}

export function getSummaryHeadline(planned: number, target: number): string {
  return `${planned} of ${target} sessions planned`;
}

export function getSummarySupportingText(
  planned: number,
  target: number,
  isSolo: boolean
): string {
  if (planned === 0) {
    return isSolo
      ? 'Make the week clear before it gets busy.'
      : 'Add your anchor sessions first. Your Crew will see the plan as you build it.';
  }
  if (planned >= target) {
    if (planned > target) {
      return 'You are planning above your weekly commitment.';
    }
    return 'Your week is planned. Now follow through.';
  }
  const remaining = target - planned;
  const sessionWord = remaining === 1 ? 'session' : 'sessions';
  return `${remaining === 1 ? 'One' : remaining === 2 ? 'Two' : remaining} more ${sessionWord} to lock in your week.`;
}

export function getDefaultWorkoutTitle(type: WorkoutType): string {
  return WORKOUT_TYPE_LABELS[type];
}

export function formatFullDayLabel(dateKey: string): string {
  return parseDateKey(dateKey).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function getWeekdayName(dateKey: string): string {
  return parseDateKey(dateKey).toLocaleDateString('en-US', { weekday: 'long' });
}

export function getAddToPlanLabel(dateKey: string): string {
  return `Add to ${getWeekdayName(dateKey)}`;
}

export function hasPreviousWeekSessions(
  state: AppDataSnapshot,
  userId: string,
  weekStart: Date
): boolean {
  const prevStart = addWeeks(weekStart, -1);
  const sessions = getSessionsForWeek(state, prevStart, userId);
  return sessions.some((s) => s.status !== 'skipped');
}

export function getPreviousWeekCopyableSessions(
  state: AppDataSnapshot,
  userId: string,
  weekStart: Date
): PlannedSession[] {
  const prevStart = addWeeks(weekStart, -1);
  return getSessionsForWeek(state, prevStart, userId).filter((s) => s.status !== 'skipped');
}

export function getCopyConflictDates(
  state: AppDataSnapshot,
  userId: string,
  weekStart: Date
): string[] {
  const prevSessions = getPreviousWeekCopyableSessions(state, userId, weekStart);
  if (prevSessions.length === 0) return [];

  const prevStart = addWeeks(weekStart, -1);
  const prevDays = getWeekDays(prevStart);
  const currentDays = getWeekDays(weekStart);
  const currentSessions = getSessionsForWeek(state, weekStart, userId).filter(
    (s) => s.status === 'planned' || s.status === 'completed' || s.status === 'rescheduled'
  );

  const conflictDates = new Set<string>();
  for (const session of prevSessions) {
    const prevIndex = prevDays.findIndex((d) => formatDateKey(d) === session.scheduled_date);
    if (prevIndex < 0) continue;
    const targetDate = formatDateKey(currentDays[prevIndex]);
    if (currentSessions.some((s) => s.scheduled_date === targetDate)) {
      conflictDates.add(targetDate);
    }
  }
  return Array.from(conflictDates);
}
