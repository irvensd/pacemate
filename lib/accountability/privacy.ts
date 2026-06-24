import type { BuddyVisibleSessionSummary, PlannedSession } from '@/types';

const PRIVATE_FIELDS = [
  'note',
  'target_duration_minutes',
  'target_distance_meters',
  'perceived_effort',
  'instructions',
  'workout_blocks',
  'original_plan_text',
] as const;

export function getBuddyVisibleSessionSummary(session: PlannedSession): BuddyVisibleSessionSummary {
  return {
    sessionId: session.id,
    title: session.title,
    scheduledDate: session.scheduled_date,
    scheduledTime: session.scheduled_time,
    status: session.status,
    workoutType: session.workout_type,
  };
}

export function buddySummaryExcludesPrivateFields(summary: BuddyVisibleSessionSummary): boolean {
  const record = summary as unknown as Record<string, unknown>;
  return !PRIVATE_FIELDS.some((field) => field in record && record[field] != null);
}
