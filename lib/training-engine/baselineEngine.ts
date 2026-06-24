import type { BaselineAssessment, ConfidenceLevel } from '@/types';
import { generateId } from '@/lib/utils';
import type { PlanBuilderInput } from '@/types';

const BASELINE_METRICS = [
  { key: 'run_5k_seconds', unit: 'seconds', label: '5K time' },
  { key: 'run_1k_seconds', unit: 'seconds', label: '1K time' },
  { key: 'ski_erg_1000m_seconds', unit: 'seconds', label: '1,000m Ski Erg' },
  { key: 'row_1000m_seconds', unit: 'seconds', label: '1,000m Row' },
  { key: 'wall_ball_max_reps', unit: 'reps', label: 'Wall ball max reps' },
  { key: 'wall_ball_test_seconds', unit: 'seconds', label: 'Wall ball test time' },
  { key: 'sled_push_confidence', unit: 'score', label: 'Sled push confidence' },
  { key: 'sled_pull_confidence', unit: 'score', label: 'Sled pull confidence' },
  { key: 'farmers_carry_confidence', unit: 'score', label: 'Farmers carry confidence' },
  { key: 'sandbag_lunge_confidence', unit: 'score', label: 'Sandbag lunge confidence' },
  { key: 'bbj_confidence', unit: 'score', label: 'BBJ confidence' },
] as const;

export function buildBaselineAssessments(
  input: PlanBuilderInput,
  profileId: string,
  cycleId: string
): BaselineAssessment[] {
  const now = new Date().toISOString();
  const assessments: BaselineAssessment[] = [];

  for (const metric of BASELINE_METRICS) {
    const raw = input.baselines[metric.key];
    if (raw === undefined || raw === '') continue;
    const value = typeof raw === 'number' ? raw : parseFloat(String(raw));
    if (Number.isNaN(value)) continue;
    assessments.push({
      id: generateId(),
      profile_id: profileId,
      race_prep_cycle_id: cycleId,
      metric_type: metric.key,
      value,
      unit: metric.unit,
      test_date: now.split('T')[0],
      confidence_level: value > 0 ? 'developing' : 'needs_work',
      notes: null,
      created_at: now,
    });
  }
  return assessments;
}

export function countBaselineCoverage(assessments: BaselineAssessment[]): {
  running: number;
  stations: number;
  total: number;
} {
  const running = assessments.filter((a) => a.metric_type.startsWith('run_')).length;
  const stations = assessments.filter(
    (a) => !a.metric_type.startsWith('run_') && !a.metric_type.includes('confidence')
  ).length;
  return { running, stations, total: assessments.length };
}

export function getBaselineConfidence(
  assessments: BaselineAssessment[]
): ConfidenceLevel {
  const { running, stations, total } = countBaselineCoverage(assessments);
  if (total === 0) return 'needs_work';
  if (running >= 1 && stations >= 3) return 'strong';
  if (running >= 1 || stations >= 2) return 'developing';
  return 'needs_work';
}

export function getMissingBaselineTests(assessments: BaselineAssessment[]): string[] {
  const have = new Set(assessments.map((a) => a.metric_type));
  return BASELINE_METRICS.filter((m) => !have.has(m.key)).map((m) => m.label);
}

export function scheduleBaselineTests(
  assessments: BaselineAssessment[],
  maxPerWeek: number = 1
): string[] {
  const missing = BASELINE_METRICS.filter((m) =>
    !assessments.some((a) => a.metric_type === m.key)
  );
  return missing.slice(0, maxPerWeek * 4).map((m) => m.key);
}

export function hasMinimalBaselines(assessments: BaselineAssessment[]): boolean {
  const { running, stations } = countBaselineCoverage(assessments);
  return running >= 1 && stations >= 1;
}
