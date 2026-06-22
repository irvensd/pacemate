import type { ReadinessBreakdown, Workout, StationScore, WeeklyCommitment } from '@/types';
import { isThisWeek } from './utils';
import { DEMO_USER_ID, DEMO_PARTNER_ID } from './demo/seed';

export function calculateReadiness(
  userId: string,
  partnerId: string,
  workouts: Workout[],
  stationScores: StationScore[],
  userCommitment: WeeklyCommitment | undefined,
  partnerCommitment: WeeklyCommitment | undefined,
  daysToRace: number
): ReadinessBreakdown {
  const userWorkouts = workouts.filter(
    (w) => w.profile_id === userId && !w.skipped && w.completed_at && isThisWeek(w.completed_at)
  );
  const partnerWorkouts = workouts.filter(
    (w) => w.profile_id === partnerId && !w.skipped && w.completed_at && isThisWeek(w.completed_at)
  );

  const userTarget = userCommitment?.weekly_target_sessions ?? 4;
  const partnerTarget = partnerCommitment?.weekly_target_sessions ?? 4;

  const userWorkoutScore = Math.min(userWorkouts.length / userTarget, 1) * 25;
  const partnerWorkoutScore = Math.min(partnerWorkouts.length / partnerTarget, 1) * 25;

  const userStreak = calculateStreak(userId, workouts);
  const partnerStreak = calculateStreak(partnerId, workouts);
  const streakScore = Math.min((userStreak + partnerStreak) / 28, 1) * 25;

  const recentScores = stationScores.filter((s) => isThisWeek(s.recorded_at));
  const stationAverage = recentScores.length > 0 ? Math.min(recentScores.length / 10, 1) * 25 : 12;

  const raceUrgency = daysToRace < 30 ? 5 : daysToRace < 60 ? 3 : 0;

  const score = Math.round(
    Math.min(userWorkoutScore + partnerWorkoutScore + streakScore + stationAverage + raceUrgency, 100)
  );

  return {
    score,
    workoutsThisWeek: userWorkouts.length,
    partnerWorkoutsThisWeek: partnerWorkouts.length,
    streakDays: userStreak,
    partnerStreakDays: partnerStreak,
    stationAverage: Math.round(stationAverage),
  };
}

function calculateStreak(profileId: string, workouts: Workout[]): number {
  const completed = workouts
    .filter((w) => w.profile_id === profileId && !w.skipped && w.completed_at)
    .sort((a, b) => new Date(b.completed_at!).getTime() - new Date(a.completed_at!).getTime());

  if (completed.length === 0) return 0;

  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < 30; i++) {
    const checkDate = new Date(today);
    checkDate.setDate(checkDate.getDate() - i);
    const hasWorkout = completed.some((w) => {
      const d = new Date(w.completed_at!);
      d.setHours(0, 0, 0, 0);
      return d.getTime() === checkDate.getTime();
    });
    if (hasWorkout) streak++;
    else if (i > 0) break;
  }
  return streak;
}

export function getWeeklyFocus(
  userId: string,
  partnerId: string,
  workouts: Workout[],
  stationScores: StationScore[],
  userCommitment: WeeklyCommitment | undefined,
  partnerCommitment: WeeklyCommitment | undefined
): string {
  const userThisWeek = workouts.filter(
    (w) => w.profile_id === userId && !w.skipped && w.completed_at && isThisWeek(w.completed_at)
  ).length;
  const partnerThisWeek = workouts.filter(
    (w) => w.profile_id === partnerId && !w.skipped && w.completed_at && isThisWeek(w.completed_at)
  ).length;

  const userTarget = userCommitment?.weekly_target_sessions ?? 4;
  const partnerTarget = partnerCommitment?.weekly_target_sessions ?? 4;

  if (userThisWeek < userTarget) {
    const behind = userTarget - userThisWeek;
    return `You are ${behind} workout${behind > 1 ? 's' : ''} behind your weekly commitment.`;
  }

  if (partnerThisWeek >= partnerTarget) {
    return `Your partner has completed ${partnerThisWeek} of ${partnerTarget} planned workouts.`;
  }

  const userWallBalls = stationScores.filter(
    (s) => s.station_name === 'wall_balls' && s.profile_id === userId
  );
  const partnerWallBalls = stationScores.filter(
    (s) => s.station_name === 'wall_balls' && s.profile_id === partnerId
  );
  if (userWallBalls.length && partnerWallBalls.length) {
    const userBest = Math.max(...userWallBalls.map((s) => s.score_value));
    const partnerBest = Math.max(...partnerWallBalls.map((s) => s.score_value));
    if (userBest < 80 || partnerBest < 60) {
      return 'Wall balls are your weakest shared station — prioritize volume this week.';
    }
  }

  const day = new Date().getDay();
  if (day >= 4) {
    return 'Schedule a strategy review before Sunday.';
  }

  return 'Stay consistent — your team readiness is trending up.';
}

export function getPartnerStatus(
  partnerId: string,
  workouts: Workout[],
  commitment: WeeklyCommitment | undefined
): 'on_track' | 'needs_attention' | 'resting' | 'catching_up' {
  const today = new Date().getDay();
  const partnerWorkouts = workouts.filter(
    (w) => w.profile_id === partnerId && !w.skipped && w.completed_at && isThisWeek(w.completed_at)
  );
  const target = commitment?.weekly_target_sessions ?? 4;
  const plannedToday = commitment?.planned_days.includes(today);

  const lastWorkout = workouts
    .filter((w) => w.profile_id === partnerId && w.completed_at)
    .sort((a, b) => new Date(b.completed_at!).getTime() - new Date(a.completed_at!).getTime())[0];

  if (lastWorkout) {
    const daysSince = Math.floor(
      (Date.now() - new Date(lastWorkout.completed_at!).getTime()) / (1000 * 60 * 60 * 24)
    );
    if (daysSince >= 3 && plannedToday) return 'needs_attention';
    if (daysSince >= 2 && !plannedToday) return 'resting';
  }

  if (partnerWorkouts.length < target - 1) return 'catching_up';
  return 'on_track';
}

export { DEMO_USER_ID, DEMO_PARTNER_ID };
