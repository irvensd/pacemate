import { useMemo } from 'react';
import { useActiveCycleQuery, useCyclesQuery, useDashboardQuery } from '@/hooks/queries/useSupabaseQueries';
import type { RaceContext, SoloRacePrepCycle } from '@/types';

export function useIsSoloTraining(): boolean {
  return true;
}

export function useSoloRaceCycle(): SoloRacePrepCycle | null {
  const { data } = useActiveCycleQuery();
  return data ?? null;
}

export function useSoloRaceCycles(): SoloRacePrepCycle[] {
  const { data } = useCyclesQuery();
  return data ?? [];
}

export function useRaceContext(): RaceContext | null {
  const cycle = useSoloRaceCycle();
  return useMemo(() => {
    if (!cycle?.event_date) return null;
    return {
      id: cycle.id,
      race_name: cycle.event_name,
      race_date: cycle.event_date,
      race_city: cycle.event_city ?? '',
      goal_finish_time_seconds: cycle.goal_finish_time_seconds ?? 0,
      projected_finish_time_seconds: cycle.projected_finish_time_seconds ?? 0,
    };
  }, [cycle]);
}

export function useDaysUntilRace(): number | null {
  const { data: dashboard } = useDashboardQuery();
  return dashboard?.daysUntilRace ?? null;
}

export function useTrainingMode(): 'solo' | 'race_partner' | 'crew' {
  return 'solo';
}
