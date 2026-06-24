import type {
  AccountabilityConnection,
  AccountabilityInteraction,
  ActivityFeedItem,
  AnnualRecap,
  PlannedSession,
  Profile,
  RacePartnerPair,
  RaceStrategy,
  SoloRacePrepCycle,
  StationScore,
  Team,
  WeeklyCommitment,
  Workout,
  WorkoutAccountabilityInvite,
} from '@/types';

/** Aggregated user-scoped data snapshot for recap engine and legacy helpers. */
export interface AppDataSnapshot {
  profiles: Profile[];
  plannedSessions: PlannedSession[];
  workouts: Workout[];
  soloRacePrepCycles: SoloRacePrepCycle[];
  activeSoloRacePrepCycleId: string | null;
  commitments: WeeklyCommitment[];
  stationScores: StationScore[];
  activityFeed: ActivityFeedItem[];
  annualRecaps: AnnualRecap[];
  team: Team | null;
  raceStrategy: RaceStrategy | null;
  racePartnerPair: RacePartnerPair | null;
  accountabilityConnections: AccountabilityConnection[];
  workoutAccountabilityInvites: WorkoutAccountabilityInvite[];
  accountabilityInteractions: AccountabilityInteraction[];
  trainingMode: 'solo' | 'race_partner' | 'crew';
  soloMode: boolean;
}

export function emptyAppDataSnapshot(): AppDataSnapshot {
  return {
    profiles: [],
    plannedSessions: [],
    workouts: [],
    soloRacePrepCycles: [],
    activeSoloRacePrepCycleId: null,
    commitments: [],
    stationScores: [],
    activityFeed: [],
    annualRecaps: [],
    team: null,
    raceStrategy: null,
    racePartnerPair: null,
    accountabilityConnections: [],
    workoutAccountabilityInvites: [],
    accountabilityInteractions: [],
    trainingMode: 'solo',
    soloMode: true,
  };
}
