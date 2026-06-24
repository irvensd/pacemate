import { mapParsedPlanToSessions } from './mapToPlannedSessions';
import type { ParsedPlan } from './types';
import { createWeeklyPlanForGenerated } from '@/lib/training-engine/planGenerator';
import { formatDateKey, getMondayWeekStart } from '@/lib/utils';
import { insertSessions, insertWeeklyPlan } from '@/lib/supabase/repositories/sessionsRepository';

export async function persistImportedPlan(
  plan: ParsedPlan,
  ctx: {
    profileId: string;
    soloCycleId: string;
    preferredTime?: string | null;
  }
): Promise<void> {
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

  await insertWeeklyPlan(weeklyPlan);
  await insertSessions(plannedSessions);
}
