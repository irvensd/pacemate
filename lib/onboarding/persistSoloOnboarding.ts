import type {
  OnboardingCommitmentData,
  OnboardingProfileData,
  OnboardingSoloRaceData,
  PlanBuilderInput,
  SoloRacePrepCycle,
  StationName,
} from '@/types';
import { generateId } from '@/lib/utils';
import { eventFormatToLegacyEventType } from '@/lib/onboarding/eventNames';
import { getEventCapabilities } from '@/lib/onboarding/eventCapabilities';
import { parseOptionalTime } from '@/lib/solo/migrateToCrew';
import {
  createCycle,
  upsertCommitment,
} from '@/lib/supabase/repositories/cyclesRepository';
import { upsertProfile } from '@/lib/supabase/repositories/profilesRepository';

export async function persistProfileFromOnboarding(
  userId: string,
  profile: Partial<OnboardingProfileData>
) {
  return upsertProfile(userId, {
    first_name: profile.firstName ?? 'Athlete',
    last_name: profile.lastName ?? '',
    username: profile.username ?? `athlete_${userId.slice(0, 8)}`,
    city: profile.city ?? '',
    avatar_url: profile.avatarUri ?? null,
    experience_level: profile.experienceLevel ?? 'intermediate',
  });
}

export function buildCycleInput(
  userId: string,
  onboardingSoloRace: Partial<OnboardingSoloRaceData>,
  overrides?: Partial<{
    event_name: string;
    event_date: string | null;
    goal_finish_time_seconds: number | null;
    projected_finish_time_seconds: number | null;
    training_days_per_week: number;
    preferred_training_days: number[];
    reminder_time: string | null;
  }>
) {
  const resolvedEventType = onboardingSoloRace.eventFormat
    ? eventFormatToLegacyEventType(onboardingSoloRace.eventFormat)
    : onboardingSoloRace.eventType ?? 'hybrid_singles';
  const eventCaps = getEventCapabilities(onboardingSoloRace.eventFormat);
  const trainingDays = overrides?.training_days_per_week ?? onboardingSoloRace.trainingDaysPerWeek ?? 4;
  const preferredDays =
    overrides?.preferred_training_days ??
    (onboardingSoloRace.preferredTrainingDays?.length
      ? onboardingSoloRace.preferredTrainingDays
      : [1, 2, 4, 6]);

  return {
    event_name: overrides?.event_name ?? onboardingSoloRace.eventName ?? 'My Training',
    event_type: resolvedEventType,
    event_date: overrides?.event_date ?? (onboardingSoloRace.noEventDate ? null : onboardingSoloRace.eventDate ?? null),
    event_city: onboardingSoloRace.eventCity ?? null,
    goal_finish_time_seconds:
      overrides?.goal_finish_time_seconds ??
      (onboardingSoloRace.targetNotSure ? null : parseOptionalTime(onboardingSoloRace.goalFinishTime)),
    projected_finish_time_seconds: overrides?.projected_finish_time_seconds ?? null,
    training_days_per_week: trainingDays,
    main_objective: onboardingSoloRace.mainObjective ?? 'improve_performance',
    reminder_time:
      overrides?.reminder_time ??
      (onboardingSoloRace.noReminder ? null : onboardingSoloRace.reminderTime ?? null),
    preferred_training_days: preferredDays,
    station_focus: (eventCaps.stationFocus
      ? onboardingSoloRace.stationFocus ?? ['running']
      : ['running']) as StationName[],
  };
}

export async function createSoloCycleWithCommitment(
  userId: string,
  onboardingSoloRace: Partial<OnboardingSoloRaceData>,
  onboardingCommitment: Partial<OnboardingCommitmentData>,
  cycleOverrides?: Parameters<typeof buildCycleInput>[2]
): Promise<SoloRacePrepCycle> {
  const input = buildCycleInput(userId, onboardingSoloRace, cycleOverrides);
  const cycle = await createCycle(userId, input);

  await upsertCommitment({
    id: generateId(),
    profile_id: userId,
    team_id: null,
    solo_race_prep_cycle_id: cycle.id,
    weekly_target_sessions:
      onboardingCommitment.weeklyMinimumSessions ?? input.training_days_per_week,
    planned_days: onboardingCommitment.plannedDays ?? input.preferred_training_days,
    accountability_level: onboardingCommitment.accountabilityLevel ?? 'direct',
    preferred_training_time:
      onboardingCommitment.preferredTrainingTime ?? input.reminder_time ?? '06:30',
  });

  return cycle;
}

export function cycleInputFromPlanBuilder(
  input: PlanBuilderInput,
  onboardingSoloRace: Partial<OnboardingSoloRaceData>
) {
  return buildCycleInput('', onboardingSoloRace, {
    event_name: input.eventName,
    event_date: onboardingSoloRace.noEventDate ? null : input.raceDate,
    goal_finish_time_seconds: onboardingSoloRace.targetNotSure ? null : input.goalFinishTimeSeconds,
    projected_finish_time_seconds:
      onboardingSoloRace.useBaselineForLevel !== false ? null : input.currentEstimatedTimeSeconds,
    training_days_per_week: input.trainingDaysPerWeek,
    preferred_training_days: input.preferredTrainingDays,
    reminder_time: input.preferredTrainingTime ?? null,
  });
}
