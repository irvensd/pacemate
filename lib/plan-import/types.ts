import type { WorkoutBlockKind, WorkoutType } from '@/types';

export interface ParseWarning {
  line: number;
  message: string;
}

export interface ParsedBlock {
  kind: WorkoutBlockKind;
  title?: string;
  items: string[];
}

export interface ParsedSession {
  title: string;
  categoryLabel?: string;
  durationMinutes?: number;
  blocks: ParsedBlock[];
  notes: string[];
  workoutType: WorkoutType;
  originalText: string;
}

export interface ParsedDay {
  dayOfWeek: number;
  dayLabel: string;
  sessions: ParsedSession[];
}

export interface ParsedPlan {
  days: ParsedDay[];
  unscheduled: ParsedSession[];
  warnings: ParseWarning[];
  rawText: string;
}
