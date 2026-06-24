import { useMemo } from 'react';
import { useAuthStore } from '@/store/authStore';
import {
  useProfileQuery,
  useActiveCycleQuery,
  useCommitmentQuery,
  useSessionsQuery,
  useWeeklyPlanQuery,
} from '@/hooks/queries/useSupabaseQueries';
import { getMondayWeekStart } from '@/lib/utils';
import type { CrewMember, PlannedSession, Profile, Team, WeeklyCommitment, WeeklyPlan } from '@/types';

export function useCurrentUser(): Profile | null {
  const { data } = useProfileQuery();
  return data ?? null;
}

export function usePartner(): Profile | null {
  return null;
}

export function useTeam(): Team | null {
  return null;
}

export function useCrew(): Team | null {
  return null;
}

export function useCrewMembers(): Profile[] {
  return [];
}

export function useCrewMemberRecords(): CrewMember[] {
  return [];
}

export function useRacePartners(): Profile[] {
  return [];
}

export function useIsRacePartner(): boolean {
  return false;
}

export function useIsCrewAdmin(): boolean {
  return false;
}

export function useSoloMode(): boolean {
  return true;
}

export function useUserCommitment(): WeeklyCommitment | undefined {
  const { data } = useCommitmentQuery();
  return data ?? undefined;
}

export function usePartnerCommitment(): WeeklyCommitment | undefined {
  return undefined;
}

export function usePartnerId(): string | null {
  return null;
}

export function useWeeklyPlan(weekStart?: Date): WeeklyPlan | undefined {
  const { data } = useWeeklyPlanQuery(weekStart);
  return data ?? undefined;
}

export function useUserPlannedSessions(weekStart?: Date): PlannedSession[] {
  const { data } = useSessionsQuery(weekStart);
  return data ?? [];
}

export function usePartnerPlannedSessions(_weekStart?: Date): PlannedSession[] {
  return [];
}

export function useHasPlannedWeek(weekStart?: Date): boolean {
  const sessions = useUserPlannedSessions(weekStart);
  return sessions.length > 0;
}

export function useWeeklyCompletedCount(weekStart?: Date): number {
  const sessions = useUserPlannedSessions(weekStart);
  return useMemo(
    () => sessions.filter((s) => s.status === 'completed').length,
    [sessions]
  );
}

export function useMemberStatus(_profileId: string) {
  return 'on_track' as const;
}

export function useActivityFeed() {
  return [];
}

export function useTeamWorkouts() {
  return [];
}

export function useStationScores() {
  return [];
}

export function useRaceStrategy() {
  return null;
}

export function useActiveCrewId(): string | null {
  return null;
}

export function useDefaultWeekStart(): Date {
  return getMondayWeekStart();
}

export function useIsAuthenticated(): boolean {
  return useAuthStore((s) => s.isAuthenticated);
}

export function useUserId(): string | null {
  return useAuthStore((s) => s.userId);
}
