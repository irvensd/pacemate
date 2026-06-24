import type { PlannedSession, WorkoutBlock } from '@/types';
import { formatDateKey, generateId, getMondayWeekStart, getWeekDays } from '@/lib/utils';
import type { ParsedDay, ParsedPlan, ParsedSession } from './types';

function mapBlocks(session: ParsedSession): WorkoutBlock[] {
  if (session.blocks.length === 0) return [];
  return session.blocks.map((b) => ({
    kind: b.kind,
    title: b.title ?? null,
    items: b.items,
  }));
}

function sessionToPlanned(
  parsed: ParsedSession,
  scheduledDate: string,
  ctx: {
    profileId: string;
    soloCycleId: string;
    weeklyPlanId: string;
    preferredTime?: string | null;
    rawText: string;
  }
): PlannedSession {
  const now = new Date().toISOString();
  const blocks = mapBlocks(parsed);
  const note = parsed.notes.length > 0 ? parsed.notes.join('\n') : null;

  return {
    id: generateId(),
    profile_id: ctx.profileId,
    crew_id: null,
    solo_race_prep_cycle_id: ctx.soloCycleId,
    weekly_plan_id: ctx.weeklyPlanId,
    title: parsed.title,
    workout_type: parsed.workoutType,
    scheduled_date: scheduledDate,
    scheduled_time: ctx.preferredTime ?? null,
    target_duration_minutes: parsed.durationMinutes ?? null,
    target_distance_meters: null,
    target_station: null,
    note,
    visibility: 'private',
    status: 'planned',
    completed_workout_id: null,
    skip_reason: null,
    plan_origin: 'imported',
    category_label: parsed.categoryLabel ?? null,
    focus: parsed.categoryLabel ?? null,
    workout_blocks: blocks.length > 0 ? blocks : null,
    original_plan_text: parsed.originalText || ctx.rawText,
    created_at: now,
    updated_at: now,
  };
}

function dateForDayOfWeek(dayOfWeek: number, weekStart: Date): string {
  const weekDays = getWeekDays(weekStart);
  return formatDateKey(weekDays[dayOfWeek]);
}

export function mapParsedPlanToSessions(
  plan: ParsedPlan,
  ctx: {
    profileId: string;
    soloCycleId: string;
    weeklyPlanId: string;
    preferredTime?: string | null;
    weekStart?: Date;
  }
): PlannedSession[] {
  const weekStart = ctx.weekStart ?? getMondayWeekStart();
  const sessions: PlannedSession[] = [];

  for (const day of plan.days) {
    const dateKey = dateForDayOfWeek(day.dayOfWeek, weekStart);
    for (const parsed of day.sessions) {
      sessions.push(
        sessionToPlanned(parsed, dateKey, {
          ...ctx,
          rawText: plan.rawText,
        })
      );
    }
  }

  const fallbackDate = formatDateKey(weekStart);
  for (const parsed of plan.unscheduled) {
    sessions.push(
      sessionToPlanned(parsed, fallbackDate, {
        ...ctx,
        rawText: plan.rawText,
      })
    );
  }

  return sessions;
}

export function countParsedSessions(plan: ParsedPlan): number {
  return plan.days.reduce((n, d) => n + d.sessions.length, 0) + plan.unscheduled.length;
}

export function summarizeParsedDays(plan: ParsedPlan): ParsedDay[] {
  return plan.days.filter((d) => d.sessions.length > 0);
}
