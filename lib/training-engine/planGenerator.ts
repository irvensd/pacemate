import type {
  BaselineAssessment,
  PlannedSession,
  TrainingPlan,
  TrainingPlanWeek,
  TrainingProfile,
  WeeklyPlan,
} from '@/types';
import { addWeeks, formatDateKey, generateId, getMondayWeekStart, getWeekDays } from '@/lib/utils';
import { buildBaselineAssessments, getBaselineConfidence, hasMinimalBaselines, scheduleBaselineTests } from './baselineEngine';
import { computeGoalContext, GOAL_CONTEXT_DISCLAIMER } from './goalContextEngine';
import { computePhaseSchedule, getPhaseForWeek, getInitialPhase, isRecoveryWeek } from './phasePlanner';
import { ENGINE_VERSION, type GeneratedSessionDraft, type PlanGeneratorInput, type PlanGeneratorOutput } from './planTypes';
import { HYBRID_STANDARD_2025_26 } from './raceSpecs';
import { computeProjection } from './readinessEngine';
import { validateGeneratedPlanSafety } from './validation';
import { getTrainingDayIndices } from './weeklyTemplateEngine';
import {
  getRaceStandardId,
  getWeekOneTemplateIds,
  getWorkoutTemplateFromLibrary,
  isRunningGeneratedSession,
} from './templates/registry';
import { applyEquipmentSubstitutions } from './workoutSubstitutions';
import { WORKOUT_LIBRARY } from './workoutLibrary';

export function generateTrainingPlan(input: PlanGeneratorInput): PlanGeneratorOutput {
  const now = new Date().toISOString();
  const planId = generateId();
  const profileRecordId = generateId();
  const { conservative } = validateGeneratedPlanSafety(input);
  const raceStandardId = getRaceStandardId(input.eventFormat);
  const isRunningPlan = isRunningGeneratedSession(input.eventFormat);

  const baselines = buildBaselineAssessments(input, input.profileId, input.racePrepCycleId);
  const projection = computeProjection(
    baselines,
    [],
    input.previousRaceTimeSeconds
  );
  const projectedSeconds =
    input.currentEstimatedTimeSeconds ?? projection.seconds;
  const goalContext = computeGoalContext(input.goalFinishTimeSeconds, projectedSeconds);

  const trainingProfile: TrainingProfile = {
    id: profileRecordId,
    profile_id: input.profileId,
    race_prep_cycle_id: input.racePrepCycleId,
    planning_mode: 'generated',
    race_standard_id: raceStandardId,
    competition_division: input.competitionDivision,
    weekly_training_days: input.trainingDaysPerWeek,
    preferred_training_days: input.preferredTrainingDays,
    preferred_rest_day: input.preferredRestDay,
    session_duration_preference: input.sessionDurationPreference,
    equipment_profile: input.equipment,
    current_training_frequency: input.currentTrainingFrequency,
    current_weekly_run_volume: input.currentWeeklyRunVolume,
    hybrid_experience_level: input.hybridExperience,
    limitations_mode: input.limitationsMode,
    adaptation_paused: input.limitationsMode === 'injury_medical',
    created_at: now,
    updated_at: now,
  };

  const phase = getInitialPhase(input.raceDate);
  const trainingPlan: TrainingPlan = {
    id: planId,
    profile_id: input.profileId,
    crew_id: null,
    race_prep_cycle_id: input.racePrepCycleId,
    plan_mode: 'generated',
    phase,
    race_standard_version: isRunningPlan ? '1.0' : HYBRID_STANDARD_2025_26.rulesVersion,
    target_time_seconds: input.goalFinishTimeSeconds,
    projection_seconds: projection.available ? projectedSeconds : null,
    projection_confidence: projection.available
      ? projection.confidence === 'high'
        ? 'strong'
        : projection.confidence === 'moderate'
          ? 'developing'
          : 'needs_work'
      : null,
    goal_context_label: goalContext.label,
    status: 'active',
    engine_version: ENGINE_VERSION,
    generated_at: now,
    updated_at: now,
  };

  const { totalWeeks, phases: phaseSchedule } = computePhaseSchedule(input.raceDate);
  const weekStart = getMondayWeekStart();
  const planWeeks: TrainingPlanWeek[] = [];
  const allSessions: GeneratedSessionDraft[] = [];

  const weeksToGenerate = input.isPro ? totalWeeks : 1;

  for (let w = 1; w <= weeksToGenerate; w++) {
    const ws = addWeeks(weekStart, w - 1);
    const weekPhase = getPhaseForWeek(w, phaseSchedule);
    const recovery = isRecoveryWeek(w);
    const weekId = generateId();

    planWeeks.push({
      id: weekId,
      training_plan_id: planId,
      week_number: w,
      week_start_date: formatDateKey(ws),
      phase: weekPhase,
      planned_load: recovery ? 0.7 : 1,
      completed_load: 0,
      adaptation_summary: null,
      is_recovery_week: recovery,
      locked: !input.isPro && w > 1,
      created_at: now,
    });

    const weekSessions = generateWeekSessions({
      input,
      eventFormat: input.eventFormat,
      weekNumber: w,
      weekStart: ws,
      phase: weekPhase,
      isRecovery: recovery,
      conservative,
      baselines,
      planId,
      weekId,
      hasBaselines: hasMinimalBaselines(baselines),
    });
    allSessions.push(...weekSessions);
  }

  return {
    trainingProfile,
    trainingPlan,
    planWeeks,
    baselines,
    sessions: allSessions,
    goalContextLabel: goalContext.label,
    goalContextDescription: `${goalContext.description} ${GOAL_CONTEXT_DISCLAIMER}`,
    confidenceLevel: hasMinimalBaselines(baselines) ? 'moderate' : 'low',
    adaptationPaused: trainingProfile.adaptation_paused,
  };
}

function generateWeekSessions(params: {
  input: PlanGeneratorInput;
  eventFormat?: import('@/types').EventFormat;
  weekNumber: number;
  weekStart: Date;
  phase: import('@/types').PlanPhase;
  isRecovery: boolean;
  conservative: boolean;
  baselines: BaselineAssessment[];
  planId: string;
  weekId: string;
  hasBaselines: boolean;
}): GeneratedSessionDraft[] {
  const { input, weekNumber, weekStart, phase, isRecovery, conservative, baselines } = params;
  const days = getTrainingDayIndices(
    input.trainingDaysPerWeek,
    input.preferredTrainingDays,
    input.preferredRestDay
  );
  const weekDays = getWeekDays(weekStart);
  const templateIds =
    weekNumber === 1
      ? getWeekOneTemplateIds(params.eventFormat, input.trainingDaysPerWeek)
      : getWeekOneTemplateIds(params.eventFormat, input.trainingDaysPerWeek);
  const isRunningPlan = isRunningGeneratedSession(params.eventFormat);

  const sessions: GeneratedSessionDraft[] = [];
  const missingBaselines = scheduleBaselineTests(baselines, 1);

  days.forEach((dayIndex, i) => {
    const date = weekDays.find((d) => d.getDay() === (dayIndex === 7 ? 0 : dayIndex));
    if (!date) return;
    const dateKey = formatDateKey(date);

    let templateId = templateIds[i] ?? templateIds[0];
    if (!params.hasBaselines && weekNumber === 1 && missingBaselines[i]) {
      templateId = 'baseline-assessment';
    }
    if (isRecovery && templateId.includes('threshold')) {
      templateId = 'run-easy-aerobic';
    }
    if (isRunningPlan && templateId.includes('sim')) {
      templateId = 'run-easy-recovery';
    }
    if (conservative && templateId.includes('sim')) {
      templateId = isRunningPlan ? 'run-easy-recovery' : 'hybrid-aerobic';
    }

    const raw = getWorkoutTemplateFromLibrary(templateId, params.eventFormat);
    if (!raw) return;

    const { template, substitutions } = applyEquipmentSubstitutions(
      raw,
      input.equipment
    );

    if (!template.phases.includes(phase) && phase !== 'race_readiness') {
      // fallback to aerobic hybrid in wrong phase
    }

    const duration = mapSessionDuration(input.sessionDurationPreference, template.durationMin, template.durationMax);

    sessions.push({
      templateId: template.id,
      title: template.title,
      workoutType: template.workoutType,
      scheduledDate: dateKey,
      targetDurationMinutes: duration,
      intensity: isRecovery ? 'easy' : template.intensity,
      purpose: template.purpose,
      whyThisMatters: template.whyThisMatters,
      sessionPriority: template.sessionPriority,
      planPhase: phase,
      targetStation: isRunningPlan ? null : template.stationFocus[0] ?? null,
      requiredEquipment: template.requiredEquipment,
      substitutionOptions: substitutions,
      instructions: {
        warmUp: template.warmUp,
        mainSet: template.mainSet,
        coolDown: template.coolDown,
        targetEffort: template.targetEffort,
      },
    });
  });

  return sessions;
}

function mapSessionDuration(
  pref: import('@/types').SessionDurationPreference,
  min: number,
  max: number
): number {
  const map: Record<string, number> = {
    '30': 30,
    '45': 45,
    '60': 60,
    '75': 75,
    '90_plus': 90,
  };
  const target = map[pref] ?? 45;
  return Math.min(max, Math.max(min, target));
}

export function sessionsToPlannedSessions(
  drafts: GeneratedSessionDraft[],
  ctx: {
    profileId: string;
    crewId: string | null;
    soloCycleId: string;
    weeklyPlanId: string;
    trainingPlanId: string;
    trainingPlanWeekId: string;
    preferredTime?: string;
  }
): PlannedSession[] {
  const now = new Date().toISOString();
  return drafts.map((d) => ({
    id: generateId(),
    weekly_plan_id: ctx.weeklyPlanId,
    profile_id: ctx.profileId,
    crew_id: ctx.crewId,
    solo_race_prep_cycle_id: ctx.soloCycleId,
    title: d.title,
    workout_type: d.workoutType,
    scheduled_date: d.scheduledDate,
    scheduled_time: ctx.preferredTime ?? null,
    target_duration_minutes: d.targetDurationMinutes,
    target_distance_meters: null,
    target_station: d.targetStation,
    note: null,
    visibility: 'private',
    status: 'planned',
    completed_workout_id: null,
    skip_reason: null,
    created_at: now,
    updated_at: now,
    training_plan_id: ctx.trainingPlanId,
    training_plan_week_id: ctx.trainingPlanWeekId,
    generated_from_template_id: d.templateId,
    session_priority: d.sessionPriority,
    purpose: d.purpose,
    why_this_matters: d.whyThisMatters,
    intensity: d.intensity,
    required_equipment: d.requiredEquipment,
    substitution_options: d.substitutionOptions,
    plan_phase: d.planPhase,
    plan_origin: 'generated',
    generated_by_engine_version: ENGINE_VERSION,
    instructions: d.instructions,
  }));
}

export function createWeeklyPlanForGenerated(
  profileId: string,
  soloCycleId: string,
  weekStartDate: string,
  targetSessions: number
): WeeklyPlan {
  const now = new Date().toISOString();
  return {
    id: generateId(),
    profile_id: profileId,
    crew_id: null,
    solo_race_prep_cycle_id: soloCycleId,
    week_start_date: weekStartDate,
    weekly_target_sessions: targetSessions,
    created_at: now,
    updated_at: now,
  };
}

export function getPlanInsight(params: {
  baselines: BaselineAssessment[];
  completedLastWeek: number;
  plannedLastWeek: number;
  highRpe: boolean;
  missingStation: string | null;
}): string {
  if (params.missingStation) {
    return `Your running baseline is current. Log a ${params.missingStation} benchmark to improve your race-specific recommendations.`;
  }
  if (params.completedLastWeek >= params.plannedLastWeek && params.plannedLastWeek > 0) {
    return `You completed ${params.completedLastWeek} of ${params.plannedLastWeek} sessions last week. This week adds controlled compromised running.`;
  }
  if (params.highRpe) {
    return 'Your recent effort scores were high. This week keeps intensity steady.';
  }
  return 'Complete baseline sessions and log two weeks of training for a more useful estimate.';
}

export { WORKOUT_LIBRARY };
