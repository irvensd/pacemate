import type { ProFeature, SubscriptionPlan } from '@/types';
import { FREE_MEMBER_LIMIT, PRO_MEMBER_LIMIT } from '@/types';

const PRO_ONLY: ProFeature[] = [
  'advanced_strategy',
  'station_splits',
  'readiness_score',
  'station_trends',
  'race_day_plan',
  'strategy_summary',
  'weekly_review_advanced',
  'crew_extended',
  'full_history',
  'race_cycles',
  'pro_insights',
  'advanced_calendar_filters',
  'race_strategy_summary_share',
  'generated_plan_full',
  'plan_adaptation',
  'plan_regenerate_week',
  'equipment_substitutions',
  'detailed_session_instructions',
];

export function isProPlan(plan: SubscriptionPlan): boolean {
  return plan === 'pro';
}

export function hasFeature(plan: SubscriptionPlan, feature: ProFeature): boolean {
  if (isProPlan(plan)) return true;
  return !PRO_ONLY.includes(feature);
}

/** First race is always allowed; additional cycles require Pro. */
export function canAddAnotherRaceCycle(
  plan: SubscriptionPlan,
  existingCycleCount: number
): boolean {
  if (existingCycleCount === 0) return true;
  return hasFeature(plan, 'race_cycles');
}

export function canSwitchRaceCycles(
  plan: SubscriptionPlan,
  cycleCount: number
): boolean {
  return cycleCount > 1 && hasFeature(plan, 'race_cycles');
}

export function getMemberLimit(plan: SubscriptionPlan): number {
  return isProPlan(plan) ? PRO_MEMBER_LIMIT : FREE_MEMBER_LIMIT;
}

export function canInviteMoreMembers(
  plan: SubscriptionPlan,
  currentMemberCount: number
): boolean {
  return currentMemberCount < getMemberLimit(plan);
}

export const FEATURE_COPY: Partial<
  Record<ProFeature, { title: string; description: string }>
> = {
  advanced_strategy: {
    title: 'Advanced Race Strategy',
    description: 'Turn training data into a race-day plan.',
  },
  station_splits: {
    title: 'Station Split Recommendations',
    description: 'Unlock station splits, partner readiness, and a complete race strategy.',
  },
  readiness_score: {
    title: 'Partner Readiness Score',
    description: 'See how prepared your Race Partner pair is for race day.',
  },
  station_trends: {
    title: 'Station Trends',
    description: 'Detailed performance history and trend analysis per station.',
  },
  race_day_plan: {
    title: 'Race Day Plan',
    description: 'Full fueling, gear, warmup, and handoff notes for race day.',
  },
  weekly_review_advanced: {
    title: 'Advanced Weekly Review',
    description: 'Crew consistency rankings, trends, and next-week readiness forecast.',
  },
  crew_extended: {
    title: 'Extended Crew',
    description: 'Invite up to 12 members to train and stay accountable together.',
  },
  full_history: {
    title: 'Full Training History',
    description: 'Access your complete training history and performance trends.',
  },
  race_cycles: {
    title: 'Unlimited Race Cycles',
    description: 'Prepare for multiple races without losing your data.',
  },
  pro_insights: {
    title: 'Pro Insights',
    description: 'Advanced readiness insights based on your Crew training data.',
  },
  generated_plan_full: {
    title: 'Full Race-Prep Block',
    description: 'Unlock your complete generated plan through race day.',
  },
  plan_adaptation: {
    title: 'Weekly Plan Adaptation',
    description: 'Veyrivo adjusts your plan based on completed sessions and effort.',
  },
  detailed_session_instructions: {
    title: 'Detailed Session Instructions',
    description: 'Warm-up, main set, cool-down, and purpose for every session.',
  },
};

export { PRO_ONLY };
