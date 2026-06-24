import type { BaselineAssessment, Workout } from '@/types';
import type { ProjectionResult } from './planTypes';
import { countBaselineCoverage } from './baselineEngine';
import { isThisWeek } from '@/lib/utils';

export function computeProjection(
  baselines: BaselineAssessment[],
  workouts: Workout[],
  priorRaceSeconds: number | null
): ProjectionResult {
  const { running, stations } = countBaselineCoverage(baselines);
  const completedWeeks = countCompletedTrainingWeeks(workouts);

  const hasRunning = running >= 1;
  const hasStations = stations >= 3;
  const hasHistory = completedWeeks >= 2 || priorRaceSeconds !== null;

  if (!hasRunning || !hasStations || !hasHistory) {
    return {
      available: false,
      seconds: null,
      confidence: null,
      message:
        'Complete baseline sessions and log two weeks of training for a more useful estimate.',
    };
  }

  // Conservative heuristic — not clinical precision
  let base = priorRaceSeconds ?? 5400;
  if (baselines.find((b) => b.metric_type === 'run_5k_seconds')) {
    const fiveK = baselines.find((b) => b.metric_type === 'run_5k_seconds')!.value;
    base = Math.round(fiveK * 2.4 + 600);
  }

  const stationBonus = Math.min(stations * 30, 180);
  const consistencyBonus = Math.min(completedWeeks * 15, 60);
  const projected = Math.max(3600, base - stationBonus - consistencyBonus);

  return {
    available: true,
    seconds: projected,
    confidence: stations >= 5 ? 'high' : stations >= 3 ? 'moderate' : 'low',
    message: 'Estimate based on baselines and recent training — not a guarantee.',
  };
}

function countCompletedTrainingWeeks(workouts: Workout[]): number {
  const weeks = new Set<string>();
  for (const w of workouts) {
    if (w.completed_at && !w.skipped) {
      const d = new Date(w.completed_at);
      const weekKey = `${d.getFullYear()}-W${Math.ceil(d.getDate() / 7)}`;
      weeks.add(weekKey);
    }
  }
  return weeks.size;
}

export function computePlanReadinessScore(params: {
  completionRate: number;
  baselineCoverage: number;
  recentRpeAvg: number | null;
  stationBenchmarkCount: number;
  weeksToRace: number;
  continuityDays: number;
}): { score: number; label: string } {
  let score = 40;
  score += Math.min(params.completionRate * 30, 30);
  score += Math.min(params.baselineCoverage * 5, 20);
  score += Math.min(params.stationBenchmarkCount * 3, 15);
  if (params.recentRpeAvg !== null && params.recentRpeAvg <= 7) score += 5;
  if (params.weeksToRace <= 4) score += 5;
  if (params.continuityDays >= 7) score += 5;

  score = Math.min(100, Math.max(0, Math.round(score)));

  let label = 'Building';
  if (score >= 80) label = 'Race Ready';
  else if (score >= 65) label = 'On Track';
  else if (score >= 45) label = 'Developing';

  return { score, label };
}

export function getRecentCompletionRate(workouts: Workout[]): number {
  const weekWorkouts = workouts.filter((w) => w.completed_at && isThisWeek(w.completed_at));
  const planned = weekWorkouts.length + workouts.filter((w) => w.skipped && isThisWeek(w.created_at)).length;
  if (planned === 0) return 0;
  return weekWorkouts.filter((w) => !w.skipped).length / planned;
}
