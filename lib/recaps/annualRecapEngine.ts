import type { AppDataSnapshot } from '@/types/appData';
import type {
  AccountabilitySummary,
  AnnualRecap,
  EventsSummary,
  PlannedSession,
  Profile,
  Workout,
  WorkoutTypeBreakdownEntry,
  WorkoutType,
} from '@/types';
import { generateId } from '@/lib/utils';
import { ANNUAL_RECAP_VERSION, type AnnualRecapInput, type AnnualRecapResult, type RecapStorySlide } from './annualRecapTypes';
import { calculateProgressSummary } from './progressCalculator';
import { buildNextYearRecommendation, selectBiggestWin } from './achievementSelector';
import { MONTH_NAMES } from './yearInMotionAvailability';

function inYearDate(dateStr: string, year: number): boolean {
  const d = dateStr.includes('T') ? new Date(dateStr) : new Date(`${dateStr}T12:00:00`);
  return d.getFullYear() === year;
}

function categorizeWorkoutType(type: WorkoutType): WorkoutTypeBreakdownEntry['category'] {
  if (type === 'run') return 'running';
  if (type === 'strength') return 'strength';
  if (type === 'hybrid_conditioning') return 'hybrid_conditioning';
  if (type === 'recovery' || type === 'mobility') return 'recovery_mobility';
  if (
    ['sled_push', 'sled_pull', 'row', 'ski_erg', 'farmers_carry', 'sandbag_lunges', 'burpee_broad_jumps', 'wall_balls'].includes(
      type
    )
  ) {
    return 'station_training';
  }
  return 'other';
}

const CATEGORY_LABELS: Record<WorkoutTypeBreakdownEntry['category'], string> = {
  running: 'Running',
  strength: 'Strength',
  hybrid_conditioning: 'Hybrid Conditioning',
  recovery_mobility: 'Recovery / Mobility',
  station_training: 'Station Training',
  other: 'Other',
};

function computeLongestStreak(completedDates: string[]): number {
  if (completedDates.length === 0) return 0;
  const uniqueDays = [...new Set(completedDates.map((d) => d.slice(0, 10)))].sort();
  let best = 1;
  let current = 1;
  for (let i = 1; i < uniqueDays.length; i++) {
    const prev = new Date(`${uniqueDays[i - 1]}T12:00:00`);
    const curr = new Date(`${uniqueDays[i]}T12:00:00`);
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / (86400000));
    if (diffDays === 1) {
      current += 1;
      best = Math.max(best, current);
    } else if (diffDays > 1) {
      current = 1;
    }
  }
  return best;
}

function computeStrongestMonth(workouts: Workout[]): { month: string; count: number } {
  const counts = new Map<number, number>();
  for (const w of workouts) {
    if (!w.completed_at) continue;
    const m = new Date(w.completed_at).getMonth();
    counts.set(m, (counts.get(m) ?? 0) + 1);
  }
  let bestMonth = 0;
  let bestCount = 0;
  for (const [m, c] of counts) {
    if (c > bestCount) {
      bestCount = c;
      bestMonth = m;
    }
  }
  return { month: MONTH_NAMES[bestMonth] ?? '—', count: bestCount };
}

function buildWorkoutBreakdown(workouts: Workout[]): WorkoutTypeBreakdownEntry[] {
  const map = new Map<WorkoutTypeBreakdownEntry['category'], WorkoutTypeBreakdownEntry>();
  for (const w of workouts) {
    const cat = categorizeWorkoutType(w.workout_type);
    const existing = map.get(cat) ?? {
      category: cat,
      label: CATEGORY_LABELS[cat],
      sessionCount: 0,
      totalMinutes: 0,
      totalDistanceMeters: 0,
    };
    existing.sessionCount += 1;
    existing.totalMinutes += w.duration_minutes ?? 0;
    existing.totalDistanceMeters += w.distance_meters ?? 0;
    map.set(cat, existing);
  }
  return [...map.values()].sort((a, b) => b.sessionCount - a.sessionCount);
}

function detectAthleteFocus(
  breakdown: WorkoutTypeBreakdownEntry[],
  cycles: AppDataSnapshot['soloRacePrepCycles']
): 'running' | 'hybrid' | 'general' {
  const running = breakdown.find((b) => b.category === 'running')?.sessionCount ?? 0;
  const hybrid =
    (breakdown.find((b) => b.category === 'hybrid_conditioning')?.sessionCount ?? 0) +
    (breakdown.find((b) => b.category === 'station_training')?.sessionCount ?? 0);
  const hasRunningEvent = cycles.some((c) => c.event_type?.includes('10k') || c.event_type?.includes('marathon'));
  if (hasRunningEvent && running >= hybrid) return 'running';
  if (hybrid > running && hybrid >= 3) return 'hybrid';
  return 'general';
}

function buildEventsSummary(state: AppDataSnapshot, profileId: string, year: number): EventsSummary {
  const races: EventsSummary['races'] = [];

  for (const cycle of state.soloRacePrepCycles) {
    if (cycle.event_date && inYearDate(cycle.event_date, year)) {
      races.push({
        eventName: cycle.event_name,
        eventDate: cycle.event_date,
        finishTimeSeconds: cycle.goal_finish_time_seconds ?? null,
        eventType: cycle.event_type,
        cycleCompleted: cycle.status === 'archived' || !!cycle.event_date,
      });
    }
  }

  if (state.team?.race_date && inYearDate(state.team.race_date, year)) {
    races.push({
      eventName: state.team.race_name,
      eventDate: state.team.race_date,
      finishTimeSeconds: state.team.goal_finish_time_seconds ?? null,
      eventType: state.team.race_type,
      cycleCompleted: true,
    });
  }

  const cyclesCompleted = state.soloRacePrepCycles.filter(
    (c) => c.event_date && inYearDate(c.event_date, year)
  ).length;

  const primaryGoal =
    state.soloRacePrepCycles.find((c) => c.id === state.activeSoloRacePrepCycleId)?.event_name ??
    state.team?.race_name ??
    null;

  return { races, cyclesCompleted, primaryGoal };
}

function buildAccountabilitySummary(state: AppDataSnapshot, profileId: string, year: number): AccountabilitySummary {
  const profileIds = new Set([profileId]);
  const buddyCounts = new Map<string, number>();

  const invites = state.workoutAccountabilityInvites.filter(
    (i) =>
      (i.inviter_profile_id === profileId || i.invitee_profile_id === profileId) &&
      (i.status === 'accepted' || i.status === 'completed') &&
      inYearDate(i.scheduled_at, year)
  );

  for (const inv of invites) {
    const buddyId = inv.inviter_profile_id === profileId ? inv.invitee_profile_id : inv.inviter_profile_id;
    buddyCounts.set(buddyId, (buddyCounts.get(buddyId) ?? 0) + 1);
  }

  let mostActiveBuddyId: string | null = null;
  let mostActiveBuddySessionCount = 0;
  for (const [id, count] of buddyCounts) {
    if (count > mostActiveBuddySessionCount) {
      mostActiveBuddySessionCount = count;
      mostActiveBuddyId = id;
    }
  }

  const buddyProfile = mostActiveBuddyId
    ? state.profiles.find((p) => p.id === mostActiveBuddyId)
    : undefined;

  const interactions = state.accountabilityInteractions.filter(
    (i) =>
      i.sender_profile_id === profileId &&
      inYearDate(i.created_at, year)
  );

  const encouragementsSent = interactions.filter((i) => i.interaction_type === 'encouragement').length;
  const nudgesReceived = state.accountabilityInteractions.filter(
    (i) =>
      i.sender_profile_id !== profileId &&
      inYearDate(i.created_at, year) &&
      invites.some((inv) => inv.id === i.workout_accountability_invite_id)
  ).length;

  const crewSessions = state.workouts.filter(
    (w) =>
      w.profile_id === profileId &&
      !w.skipped &&
      w.completed_at &&
      w.team_id &&
      inYearDate(w.completed_at, year)
  ).length;

  const rescheduled = state.plannedSessions.filter(
    (s) =>
      s.profile_id === profileId &&
      s.status === 'rescheduled' &&
      inYearDate(s.scheduled_date, year)
  ).length;

  const selfCompleted = state.workouts.filter(
    (w) => w.profile_id === profileId && !w.skipped && w.completed_at && inYearDate(w.completed_at, year)
  ).length;

  const completedDates = state.workouts
    .filter((w) => w.profile_id === profileId && !w.skipped && w.completed_at && inYearDate(w.completed_at, year))
    .map((w) => w.completed_at!);

  return {
    accountabilityWorkoutsCompleted: invites.filter((i) => i.status === 'completed' || i.status === 'accepted').length,
    sessionsSharedWithPartner: invites.filter((i) => i.invite_type === 'train_together').length,
    encouragementsSent,
    nudgesReceived,
    crewSessionsCompleted: crewSessions,
    mostActiveBuddyName: buddyProfile?.first_name ?? null,
    mostActiveBuddySessionCount,
    rescheduledInsteadOfSkipped: rescheduled,
    selfCompletedSessions: selfCompleted,
    longestIndependentStreak: computeLongestStreak(completedDates),
    hasSocialAccountability:
      invites.length > 0 || crewSessions > 0 || encouragementsSent > 0 || !!state.racePartnerPair,
  };
}

export function aggregateAnnualRecap(
  state: AppDataSnapshot,
  profileId: string,
  year: number,
  profile?: Profile
): AnnualRecap {
  const yearWorkouts = state.workouts.filter(
    (w) => w.profile_id === profileId && !w.skipped && w.completed_at && inYearDate(w.completed_at, year)
  );

  const yearPlanned = state.plannedSessions.filter(
    (s) => s.profile_id === profileId && inYearDate(s.scheduled_date, year) && s.status !== 'skipped'
  );

  const completedPlanned = yearPlanned.filter((s) => s.status === 'completed').length;
  const totalPlanned = yearPlanned.length;
  const completionRate = totalPlanned > 0 ? completedPlanned / totalPlanned : 0;

  const breakdown = buildWorkoutBreakdown(yearWorkouts);
  const { month: strongestMonth, count: strongestMonthCount } = computeStrongestMonth(yearWorkouts);
  const athleteFocus = detectAthleteFocus(breakdown, state.soloRacePrepCycles);

  const yearScores = state.stationScores.filter(
    (s) => s.profile_id === profileId && inYearDate(s.recorded_at, year)
  );

  const eventsSummary = buildEventsSummary(state, profileId, year);
  const progressSummary = calculateProgressSummary(state.workouts, state.stationScores, profileId, year);
  const accountabilitySummary = buildAccountabilitySummary(state, profileId, year);

  const biggestWin = selectBiggestWin({
    totalCompletedSessions: yearWorkouts.length,
    longestStreakDays: computeLongestStreak(yearWorkouts.map((w) => w.completed_at!)),
    strongestMonth,
    strongestMonthCount,
    eventsSummary,
    progressSummary,
    accountabilitySummary,
  });

  const now = new Date().toISOString();
  return {
    id: generateId(),
    profile_id: profileId,
    recap_year: year,
    generated_at: now,
    total_completed_sessions: yearWorkouts.length,
    total_planned_sessions: totalPlanned,
    completion_rate: Math.round(completionRate * 100) / 100,
    longest_streak_days: computeLongestStreak(yearWorkouts.map((w) => w.completed_at!)),
    total_training_minutes: yearWorkouts.reduce((s, w) => s + (w.duration_minutes ?? 0), 0) || null,
    total_distance_meters: yearWorkouts.reduce((s, w) => s + (w.distance_meters ?? 0), 0) || null,
    workout_type_breakdown: breakdown,
    events_summary: eventsSummary,
    progress_summary: progressSummary,
    accountability_summary: accountabilitySummary,
    biggest_win_type: biggestWin.type,
    biggest_win_value: biggestWin.value,
    next_year_recommendation: buildNextYearRecommendation({
      totalCompletedSessions: yearWorkouts.length,
      completionRate,
      athleteFocus,
      progressSummary,
      eventsSummary,
    }),
    recap_version: ANNUAL_RECAP_VERSION,
    strongest_month: strongestMonthCount > 0 ? strongestMonth : null,
    athlete_focus: athleteFocus,
    created_at: now,
    updated_at: now,
  };
}

export function buildStorySlides(recap: AnnualRecap, profile?: Profile): RecapStorySlide[] {
  const slides: RecapStorySlide[] = [];
  const name = profile?.first_name ?? 'Athlete';
  const year = recap.recap_year;

  slides.push({
    id: 'intro',
    cardType: 'intro',
    title: `Your ${year} in Motion`,
    subtitle: 'Here is what you built.',
    metrics: [],
    heroStat: `${recap.total_completed_sessions} sessions. One stronger version of you.`,
    sharePayload: {
      headline: `${recap.total_completed_sessions} Sessions Completed`,
      statLines: [`${recap.total_completed_sessions} sessions completed`],
    },
    shareable: recap.total_completed_sessions > 0,
  });

  if (recap.total_completed_sessions >= 1) {
    const consistencyMetrics = [
      { label: 'Completed sessions', value: String(recap.total_completed_sessions) },
      {
        label: 'Planned completion',
        value: recap.total_planned_sessions > 0 ? `${Math.round(recap.completion_rate * 100)}%` : '—',
      },
      { label: 'Longest streak', value: `${recap.longest_streak_days} days` },
    ];
    if (recap.strongest_month) {
      consistencyMetrics.push({ label: 'Strongest month', value: recap.strongest_month });
    }
    slides.push({
      id: 'consistency',
      cardType: 'consistency',
      title: 'You kept showing up.',
      subtitle: 'Consistency compounds.',
      metrics: consistencyMetrics,
      sharePayload: {
        headline: `${recap.total_completed_sessions} Sessions Completed`,
        statLines: [
          `Longest Streak: ${recap.longest_streak_days} Days`,
          recap.strongest_month ? `Strongest Month: ${recap.strongest_month}` : '',
        ].filter(Boolean),
      },
      shareable: true,
    });
  }

  const typedSessions = recap.workout_type_breakdown.reduce((s, b) => s + b.sessionCount, 0);
  if (typedSessions >= 3) {
    slides.push({
      id: 'breakdown',
      cardType: 'training_breakdown',
      title: 'What you trained',
      subtitle: recap.athlete_focus === 'running' ? 'Miles and consistency.' : 'Sessions across your plan.',
      metrics: recap.workout_type_breakdown.slice(0, 5).map((b) => ({
        label: b.label,
        value: `${b.sessionCount} sessions`,
      })),
      sharePayload: {
        headline: recap.workout_type_breakdown[0]?.label ?? 'Training mix',
        statLines: recap.workout_type_breakdown.slice(0, 2).map((b) => `${b.sessionCount} ${b.label}`),
      },
      shareable: true,
    });
  }

  if (recap.events_summary.races.length > 0) {
    const race = recap.events_summary.races[0];
    slides.push({
      id: 'events',
      cardType: 'event_moments',
      title: 'Race-day moments',
      subtitle: race.eventName,
      metrics: recap.events_summary.races.slice(0, 3).map((r) => ({
        label: r.eventName,
        value: r.finishTimeSeconds ? formatFinish(r.finishTimeSeconds) : 'Completed',
      })),
      sharePayload: {
        headline: race.eventName,
        eventName: race.eventName,
        finishTime: race.finishTimeSeconds ? formatFinish(race.finishTimeSeconds) : undefined,
        statLines: [race.eventName],
      },
      shareable: true,
    });
  } else if (recap.total_completed_sessions >= 1) {
    slides.push({
      id: 'purpose',
      cardType: 'trained_with_purpose',
      title: 'You trained with purpose.',
      subtitle: recap.events_summary.primaryGoal ?? 'Building toward your next goal.',
      metrics: [
        { label: 'Plan cycles', value: String(recap.events_summary.cyclesCompleted) },
        { label: 'Sessions completed', value: String(recap.total_completed_sessions) },
      ],
      shareable: true,
      sharePayload: {
        headline: 'Trained with purpose',
        statLines: [`${recap.total_completed_sessions} sessions completed`],
      },
    });
  }

  const acc = recap.accountability_summary;
  if (acc.hasSocialAccountability && (acc.accountabilityWorkoutsCompleted > 0 || acc.crewSessionsCompleted > 0)) {
    const metrics = [];
    if (acc.mostActiveBuddyName && acc.mostActiveBuddySessionCount > 0) {
      metrics.push({
        label: 'Accountability buddy',
        value: `${acc.mostActiveBuddyName} — ${acc.mostActiveBuddySessionCount} sessions`,
      });
    }
    if (acc.crewSessionsCompleted > 0) {
      metrics.push({ label: 'Crew sessions', value: String(acc.crewSessionsCompleted) });
    }
    if (acc.encouragementsSent > 0) {
      metrics.push({ label: 'Encouragements sent', value: String(acc.encouragementsSent) });
    }
    slides.push({
      id: 'accountability',
      cardType: 'accountability',
      title: 'You did not do it alone.',
      subtitle: 'Accountability amplified your training.',
      metrics,
      sharePayload: {
        headline: acc.mostActiveBuddyName
          ? `${acc.mostActiveBuddyName} kept you accountable`
          : 'Crew accountability',
        statLines: metrics.map((m) => m.value),
      },
      shareable: true,
    });
  } else if (recap.total_completed_sessions >= 1) {
    slides.push({
      id: 'solo-promise',
      cardType: 'kept_own_promise',
      title: 'You kept your own promise.',
      subtitle: 'Independent consistency.',
      metrics: [
        { label: 'Self-completed sessions', value: String(acc.selfCompletedSessions) },
        { label: 'Longest streak', value: `${acc.longestIndependentStreak} days` },
        { label: 'Rescheduled vs skipped', value: String(acc.rescheduledInsteadOfSkipped) },
      ],
      shareable: true,
      sharePayload: {
        headline: `${acc.selfCompletedSessions} sessions on your own`,
        statLines: [`Longest Streak: ${acc.longestIndependentStreak} Days`],
      },
    });
  }

  if (recap.progress_summary.hasMeasurableProgress) {
    slides.push({
      id: 'progress',
      cardType: 'progress',
      title: 'Your progress showed up.',
      subtitle: 'Measured improvement from your logged training.',
      metrics: recap.progress_summary.items.slice(0, 4).map((i) => ({
        label: i.label,
        value: i.deltaLabel ?? `${i.fromValue} → ${i.toValue}`,
      })),
      sharePayload: {
        headline: recap.progress_summary.items[0]?.deltaLabel ?? 'Progress logged',
        statLines: recap.progress_summary.items.slice(0, 2).map((i) => i.deltaLabel ?? i.label),
      },
      shareable: true,
    });
  } else if (recap.total_completed_sessions >= 1) {
    slides.push({
      id: 'baseline',
      cardType: 'built_baseline',
      title: 'You built a baseline.',
      subtitle: 'Your logged training now gives Veyrivo a stronger starting point for next year.',
      metrics: [{ label: 'Sessions logged', value: String(recap.total_completed_sessions) }],
      shareable: true,
      sharePayload: {
        headline: 'Baseline built',
        statLines: [`${recap.total_completed_sessions} sessions logged`],
      },
    });
  }

  const winHeadline =
    (recap.biggest_win_value.headline as string) ??
    (recap.biggest_win_type === 'longest_streak'
      ? `${recap.longest_streak_days}-day consistency streak`
      : `${recap.total_completed_sessions} sessions completed this year`);

  slides.push({
    id: 'biggest-win',
    cardType: 'biggest_win',
    title: 'Your biggest win',
    subtitle: 'The highlight of your year.',
    heroStat: winHeadline,
    metrics: [],
    sharePayload: {
      headline: winHeadline,
      statLines: [winHeadline],
      eventName: recap.events_summary.races[0]?.eventName,
      finishTime: recap.events_summary.races[0]?.finishTimeSeconds
        ? formatFinish(recap.events_summary.races[0].finishTimeSeconds!)
        : undefined,
    },
    shareable: true,
  });

  slides.push({
    id: 'next-year',
    cardType: 'next_year',
    title: 'Now build on it.',
    subtitle: recap.next_year_recommendation,
    metrics: [{ label: 'Focus', value: recap.next_year_recommendation }],
    sharePayload: {
      headline: 'Next year focus',
      statLines: [recap.next_year_recommendation],
    },
    shareable: false,
  });

  return slides;
}

function formatFinish(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function generateAnnualRecap(input: AnnualRecapInput): AnnualRecapResult {
  const { state, profileId, recapYear, forceRegenerate } = input;
  const profile = state.profiles.find((p) => p.id === profileId);

  const cached = state.annualRecaps.find(
    (r) =>
      r.profile_id === profileId &&
      r.recap_year === recapYear &&
      r.recap_version === ANNUAL_RECAP_VERSION &&
      !forceRegenerate
  );

  if (cached) {
    return { recap: cached, slides: buildStorySlides(cached, profile), fromCache: true };
  }

  const recap = aggregateAnnualRecap(state, profileId, recapYear, profile);

  if (recap.biggest_win_value && !recap.biggest_win_value.headline) {
    const win = selectBiggestWin({
      totalCompletedSessions: recap.total_completed_sessions,
      longestStreakDays: recap.longest_streak_days,
      strongestMonth: recap.strongest_month,
      strongestMonthCount: 0,
      eventsSummary: recap.events_summary,
      progressSummary: recap.progress_summary,
      accountabilitySummary: recap.accountability_summary,
    });
    recap.biggest_win_type = win.type;
    recap.biggest_win_value = { ...win.value, headline: win.headline, detail: win.detail };
  }

  return { recap, slides: buildStorySlides(recap, profile), fromCache: false };
}

export function cacheAnnualRecap(state: AppDataSnapshot, recap: AnnualRecap): AppDataSnapshot {
  const without = state.annualRecaps.filter(
    (r) => !(r.profile_id === recap.profile_id && r.recap_year === recap.recap_year)
  );
  return {
    ...state,
    annualRecaps: [...without, recap],
  };
}
