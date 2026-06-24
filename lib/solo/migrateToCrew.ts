import type { AppDataSnapshot } from '@/types/appData';
import type { RaceStrategy } from '@/types';
import { generateId, generateInviteCode, parseTimeToSeconds } from '@/lib/utils';
import { getActiveSoloCycle } from '@/lib/solo/helpers';

/** Legacy helper — crew migration is handled via Supabase. */
export function migrateSoloToCrew(
  state: AppDataSnapshot,
  userId: string,
  crewName: string,
  shareRacePrep: boolean
): AppDataSnapshot {
  const cycle = getActiveSoloCycle(state);
  const crewId = generateId();

  const raceName = cycle?.event_name ?? 'Race Day';
  const raceDate = cycle?.event_date ?? new Date().toISOString().slice(0, 10);
  const raceCity = cycle?.event_city ?? '';

  let next: AppDataSnapshot = {
    ...state,
    trainingMode: 'crew',
    soloMode: false,
    team: {
      id: crewId,
      name: crewName,
      race_name: raceName,
      race_type: 'doubles',
      race_date: raceDate,
      race_city: raceCity,
      shared_goal_type: 'hybrid_race',
      goal_finish_time_seconds: cycle?.goal_finish_time_seconds ?? 5400,
      projected_finish_time_seconds: cycle?.projected_finish_time_seconds ?? 6000,
      max_members: 12,
      created_by: userId,
      created_at: new Date().toISOString(),
    },
    racePartnerPair: null,
  };

  if (shareRacePrep && cycle) {
    next = {
      ...next,
      raceStrategy: state.raceStrategy
        ? { ...state.raceStrategy, team_id: crewId, solo_race_prep_cycle_id: null }
        : null,
      plannedSessions: state.plannedSessions.map((s) =>
        s.solo_race_prep_cycle_id === cycle.id
          ? { ...s, crew_id: crewId, solo_race_prep_cycle_id: null }
          : s
      ),
      workouts: state.workouts.map((w) =>
        w.solo_race_prep_cycle_id === cycle.id
          ? { ...w, team_id: crewId, solo_race_prep_cycle_id: null }
          : w
      ),
      stationScores: state.stationScores.map((sc) =>
        sc.solo_race_prep_cycle_id === cycle.id
          ? { ...sc, team_id: crewId, solo_race_prep_cycle_id: null }
          : sc
      ),
      commitments: state.commitments.map((c) =>
        c.solo_race_prep_cycle_id === cycle.id
          ? { ...c, team_id: crewId, solo_race_prep_cycle_id: null }
          : c
      ),
      activityFeed: state.activityFeed.map((a) =>
        a.solo_race_prep_cycle_id === cycle.id
          ? { ...a, team_id: crewId, solo_race_prep_cycle_id: null }
          : a
      ),
    };
  }

  return next;
}

export function createSoloRaceStrategy(cycleId: string): RaceStrategy {
  return {
    id: generateId(),
    team_id: null,
    solo_race_prep_cycle_id: cycleId,
    running_pace_target: '5:00 / km steady',
    running_communication_cue: 'Settle after stations. No surges in the first half.',
    fueling_notes: 'Gel at 45 min. Electrolytes every 20 min after hour one.',
    warmup_notes: '10 min easy jog, dynamic mobility, 3×30 sec race-pace strides.',
    gear_notes: 'Race shoes, grip socks, spare headband, chalk for sled.',
    mental_notes: 'One station at a time. Trust your training.',
    handoff_notes: 'N/A — solo race',
    updated_at: new Date().toISOString(),
  };
}

export function parseOptionalTime(time?: string): number | null {
  if (!time?.trim()) return null;
  const sec = parseTimeToSeconds(time);
  return sec > 0 ? sec : null;
}
