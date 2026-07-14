import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { queryKeys } from '@/lib/supabase/queryKeys';
import {
  fetchProfile,
  fetchActiveCycle,
  fetchCycles,
  fetchCommitment,
} from '@/lib/supabase/repositories';
import {
  fetchSessionsForWeek,
  fetchAllSessions,
  fetchWeeklyPlan,
  updateSession,
  addSession,
  skipSession,
  rescheduleSession,
  completeSessionLink,
} from '@/lib/supabase/repositories/sessionsRepository';
import {
  createWorkout,
  createActivityFeedItem,
  deleteWorkout,
} from '@/lib/supabase/repositories/workoutsRepository';
import { fetchDashboardMetrics } from '@/lib/supabase/repositories/dashboardRepository';
import {
  fetchActiveTrainingPlan,
  fetchTrainingProfile,
  fetchTrainingPlanWeeks,
} from '@/lib/supabase/repositories/plansRepository';
import { formatDateKey, generateId, getMondayWeekStart } from '@/lib/utils';
import type { PlannedSession, SkipReason, Workout } from '@/types';

export function useProfileQuery() {
  const userId = useAuthStore((s) => s.userId);
  return useQuery({
    queryKey: queryKeys.profile(userId ?? ''),
    queryFn: () => fetchProfile(userId!),
    enabled: Boolean(userId),
  });
}

export function useActiveCycleQuery() {
  const userId = useAuthStore((s) => s.userId);
  return useQuery({
    queryKey: queryKeys.activeCycle(userId ?? ''),
    queryFn: () => fetchActiveCycle(userId!),
    enabled: Boolean(userId),
  });
}

export function useCyclesQuery() {
  const userId = useAuthStore((s) => s.userId);
  return useQuery({
    queryKey: queryKeys.cycles(userId ?? ''),
    queryFn: () => fetchCycles(userId!),
    enabled: Boolean(userId),
  });
}

export function useCommitmentQuery() {
  const userId = useAuthStore((s) => s.userId);
  const { data: cycle } = useActiveCycleQuery();
  return useQuery({
    queryKey: queryKeys.commitment(userId ?? '', cycle?.id ?? null),
    queryFn: () => fetchCommitment(userId!, cycle?.id ?? null),
    enabled: Boolean(userId),
  });
}

export function useWeeklyPlanQuery(weekStart?: Date) {
  const userId = useAuthStore((s) => s.userId);
  const { data: cycle } = useActiveCycleQuery();
  const start = weekStart ?? getMondayWeekStart();
  const weekKey = formatDateKey(start);
  return useQuery({
    queryKey: queryKeys.weeklyPlan(userId ?? '', weekKey, cycle?.id ?? null),
    queryFn: () => fetchWeeklyPlan(userId!, weekKey, cycle?.id ?? null),
    enabled: Boolean(userId),
  });
}

export function useSessionsQuery(weekStart?: Date) {
  const userId = useAuthStore((s) => s.userId);
  const { data: cycle } = useActiveCycleQuery();
  const start = weekStart ?? getMondayWeekStart();
  const weekKey = formatDateKey(start);
  return useQuery({
    queryKey: queryKeys.sessions(userId ?? '', weekKey, cycle?.id ?? null),
    queryFn: () => fetchSessionsForWeek(userId!, weekKey, cycle?.id ?? null),
    enabled: Boolean(userId),
  });
}

export function useAllSessionsQuery() {
  const userId = useAuthStore((s) => s.userId);
  const { data: cycle } = useActiveCycleQuery();
  return useQuery({
    queryKey: queryKeys.allSessions(userId ?? '', cycle?.id ?? null),
    queryFn: () => fetchAllSessions(userId!, cycle?.id ?? null),
    enabled: Boolean(userId),
  });
}

export function useTrainingProfileQuery() {
  const userId = useAuthStore((s) => s.userId);
  const { data: cycle } = useActiveCycleQuery();
  return useQuery({
    queryKey: queryKeys.trainingProfile(userId ?? '', cycle?.id ?? null),
    queryFn: () => fetchTrainingProfile(userId!, cycle!.id),
    enabled: Boolean(userId && cycle?.id),
  });
}

export function useTrainingPlanQuery() {
  const userId = useAuthStore((s) => s.userId);
  const { data: cycle } = useActiveCycleQuery();
  return useQuery({
    queryKey: queryKeys.trainingPlan(userId ?? '', cycle?.id ?? null),
    queryFn: () => fetchActiveTrainingPlan(userId!, cycle!.id),
    enabled: Boolean(userId && cycle?.id),
  });
}

export function useTrainingPlanWeeksQuery(planId: string | null | undefined) {
  return useQuery({
    queryKey: queryKeys.trainingPlanWeeks(planId ?? ''),
    queryFn: () => fetchTrainingPlanWeeks(planId!),
    enabled: Boolean(planId),
  });
}

export function useDashboardQuery() {
  const userId = useAuthStore((s) => s.userId);
  const { data: cycle } = useActiveCycleQuery();
  return useQuery({
    queryKey: queryKeys.dashboard(userId ?? '', cycle?.id ?? null),
    queryFn: () => fetchDashboardMetrics(userId!),
    enabled: Boolean(userId),
  });
}

export function useSoloActivityQuery() {
  const userId = useAuthStore((s) => s.userId);
  return useQuery({
    queryKey: queryKeys.activity(userId ?? ''),
    queryFn: async () => {
      const { fetchSoloActivity } = await import(
        '@/lib/supabase/repositories/dashboardRepository'
      );
      return fetchSoloActivity(userId!);
    },
    enabled: Boolean(userId),
  });
}

function invalidateSessionQueries(qc: ReturnType<typeof useQueryClient>, userId: string) {
  qc.invalidateQueries({ queryKey: ['sessions', userId] });
  qc.invalidateQueries({ queryKey: ['allSessions', userId] });
  qc.invalidateQueries({ queryKey: ['dashboard', userId] });
  qc.invalidateQueries({ queryKey: ['activity', userId] });
}

export function useSessionMutations() {
  const userId = useAuthStore((s) => s.userId);
  const qc = useQueryClient();

  const completeSession = useMutation({
    mutationFn: async (params: {
      session: PlannedSession;
      workout?: Partial<Workout>;
    }) => {
      const workoutId = generateId();
      const workout = await createWorkout({
        id: workoutId,
        profile_id: params.session.profile_id,
        team_id: params.session.crew_id,
        solo_race_prep_cycle_id: params.session.solo_race_prep_cycle_id,
        workout_type: params.session.workout_type,
        title: params.session.title,
        completed_at: new Date().toISOString(),
        duration_minutes:
          params.workout?.duration_minutes ?? params.session.target_duration_minutes,
        distance_meters:
          params.workout?.distance_meters ?? params.session.target_distance_meters,
        perceived_effort: params.workout?.perceived_effort ?? null,
        notes: params.workout?.notes ?? null,
        proof_image_url: params.workout?.proof_image_url ?? null,
        skipped: false,
        skip_reason: null,
        station_focus: params.session.target_station,
        planned_session_id: params.session.id,
      });
      await completeSessionLink(params.session.id, workoutId, userId ?? undefined);
      await createActivityFeedItem({
        profile_id: params.session.profile_id,
        solo_race_prep_cycle_id: params.session.solo_race_prep_cycle_id,
        activity_type: 'workout_completed',
        metadata: { workout_type: params.session.workout_type, title: params.session.title },
      });
      return workout;
    },
    onSuccess: () => {
      if (userId) invalidateSessionQueries(qc, userId);
    },
  });

  const skipSessionMutation = useMutation({
    mutationFn: async (params: { sessionId: string; reason: SkipReason }) => {
      const session = await skipSession(params.sessionId, params.reason, userId ?? undefined);
      await createActivityFeedItem({
        profile_id: session.profile_id,
        solo_race_prep_cycle_id: session.solo_race_prep_cycle_id,
        activity_type: 'workout_skipped',
        metadata: { title: session.title, skip_reason: params.reason },
      });
      return session;
    },
    onSuccess: () => {
      if (userId) invalidateSessionQueries(qc, userId);
    },
  });

  const moveSession = useMutation({
    mutationFn: async (params: { sessionId: string; newDate: string }) =>
      rescheduleSession(params.sessionId, params.newDate, userId ?? undefined),
    onSuccess: () => {
      if (userId) invalidateSessionQueries(qc, userId);
    },
  });

  const updateSessionMutation = useMutation({
    mutationFn: async (params: { sessionId: string; patch: Partial<PlannedSession> }) =>
      updateSession(params.sessionId, params.patch, userId ?? undefined),
    onSuccess: () => {
      if (userId) invalidateSessionQueries(qc, userId);
    },
  });

  const addSessionMutation = useMutation({
    mutationFn: async (session: PlannedSession) => addSession(session),
    onSuccess: () => {
      if (userId) invalidateSessionQueries(qc, userId);
    },
  });

  const undoComplete = useMutation({
    mutationFn: async (params: { sessionId: string; workoutId: string }) => {
      await deleteWorkout(params.workoutId, userId ?? undefined);
      return updateSession(
        params.sessionId,
        {
          status: 'planned',
          completed_workout_id: null,
        },
        userId ?? undefined
      );
    },
    onSuccess: () => {
      if (userId) invalidateSessionQueries(qc, userId);
    },
  });

  return {
    completeSession,
    skipSession: skipSessionMutation,
    moveSession,
    updateSession: updateSessionMutation,
    addSession: addSessionMutation,
    undoComplete,
  };
}
