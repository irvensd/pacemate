import type { AppDataSnapshot } from '@/types/appData';
import type {
  CrewMember,
  PlannedSession,
  Profile,
  RacePartnerPair,
  Team,
  WeeklyPlan,
} from '@/types';
import { isSoloTraining, getActiveContextId } from '@/lib/solo/helpers';
import {
  formatDateKey,
  getMondayWeekStart,
  isDateInWeek,
  isThisWeek,
} from '@/lib/utils';
import { getPartnerStatus } from '@/lib/readiness';

export function getActiveCrew(state: AppDataSnapshot): Team | null {
  if (isSoloTraining(state) || !state.team) return null;
  return state.team;
}

export function getCrewMembers(_state: AppDataSnapshot): Profile[] {
  return [];
}

export function getMemberRecord(_state: AppDataSnapshot, _profileId: string): CrewMember | undefined {
  return undefined;
}

export function getRacePartnerPair(state: AppDataSnapshot): RacePartnerPair | null {
  return state.racePartnerPair?.status === 'active' ? state.racePartnerPair : null;
}

export function getRacePartners(state: AppDataSnapshot): Profile[] {
  const pair = getRacePartnerPair(state);
  if (!pair) return [];
  return state.profiles.filter(
    (p) => p.id === pair.athlete_one_profile_id || p.id === pair.athlete_two_profile_id
  );
}

export function isRacePartner(state: AppDataSnapshot, profileId: string): boolean {
  const pair = getRacePartnerPair(state);
  if (!pair) return false;
  return (
    profileId === pair.athlete_one_profile_id || profileId === pair.athlete_two_profile_id
  );
}

export function isCrewAdmin(_state: AppDataSnapshot, _profileId: string): boolean {
  return false;
}

export function getOtherRacePartner(state: AppDataSnapshot, userId: string): Profile | null {
  const partners = getRacePartners(state);
  return partners.find((p) => p.id !== userId) ?? null;
}

export function getWeeklyPlanForUser(
  _state: AppDataSnapshot,
  _profileId: string,
  _weekStart: Date
): WeeklyPlan | undefined {
  return undefined;
}

export function getSessionsForWeek(
  state: AppDataSnapshot,
  weekStart: Date,
  profileId?: string
): PlannedSession[] {
  const ctx = getActiveContextId(state);
  return state.plannedSessions.filter((s) => {
    if (profileId && s.profile_id !== profileId) return false;
    if (ctx.mode === 'solo') {
      if (s.solo_race_prep_cycle_id !== ctx.soloCycleId) return false;
    } else if (s.crew_id !== ctx.crewId) {
      return false;
    }
    return isDateInWeek(s.scheduled_date, weekStart);
  });
}

export function getVisibleCrewSessions(
  state: AppDataSnapshot,
  weekStart: Date,
  currentUserId: string
): PlannedSession[] {
  return getSessionsForWeek(state, weekStart).filter(
    (s) => s.visibility === 'crew' || s.profile_id === currentUserId
  );
}

export function userHasPlannedWeek(state: AppDataSnapshot, userId: string, weekStart?: Date): boolean {
  const start = weekStart ?? getMondayWeekStart();
  const sessions = getSessionsForWeek(state, start, userId);
  return sessions.some((s) => s.status === 'planned' || s.status === 'completed');
}

export function getMemberStatus(
  state: AppDataSnapshot,
  profileId: string
): 'on_track' | 'needs_attention' | 'resting' | 'catching_up' {
  const commitment = state.commitments.find((c) => c.profile_id === profileId);
  return getPartnerStatus(profileId, state.workouts, commitment);
}

export function getWeeklyCompletedCount(state: AppDataSnapshot, profileId: string): number {
  return state.workouts.filter(
    (w) =>
      w.profile_id === profileId &&
      !w.skipped &&
      w.completed_at &&
      isThisWeek(w.completed_at)
  ).length;
}

export function findInviteByCode(_state: AppDataSnapshot, _code: string) {
  return undefined;
}

export function findInviteByToken(_state: AppDataSnapshot, _token: string) {
  return undefined;
}

export const MEMBER_COLORS = {
  self: '#B8FF00',
  racePartner: '#5B9BD5',
  member: '#636366',
  memberAlt: '#8E8E93',
} as const;

export function getMemberColor(
  state: AppDataSnapshot,
  profileId: string,
  currentUserId: string,
  index: number
): string {
  if (profileId === currentUserId) return MEMBER_COLORS.self;
  if (isRacePartner(state, profileId)) return MEMBER_COLORS.racePartner;
  return index % 2 === 0 ? MEMBER_COLORS.member : MEMBER_COLORS.memberAlt;
}
