import type { AppDataSnapshot } from '@/types/appData';
import type { SoloRacePrepCycle } from '@/types';
import { createSoloRaceStrategy } from '@/lib/solo/migrateToCrew';

function removeCycleData(state: AppDataSnapshot, cycleId: string): AppDataSnapshot {
  return {
    ...state,
    commitments: state.commitments.filter((c) => c.solo_race_prep_cycle_id !== cycleId),
    plannedSessions: state.plannedSessions.filter((s) => s.solo_race_prep_cycle_id !== cycleId),
    workouts: state.workouts.filter((w) => w.solo_race_prep_cycle_id !== cycleId),
    stationScores: state.stationScores.filter((sc) => sc.solo_race_prep_cycle_id !== cycleId),
    activityFeed: state.activityFeed.filter((a) => a.solo_race_prep_cycle_id !== cycleId),
  };
}

export function listSoloRaceCycles(state: AppDataSnapshot): SoloRacePrepCycle[] {
  return [...state.soloRacePrepCycles].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export function archiveActiveCycles(cycles: SoloRacePrepCycle[]): SoloRacePrepCycle[] {
  const now = new Date().toISOString();
  return cycles.map((c) =>
    c.status === 'active' ? { ...c, status: 'archived' as const, updated_at: now } : c
  );
}

export function activateCycle(state: AppDataSnapshot, cycleId: string): AppDataSnapshot {
  const target = state.soloRacePrepCycles.find((c) => c.id === cycleId);
  if (!target) return state;

  return {
    ...state,
    activeSoloRacePrepCycleId: cycleId,
    soloRacePrepCycles: state.soloRacePrepCycles.map((c) => ({
      ...c,
      status: c.id === cycleId ? 'active' : c.status === 'active' ? 'archived' : c.status,
      updated_at: c.id === cycleId ? new Date().toISOString() : c.updated_at,
    })),
    raceStrategy: createSoloRaceStrategy(cycleId),
  };
}

export function appendRaceCycle(
  state: AppDataSnapshot,
  cycle: SoloRacePrepCycle,
  strategy: ReturnType<typeof createSoloRaceStrategy>
): AppDataSnapshot {
  const archived = archiveActiveCycles(state.soloRacePrepCycles);
  return {
    ...state,
    soloRacePrepCycles: [...archived, cycle],
    activeSoloRacePrepCycleId: cycle.id,
    raceStrategy: strategy,
  };
}

export function deleteRaceCycle(state: AppDataSnapshot, cycleId: string): AppDataSnapshot {
  if (!state.soloRacePrepCycles.some((c) => c.id === cycleId)) return state;

  const remaining = state.soloRacePrepCycles.filter((c) => c.id !== cycleId);
  let nextActiveId = state.activeSoloRacePrepCycleId;
  if (nextActiveId === cycleId) {
    const sorted = [...remaining].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );
    nextActiveId = sorted[0]?.id ?? null;
  }

  let next = removeCycleData(state, cycleId);
  next = {
    ...next,
    soloRacePrepCycles: remaining.map((c) => ({
      ...c,
      status:
        c.id === nextActiveId
          ? ('active' as const)
          : c.status === 'active' && c.id !== nextActiveId
            ? ('archived' as const)
            : c.status,
      updated_at: c.id === nextActiveId ? new Date().toISOString() : c.updated_at,
    })),
    activeSoloRacePrepCycleId: nextActiveId,
    raceStrategy:
      nextActiveId != null
        ? next.raceStrategy?.solo_race_prep_cycle_id === nextActiveId
          ? next.raceStrategy
          : createSoloRaceStrategy(nextActiveId)
        : next.raceStrategy
          ? { ...next.raceStrategy, solo_race_prep_cycle_id: null }
          : null,
  };

  return next;
}
