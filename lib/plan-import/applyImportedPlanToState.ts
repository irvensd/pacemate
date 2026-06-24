import type { AppDataSnapshot } from '@/types/appData';
import { createWeeklyPlanForGenerated } from '@/lib/training-engine/planGenerator';
import { formatDateKey, getMondayWeekStart } from '@/lib/utils';
import { mapParsedPlanToSessions } from './mapToPlannedSessions';
import type { ParsedPlan } from './types';

export function applyImportedPlanToState(
  state: AppDataSnapshot,
  plan: ParsedPlan,
  ctx: {
    profileId: string;
    soloCycleId: string;
    preferredTime?: string | null;
  }
): AppDataSnapshot {
  const weekStart = getMondayWeekStart();
  const weekKey = formatDateKey(weekStart);
  const sessionCount = plan.days.reduce((n, d) => n + d.sessions.length, 0) + plan.unscheduled.length;
  const weeklyPlan = createWeeklyPlanForGenerated(
    ctx.profileId,
    ctx.soloCycleId,
    weekKey,
    Math.max(sessionCount, 3)
  );

  const plannedSessions = mapParsedPlanToSessions(plan, {
    profileId: ctx.profileId,
    soloCycleId: ctx.soloCycleId,
    weeklyPlanId: weeklyPlan.id,
    preferredTime: ctx.preferredTime,
    weekStart,
  });

  return {
    ...state,
    plannedSessions: [...state.plannedSessions, ...plannedSessions],
  };
}
