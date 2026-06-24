import { useMemo } from 'react';
import { useAuthStore } from '@/store/authStore';
import {
  useProfileQuery,
  useActiveCycleQuery,
  useCyclesQuery,
  useCommitmentQuery,
  useAllSessionsQuery,
  useSoloActivityQuery,
} from '@/hooks/queries/useSupabaseQueries';
import { emptyAppDataSnapshot, type AppDataSnapshot } from '@/types/appData';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/supabase/queryKeys';
import { fetchWorkouts } from '@/lib/supabase/repositories/workoutsRepository';

export function useAppDataSnapshot(): {
  data: AppDataSnapshot | null;
  isLoading: boolean;
  isError: boolean;
  refetch: () => void;
} {
  const userId = useAuthStore((s) => s.userId);
  const profileQ = useProfileQuery();
  const cycleQ = useActiveCycleQuery();
  const cyclesQ = useCyclesQuery();
  const commitmentQ = useCommitmentQuery();
  const sessionsQ = useAllSessionsQuery();
  const activityQ = useSoloActivityQuery();

  const workoutsQ = useQuery({
    queryKey: queryKeys.workouts(userId ?? ''),
    queryFn: () => fetchWorkouts(userId!),
    enabled: Boolean(userId),
  });

  const data = useMemo((): AppDataSnapshot | null => {
    if (!userId || !profileQ.data) return null;
    const cycle = cycleQ.data;
    return {
      ...emptyAppDataSnapshot(),
      profiles: [profileQ.data],
      plannedSessions: sessionsQ.data ?? [],
      workouts: workoutsQ.data ?? [],
      soloRacePrepCycles: cyclesQ.data ?? [],
      activeSoloRacePrepCycleId: cycle?.id ?? null,
      commitments: commitmentQ.data ? [commitmentQ.data] : [],
      activityFeed: (activityQ.data ?? []) as AppDataSnapshot['activityFeed'],
      trainingMode: 'solo',
      soloMode: true,
    };
  }, [
    userId,
    profileQ.data,
    cycleQ.data,
    cyclesQ.data,
    commitmentQ.data,
    sessionsQ.data,
    workoutsQ.data,
    activityQ.data,
  ]);

  const isLoading =
    profileQ.isLoading ||
    cycleQ.isLoading ||
    sessionsQ.isLoading ||
    workoutsQ.isLoading;
  const isError = profileQ.isError || sessionsQ.isError || workoutsQ.isError;

  const refetch = () => {
    profileQ.refetch();
    cycleQ.refetch();
    sessionsQ.refetch();
    workoutsQ.refetch();
    activityQ.refetch();
  };

  return { data, isLoading, isError, refetch };
}
