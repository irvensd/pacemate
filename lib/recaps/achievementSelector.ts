import type {
  AccountabilitySummary,
  AnnualRecapBiggestWinType,
  EventsSummary,
  ProgressSummary,
} from '@/types';

export interface BiggestWinSelection {
  type: AnnualRecapBiggestWinType;
  headline: string;
  detail: string;
  value: Record<string, unknown>;
}

export function selectBiggestWin(params: {
  totalCompletedSessions: number;
  longestStreakDays: number;
  strongestMonth: string | null;
  strongestMonthCount: number;
  eventsSummary: EventsSummary;
  progressSummary: ProgressSummary;
  accountabilitySummary: AccountabilitySummary;
}): BiggestWinSelection {
  const candidates: { priority: number; win: BiggestWinSelection }[] = [];

  if (params.eventsSummary.races.some((r) => r.cycleCompleted)) {
    const race = params.eventsSummary.races.find((r) => r.cycleCompleted)!;
    candidates.push({
      priority: 1,
      win: {
        type: 'first_completed_race',
        headline: race.eventName,
        detail: race.finishTimeSeconds
          ? `Finished in ${formatFinishTime(race.finishTimeSeconds)}`
          : 'Your first race prep cycle completed',
        value: { eventName: race.eventName, finishTimeSeconds: race.finishTimeSeconds },
      },
    });
  }

  if (params.progressSummary.items.length > 0) {
    const station = params.progressSummary.items.find((i) => i.metric === 'wall_balls');
    if (station) {
      candidates.push({
        priority: 2,
        win: {
          type: 'station_improvement',
          headline: station.deltaLabel ?? station.label,
          detail: station.label,
          value: { from: station.fromValue, to: station.toValue },
        },
      });
    }
    const pace = params.progressSummary.items.find((i) => i.metric === 'run_pace');
    if (pace?.deltaLabel?.includes('faster')) {
      candidates.push({
        priority: 3,
        win: {
          type: 'running_improvement',
          headline: pace.deltaLabel,
          detail: 'Running pace improvement',
          value: { from: pace.fromValue, to: pace.toValue },
        },
      });
    }
  }

  if (params.longestStreakDays >= 7) {
    candidates.push({
      priority: 4,
      win: {
        type: 'longest_streak',
        headline: `${params.longestStreakDays}-day consistency streak`,
        detail: 'Longest streak this year',
        value: { days: params.longestStreakDays },
      },
    });
  }

  if (params.strongestMonth && params.strongestMonthCount >= 5) {
    candidates.push({
      priority: 5,
      win: {
        type: 'highest_training_month',
        headline: `${params.strongestMonth} was your strongest month`,
        detail: `${params.strongestMonthCount} sessions completed`,
        value: { month: params.strongestMonth, count: params.strongestMonthCount },
      },
    });
  }

  if (params.accountabilitySummary.accountabilityWorkoutsCompleted >= 5) {
    candidates.push({
      priority: 6,
      win: {
        type: 'accountability_sessions',
        headline: `${params.accountabilitySummary.accountabilityWorkoutsCompleted} accountability sessions`,
        detail: params.accountabilitySummary.mostActiveBuddyName
          ? `With ${params.accountabilitySummary.mostActiveBuddyName}`
          : 'Training with support',
        value: {
          count: params.accountabilitySummary.accountabilityWorkoutsCompleted,
          buddy: params.accountabilitySummary.mostActiveBuddyName,
        },
      },
    });
  }

  if (params.eventsSummary.cyclesCompleted >= 1) {
    candidates.push({
      priority: 7,
      win: {
        type: 'completed_plan_cycle',
        headline: `${params.eventsSummary.cyclesCompleted} plan cycle${params.eventsSummary.cyclesCompleted === 1 ? '' : 's'} completed`,
        detail: 'Race prep built and finished',
        value: { cycles: params.eventsSummary.cyclesCompleted },
      },
    });
  }

  if (params.totalCompletedSessions >= 1) {
    candidates.push({
      priority: 99,
      win: {
        type: 'total_sessions',
        headline: `${params.totalCompletedSessions} sessions completed this year`,
        detail: 'Consistency compounds',
        value: { count: params.totalCompletedSessions },
      },
    });
  }

  candidates.sort((a, b) => a.priority - b.priority);
  return (
    candidates[0]?.win ?? {
      type: 'total_sessions',
      headline: 'You started building the habit',
      detail: 'Every session counts',
      value: { count: 0 },
    }
  );
}

function formatFinishTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function buildNextYearRecommendation(params: {
  totalCompletedSessions: number;
  completionRate: number;
  athleteFocus: 'running' | 'hybrid' | 'general';
  progressSummary: ProgressSummary;
  eventsSummary: EventsSummary;
}): string {
  if (params.eventsSummary.races.some((r) => r.cycleCompleted)) {
    return 'You completed your first race cycle. Next: train toward a new PR.';
  }
  if (params.athleteFocus === 'running' && params.progressSummary.hasMeasurableProgress) {
    return 'You built endurance. Next: improve running under fatigue.';
  }
  if (params.completionRate >= 0.6 && params.totalCompletedSessions >= 20) {
    return 'Your consistency is building. Next: turn 3 sessions per week into 4.';
  }
  if (params.athleteFocus === 'hybrid') {
    return 'You logged hybrid work. Next: stack one more station-focused session each week.';
  }
  return 'Keep showing up. Next: lock in a weekly rhythm you can repeat.';
}
