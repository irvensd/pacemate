import type { AdaptationInput, AdaptationResult } from './planTypes';

export function computeWeeklyAdaptation(input: AdaptationInput): AdaptationResult {
  const completionRate =
    input.plannedCount > 0 ? input.completedCount / input.plannedCount : 0;

  if (input.injuryOrPainSkip) {
    return {
      shouldProgress: false,
      shouldMaintain: false,
      shouldSimplify: true,
      pauseProgression: true,
      summary: 'Your plan changed this week',
      explanation:
        'Your plan is paused from progression. Adjust manually or consult a qualified professional before resuming harder sessions.',
      unchanged: 'Completed workouts and logged data remain in your history.',
    };
  }

  if (completionRate < 0.5) {
    return {
      shouldProgress: false,
      shouldMaintain: false,
      shouldSimplify: true,
      pauseProgression: true,
      summary: 'Your plan changed this week',
      explanation:
        'Last week completion was below 50%. Veyrivo simplified upcoming sessions and removed lower-priority work — no catch-up overload.',
      unchanged: 'Essential sessions and your race date focus stay the same.',
    };
  }

  if (input.highRpeCount >= 2) {
    return {
      shouldProgress: false,
      shouldMaintain: true,
      shouldSimplify: false,
      pauseProgression: false,
      summary: 'Your plan changed this week',
      explanation:
        'Recent effort scores were high. This week keeps intensity steady and preserves easy aerobic and recovery work.',
      unchanged: 'Session count and race timeline are unchanged.',
    };
  }

  if (completionRate >= 0.8) {
    return {
      shouldProgress: true,
      shouldMaintain: false,
      shouldSimplify: false,
      pauseProgression: false,
      summary: 'Your plan changed this week',
      explanation: 'Strong completion last week. Veyrivo progressed controlled session demand where appropriate.',
      unchanged: 'Recovery days and rest structure stay the same.',
    };
  }

  return {
    shouldProgress: false,
    shouldMaintain: true,
    shouldSimplify: false,
    pauseProgression: false,
    summary: 'Your plan changed this week',
    explanation:
      'Completion was moderate. Veyrivo maintained workload without increasing difficulty.',
    unchanged: 'Your phase and essential session structure stay the same.',
  };
}

export const ADAPTATION_FREQUENCY = 'weekly';
