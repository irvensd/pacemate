import type { EventFormat } from '@/types';
import type { WeeklyTemplateSlot } from '@/lib/training-engine/planTypes';
import { WEEKLY_TEMPLATES, WEEK_ONE_TEMPLATE_IDS } from '@/lib/training-engine/weeklyTemplateEngine';
import { WORKOUT_LIBRARY, getWorkoutTemplate as getHybridTemplate } from '@/lib/training-engine/workoutLibrary';
import {
  RUNNING_10K_WEEK_ONE,
  RUNNING_5K_WEEK_ONE,
  RUNNING_WORKOUT_TEMPLATES,
} from './running/common';
import type { WorkoutTemplate } from '@/types';

const RUNNING_WEEKLY_TEMPLATES: Record<3 | 4 | 5 | 6, WeeklyTemplateSlot[]> = {
  3: [
    { slot: 'quality_run', categories: ['running'], intensity: 'hard' },
    { slot: 'strength', categories: ['strength'], intensity: 'moderate' },
    { slot: 'long_run', categories: ['running'], intensity: 'moderate' },
  ],
  4: [
    { slot: 'easy_run', categories: ['running'], intensity: 'easy' },
    { slot: 'quality_run', categories: ['running'], intensity: 'hard' },
    { slot: 'strength', categories: ['strength'], intensity: 'moderate' },
    { slot: 'long_run', categories: ['running'], intensity: 'moderate' },
  ],
  5: [
    { slot: 'easy_run', categories: ['running'], intensity: 'easy' },
    { slot: 'quality_run', categories: ['running'], intensity: 'hard' },
    { slot: 'strength', categories: ['strength'], intensity: 'moderate' },
    { slot: 'tempo', categories: ['running'], intensity: 'hard' },
    { slot: 'long_run', categories: ['running'], intensity: 'moderate' },
  ],
  6: [
    { slot: 'easy_run', categories: ['running'], intensity: 'easy' },
    { slot: 'quality_run', categories: ['running'], intensity: 'hard' },
    { slot: 'strength', categories: ['strength'], intensity: 'moderate' },
    { slot: 'tempo', categories: ['running'], intensity: 'hard' },
    { slot: 'long_run', categories: ['running'], intensity: 'moderate' },
    { slot: 'recovery', categories: ['recovery'], intensity: 'easy' },
  ],
};

export function isRunningEventFormat(format?: EventFormat): boolean {
  return format === 'race_5k' || format === 'race_10k';
}

export function getTemplateLibrary(eventFormat?: EventFormat): WorkoutTemplate[] {
  if (isRunningEventFormat(eventFormat)) {
    return [...RUNNING_WORKOUT_TEMPLATES, ...WORKOUT_LIBRARY.filter((t) => t.category === 'running' || t.category === 'strength' || t.category === 'recovery')];
  }
  return WORKOUT_LIBRARY;
}

export function getWeeklyTemplateSlots(
  eventFormat: EventFormat | undefined,
  trainingDays: 3 | 4 | 5 | 6
): WeeklyTemplateSlot[] {
  if (isRunningEventFormat(eventFormat)) {
    return RUNNING_WEEKLY_TEMPLATES[trainingDays];
  }
  return WEEKLY_TEMPLATES[trainingDays];
}

export function getWeekOneTemplateIds(
  eventFormat: EventFormat | undefined,
  trainingDays: 3 | 4 | 5 | 6
): string[] {
  if (eventFormat === 'race_5k') return RUNNING_5K_WEEK_ONE[trainingDays];
  if (eventFormat === 'race_10k') return RUNNING_10K_WEEK_ONE[trainingDays];
  return WEEK_ONE_TEMPLATE_IDS[trainingDays];
}

export function getRaceStandardId(eventFormat?: EventFormat): string {
  if (eventFormat === 'race_5k') return 'running_5k_standard';
  if (eventFormat === 'race_10k') return 'running_10k_standard';
  return 'hybrid_standard_2025_26';
}

export function getWorkoutTemplateFromLibrary(
  templateId: string,
  eventFormat?: EventFormat
): WorkoutTemplate | undefined {
  const running = RUNNING_WORKOUT_TEMPLATES.find((t) => t.id === templateId);
  if (running) return running;
  return getHybridTemplate(templateId);
}

export function isRunningGeneratedSession(eventFormat?: EventFormat): boolean {
  return isRunningEventFormat(eventFormat);
}
