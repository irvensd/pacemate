import { useMemo } from 'react';
import { formatDateKey } from '@/lib/utils';
import {
  useActiveCycleQuery,
  useTrainingPlanQuery,
  useTrainingProfileQuery,
  useSessionsQuery,
  useAllSessionsQuery,
} from '@/hooks/queries/useSupabaseQueries';
import { useCurrentUser } from '@/hooks/useTeamData';
import { useSubscription } from '@/hooks/useSubscription';
import { getPlanInsight } from '@/lib/training-engine/planGenerator';
import { getMissingBaselineTests } from '@/lib/training-engine/baselineEngine';
import { getMondayWeekStart, isDateInWeek } from '@/lib/utils';
import type { PlannedSession, TrainingPlan, TrainingProfile } from '@/types';

export function useTrainingProfile(): TrainingProfile | null {
  const { data } = useTrainingProfileQuery();
  return data ?? null;
}

export function useActiveTrainingPlan(): TrainingPlan | null {
  const { data } = useTrainingPlanQuery();
  return data ?? null;
}

export function useIsGeneratedPlan(): boolean {
  const profile = useTrainingProfile();
  const plan = useActiveTrainingPlan();
  return profile?.planning_mode === 'generated' || plan?.plan_mode === 'generated';
}

export function useIsImportedPlan(): boolean {
  const { data: sessions } = useAllSessionsQuery();
  const user = useCurrentUser();
  return useMemo(() => {
    if (!sessions || !user) return false;
    return sessions.some((s) => s.profile_id === user.id && s.plan_origin === 'imported');
  }, [sessions, user]);
}

export function useTodaySession(): PlannedSession | null {
  const { data: sessions } = useSessionsQuery();
  const user = useCurrentUser();
  const today = formatDateKey(new Date());

  return useMemo(() => {
    if (!sessions || !user) return null;
    const planned = sessions.filter(
      (s) =>
        s.profile_id === user.id && (s.status === 'planned' || s.status === 'rescheduled')
    );
    return (
      planned.find((s) => s.scheduled_date === today) ??
      planned.sort((a, b) => a.scheduled_date.localeCompare(b.scheduled_date))[0] ??
      null
    );
  }, [sessions, user, today]);
}

export function useGeneratedSessions(): PlannedSession[] {
  const { data: sessions } = useSessionsQuery();
  const user = useCurrentUser();
  const { data: cycle } = useActiveCycleQuery();

  return useMemo(() => {
    if (!sessions || !user || !cycle) return [];
    return sessions.filter(
      (s) =>
        s.profile_id === user.id &&
        s.solo_race_prep_cycle_id === cycle.id &&
        s.plan_origin === 'generated'
    );
  }, [sessions, user, cycle]);
}

export function usePlanInsight(): string | null {
  const profile = useTrainingProfile();
  const { data: cycle } = useActiveCycleQuery();
  const { data: sessions } = useAllSessionsQuery();
  const user = useCurrentUser();

  return useMemo(() => {
    if (!profile || !cycle || !sessions) return null;
    const weekStart = getMondayWeekStart();
    const lastWeekStart = new Date(weekStart);
    lastWeekStart.setDate(lastWeekStart.getDate() - 7);
    const userSessions = sessions.filter((s) => s.profile_id === user?.id);
    const plannedLastWeek = userSessions.filter(
      (s) => isDateInWeek(s.scheduled_date, lastWeekStart) && s.status !== 'skipped'
    ).length;
    const completedLastWeek = userSessions.filter(
      (s) => isDateInWeek(s.scheduled_date, lastWeekStart) && s.status === 'completed'
    ).length;
    const highRpe = sessions.some(
      (s) =>
        s.status === 'completed' &&
        isDateInWeek(s.scheduled_date, lastWeekStart) &&
        (s as PlannedSession & { perceived_effort?: number }).perceived_effort != null &&
        ((s as PlannedSession & { perceived_effort?: number }).perceived_effort ?? 0) >= 8
    );
    return getPlanInsight({
      baselines: [],
      completedLastWeek,
      plannedLastWeek,
      highRpe,
      missingStation: null,
    });
  }, [profile, cycle, sessions, user?.id]);
}

export function useCurrentPlanPhase() {
  const plan = useActiveTrainingPlan();
  return plan?.phase ?? null;
}

export function useMissingBaselines() {
  const { data: profile } = useTrainingProfileQuery();
  return useMemo(() => {
    if (!profile) return [];
    return getMissingBaselineTests([]);
  }, [profile]);
}
