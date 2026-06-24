import type { PlannedSession } from '@/types';

export function normalizePlannedSession(session: PlannedSession): PlannedSession {
  return {
    ...session,
    workout_blocks: session.workout_blocks ?? null,
    category_label: session.category_label ?? null,
    focus: session.focus ?? null,
    equipment_label: session.equipment_label ?? null,
    original_plan_text: session.original_plan_text ?? null,
  };
}

export function getSessionBlockCount(session: PlannedSession): number {
  if (session.workout_blocks?.length) return session.workout_blocks.length;
  if (session.instructions) {
    let count = 0;
    if (session.instructions.warmUp) count += 1;
    if (session.instructions.mainSet) count += 1;
    if (session.instructions.coolDown) count += 1;
    return count;
  }
  return 0;
}

export function getSessionSubtitle(session: PlannedSession): string {
  const parts: string[] = [];
  if (session.target_duration_minutes) parts.push(`${session.target_duration_minutes} min`);
  if (session.category_label) parts.push(session.category_label);
  else if (session.intensity) parts.push(session.intensity);
  const blocks = getSessionBlockCount(session);
  if (blocks > 0) parts.push(`${blocks} workout block${blocks === 1 ? '' : 's'}`);
  return parts.join(' · ');
}
