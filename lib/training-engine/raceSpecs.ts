import type { CompetitionDivision, StationName } from '@/types';

export const HYBRID_STANDARD_ID = 'hybrid_standard_2025_26';

export interface StationStandard {
  station: StationName;
  order: number;
  distanceMeters: number | null;
  repTarget: number | null;
  notes: string;
}

export interface DivisionStandard {
  sledPushLoadKg: number;
  sledPullLoadKg: number;
  farmersCarryLoadKg: number;
  sandbagLungeLoadKg: number;
  wallBallLoadKg: number;
  wallBallTargetHeightM: number;
}

export interface HybridRaceStandard {
  id: string;
  label: string;
  rulesVersion: string;
  lastReviewedAt: string;
  runSegments: number;
  runDistanceMeters: number;
  totalRunDistanceMeters: number;
  stationOrder: StationName[];
  stations: StationStandard[];
  divisions: Record<CompetitionDivision, DivisionStandard>;
}

export const HYBRID_STANDARD_2025_26: HybridRaceStandard = {
  id: HYBRID_STANDARD_ID,
  label: 'Hybrid Singles Standard',
  rulesVersion: '2025-26',
  lastReviewedAt: '2026-06-22',
  runSegments: 8,
  runDistanceMeters: 1000,
  totalRunDistanceMeters: 8000,
  stationOrder: [
    'ski_erg',
    'sled_push',
    'sled_pull',
    'burpee_broad_jumps',
    'row',
    'farmers_carry',
    'sandbag_lunges',
    'wall_balls',
  ],
  stations: [
    { station: 'ski_erg', order: 1, distanceMeters: 1000, repTarget: null, notes: '1,000 m Ski Erg' },
    { station: 'sled_push', order: 2, distanceMeters: 25, repTarget: null, notes: '25 m sled push' },
    { station: 'sled_pull', order: 3, distanceMeters: 25, repTarget: null, notes: '25 m sled pull' },
    { station: 'burpee_broad_jumps', order: 4, distanceMeters: 80, repTarget: null, notes: '80 m burpee broad jumps' },
    { station: 'row', order: 5, distanceMeters: 1000, repTarget: null, notes: '1,000 m row' },
    { station: 'farmers_carry', order: 6, distanceMeters: 200, repTarget: null, notes: '200 m farmers carry' },
    { station: 'sandbag_lunges', order: 7, distanceMeters: 100, repTarget: null, notes: '100 m sandbag lunges' },
    { station: 'wall_balls', order: 8, distanceMeters: null, repTarget: 100, notes: '100 wall balls' },
  ],
  divisions: {
    women_open: {
      sledPushLoadKg: 75,
      sledPullLoadKg: 50,
      farmersCarryLoadKg: 24,
      sandbagLungeLoadKg: 15,
      wallBallLoadKg: 6,
      wallBallTargetHeightM: 2.7,
    },
    men_open: {
      sledPushLoadKg: 125,
      sledPullLoadKg: 75,
      farmersCarryLoadKg: 32,
      sandbagLungeLoadKg: 20,
      wallBallLoadKg: 9,
      wallBallTargetHeightM: 3.0,
    },
    women_pro: {
      sledPushLoadKg: 100,
      sledPullLoadKg: 75,
      farmersCarryLoadKg: 32,
      sandbagLungeLoadKg: 20,
      wallBallLoadKg: 9,
      wallBallTargetHeightM: 3.0,
    },
    men_pro: {
      sledPushLoadKg: 152,
      sledPullLoadKg: 103,
      farmersCarryLoadKg: 32,
      sandbagLungeLoadKg: 30,
      wallBallLoadKg: 9,
      wallBallTargetHeightM: 3.0,
    },
  },
};

export function getRaceStandard(id: string = HYBRID_STANDARD_ID): HybridRaceStandard {
  if (id === HYBRID_STANDARD_ID) return HYBRID_STANDARD_2025_26;
  return HYBRID_STANDARD_2025_26;
}
