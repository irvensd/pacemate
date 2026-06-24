import type { AppDataSnapshot } from '@/types/appData';
import type { SoloRacePrepCycle } from '@/types';

export function soloSubscriptionKey(profileId: string): string {
  return `solo-${profileId}`;
}

export function getActiveSoloCycleFromList(
  cycles: SoloRacePrepCycle[],
  activeId: string | null
): SoloRacePrepCycle | null {
  if (activeId) {
    return cycles.find((c) => c.id === activeId) ?? cycles.find((c) => c.status === 'active') ?? null;
  }
  return cycles.find((c) => c.status === 'active') ?? cycles[0] ?? null;
}

export function getActiveSoloCycle(state: AppDataSnapshot): SoloRacePrepCycle | null {
  return getActiveSoloCycleFromList(state.soloRacePrepCycles, state.activeSoloRacePrepCycleId);
}

export function isSoloTraining(state: AppDataSnapshot): boolean {
  return state.soloMode || state.trainingMode === 'solo';
}

export function getActiveContextId(state: AppDataSnapshot): {
  mode: 'solo' | 'crew';
  soloCycleId: string | null;
  crewId: string | null;
} {
  if (isSoloTraining(state)) {
    return {
      mode: 'solo',
      soloCycleId: state.activeSoloRacePrepCycleId,
      crewId: null,
    };
  }
  return {
    mode: 'crew',
    soloCycleId: null,
    crewId: state.team?.id ?? null,
  };
}
