import { ENGINE_VERSION } from './planTypes';
import { HYBRID_STANDARD_2025_26 } from './raceSpecs';

export interface SourceRegistryEntry {
  id: string;
  category: 'race_standard' | 'workout_library' | 'benchmark';
  label: string;
  version: string;
  lastReviewedAt: string;
  description: string;
}

export const SOURCE_REGISTRY: SourceRegistryEntry[] = [
  {
    id: 'hybrid_standard_2025_26',
    category: 'race_standard',
    label: 'Hybrid Singles Race Standard',
    version: HYBRID_STANDARD_2025_26.rulesVersion,
    lastReviewedAt: HYBRID_STANDARD_2025_26.lastReviewedAt,
    description:
      'Internal Veyrivo reference for hybrid singles format, station order, and division loads.',
  },
  {
    id: 'pacemate_workout_library_v1',
    category: 'workout_library',
    label: 'Veyrivo Workout Library',
    version: ENGINE_VERSION,
    lastReviewedAt: '2026-06-22',
    description: 'Original Veyrivo session templates written for hybrid race preparation.',
  },
  {
    id: 'athlete_baselines',
    category: 'benchmark',
    label: 'Athlete Baseline Tests',
    version: '1.0',
    lastReviewedAt: '2026-06-22',
    description: 'Self-reported benchmark tests logged by the athlete in Veyrivo.',
  },
];

export const TRAINING_DISCLAIMER =
  'Veyrivo provides training organization and general fitness guidance. It is not medical advice, injury rehabilitation, or a guarantee of race performance.';

export function getSourceRegistrySummary() {
  return {
    engineVersion: ENGINE_VERSION,
    raceStandardVersion: HYBRID_STANDARD_2025_26.rulesVersion,
    lastReviewedAt: HYBRID_STANDARD_2025_26.lastReviewedAt,
    disclaimer: TRAINING_DISCLAIMER,
    sources: SOURCE_REGISTRY,
  };
}
