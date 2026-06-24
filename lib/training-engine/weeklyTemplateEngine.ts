import type { WeeklyTemplateSlot } from './planTypes';

export const WEEKLY_TEMPLATES: Record<3 | 4 | 5 | 6, WeeklyTemplateSlot[]> = {
  3: [
    { slot: 'quality_run', categories: ['running'], intensity: 'hard' },
    { slot: 'strength_station', categories: ['strength', 'station_capacity'], intensity: 'moderate' },
    { slot: 'hybrid_sim', categories: ['hybrid'], intensity: 'hard' },
  ],
  4: [
    { slot: 'easy_run', categories: ['running'], intensity: 'easy' },
    { slot: 'quality_run', categories: ['running'], intensity: 'hard' },
    { slot: 'strength_station', categories: ['strength', 'station_capacity'], intensity: 'moderate' },
    { slot: 'hybrid_sim', categories: ['hybrid'], intensity: 'hard' },
  ],
  5: [
    { slot: 'easy_run', categories: ['running'], intensity: 'easy' },
    { slot: 'quality_run', categories: ['running'], intensity: 'hard' },
    { slot: 'strength', categories: ['strength'], intensity: 'moderate' },
    { slot: 'station_hybrid', categories: ['station_capacity', 'hybrid'], intensity: 'moderate' },
    { slot: 'long_run_sim', categories: ['running', 'hybrid'], intensity: 'moderate' },
  ],
  6: [
    { slot: 'easy_run', categories: ['running'], intensity: 'easy' },
    { slot: 'quality_run', categories: ['running'], intensity: 'hard' },
    { slot: 'strength', categories: ['strength'], intensity: 'moderate' },
    { slot: 'station', categories: ['station_capacity'], intensity: 'moderate' },
    { slot: 'hybrid', categories: ['hybrid'], intensity: 'hard' },
    { slot: 'recovery', categories: ['recovery'], intensity: 'easy' },
  ],
};

/** Default template picks for week 1 demo / foundation phase */
export const WEEK_ONE_TEMPLATE_IDS: Record<3 | 4 | 5 | 6, string[]> = {
  3: ['run-threshold-intervals', 'strength-wall-ball-endurance', 'hybrid-partial-sim'],
  4: ['strength-wall-ball-endurance', 'run-threshold-intervals', 'run-compromised', 'hybrid-aerobic'],
  5: ['run-easy-aerobic', 'run-threshold-intervals', 'strength-lower', 'station-ski-erg', 'hybrid-aerobic'],
  6: [
    'run-easy-aerobic',
    'run-threshold-intervals',
    'strength-lower',
    'station-wall-ball-volume',
    'hybrid-run-ski',
    'recovery-mobility',
  ],
};

export function getTrainingDayIndices(
  daysPerWeek: 3 | 4 | 5 | 6,
  preferredDays: number[],
  restDay: number
): number[] {
  const sorted = [...preferredDays].sort((a, b) => a - b);
  if (sorted.length >= daysPerWeek) {
    return sorted.filter((d) => d !== restDay).slice(0, daysPerWeek);
  }
  const defaults: Record<number, number[]> = {
    3: [1, 3, 5],
    4: [1, 2, 4, 6],
    5: [1, 2, 3, 5, 6],
    6: [1, 2, 3, 4, 5, 6],
  };
  return (defaults[daysPerWeek] ?? defaults[4]).filter((d) => d !== restDay).slice(0, daysPerWeek);
}

export function avoidBackToBackHard(slots: WeeklyTemplateSlot[]): WeeklyTemplateSlot[] {
  const result = [...slots];
  for (let i = 1; i < result.length; i++) {
    if (result[i - 1].intensity === 'hard' && result[i].intensity === 'hard') {
      result[i] = { ...result[i], intensity: 'moderate' };
    }
  }
  return result;
}

export function reduceDemandForHistory(
  slots: WeeklyTemplateSlot[],
  frequency: import('@/types').TrainingFrequencyBand
): WeeklyTemplateSlot[] {
  if (frequency === '0_1' || frequency === '2_3') {
    return slots.map((s) =>
      s.intensity === 'hard' ? { ...s, intensity: 'moderate' as const } : s
    );
  }
  return slots;
}
