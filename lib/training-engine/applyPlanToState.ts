import type { AppDataSnapshot } from '@/types/appData';
import type { PlanGeneratorOutput } from '@/lib/training-engine/planTypes';
import {
  createWeeklyPlanForGenerated,
  sessionsToPlannedSessions,
} from '@/lib/training-engine/planGenerator';
import { formatDateKey, getMondayWeekStart } from '@/lib/utils';

export function applyGeneratedPlanToState(
  state: AppDataSnapshot,
  output: PlanGeneratorOutput,
  ctx: {
    profileId: string;
    soloCycleId: string;
    preferredTime?: string;
  }
): AppDataSnapshot {
  const weekStart = getMondayWeekStart();
  const weekKey = formatDateKey(weekStart);
  const weekPlan = output.planWeeks[0];
  const weeklyPlan = createWeeklyPlanForGenerated(
    ctx.profileId,
    ctx.soloCycleId,
    weekKey,
    output.trainingProfile.weekly_training_days
  );

  const weekSessions = output.sessions.filter((s) => {
    const d = new Date(s.scheduledDate);
    return s.scheduledDate >= weekKey && s.scheduledDate < formatDateKey(new Date(weekStart.getTime() + 7 * 86400000));
  });

  const plannedSessions = sessionsToPlannedSessions(weekSessions, {
    profileId: ctx.profileId,
    crewId: null,
    soloCycleId: ctx.soloCycleId,
    weeklyPlanId: weeklyPlan.id,
    trainingPlanId: output.trainingPlan.id,
    trainingPlanWeekId: weekPlan?.id ?? output.planWeeks[0]?.id ?? '',
    preferredTime: ctx.preferredTime,
  });

  return {
    ...state,
    plannedSessions: [...state.plannedSessions, ...plannedSessions],
  };
}
