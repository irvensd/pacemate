import type { GoalContextResult } from './planTypes';

export function computeGoalContext(
  targetSeconds: number | null,
  projectedSeconds: number | null
): GoalContextResult {
  if (!targetSeconds) {
    return {
      label: 'Foundation first',
      description:
        'This plan is built to move you toward race readiness based on your current data, training availability, and completed sessions.',
      category: 'foundation_first',
      showTargetGap: false,
    };
  }

  if (!projectedSeconds) {
    return {
      label: 'Need more baseline data',
      description:
        'Complete baseline sessions to estimate your current race readiness.',
      category: 'need_baseline',
      showTargetGap: false,
    };
  }

  const gapPercent = ((projectedSeconds - targetSeconds) / projectedSeconds) * 100;

  if (gapPercent <= 5) {
    return {
      label: 'Refinement target',
      description:
        'Your current data suggests a close target. This plan focuses on sharpening race execution.',
      category: 'refinement',
      showTargetGap: true,
    };
  }
  if (gapPercent <= 12) {
    return {
      label: 'Progressive target',
      description:
        'This plan is built to move you toward your target based on your current data, training availability, and completed sessions.',
      category: 'progressive',
      showTargetGap: true,
    };
  }
  if (gapPercent <= 20) {
    return {
      label: 'Stretch target',
      description:
        'Your target is ambitious relative to current projections. Veyrivo will prioritize sustainable progress.',
      category: 'stretch',
      showTargetGap: true,
    };
  }
  return {
    label: 'Long-term target',
    description:
      'Your target requires sustained development. This plan builds capacity without unsafe workload jumps.',
    category: 'long_term',
    showTargetGap: true,
  };
}

export const GOAL_CONTEXT_DISCLAIMER =
  'This plan is built to move you toward your target based on your current data, training availability, and completed sessions.';

export const NO_GUARANTEE_COPY =
  'Veyrivo does not guarantee any finish time. Target time is context, not a promise.';
