import type {
  PlannedSession,
  Profile,
  SoloRacePrepCycle,
  TrainingPlan,
  TrainingPlanWeek,
  TrainingProfile,
  WeeklyCommitment,
  WeeklyPlan,
  Workout,
  BaselineAssessment,
} from '@/types';

export function mapProfile(row: Record<string, unknown>): Profile {
  return {
    id: row.id as string,
    first_name: row.first_name as string,
    last_name: row.last_name as string,
    username: row.username as string,
    city: (row.city as string) ?? '',
    avatar_url: (row.avatar_url as string | null) ?? null,
    experience_level: row.experience_level as Profile['experience_level'],
    created_at: row.created_at as string,
  };
}

export function mapSoloCycle(row: Record<string, unknown>): SoloRacePrepCycle {
  return {
    id: row.id as string,
    profile_id: row.profile_id as string,
    event_name: row.event_name as string,
    event_type: row.event_type as SoloRacePrepCycle['event_type'],
    event_date: row.event_date as string | null,
    event_city: (row.event_city as string | null) ?? null,
    goal_finish_time_seconds: row.goal_finish_time_seconds as number | null,
    projected_finish_time_seconds: row.projected_finish_time_seconds as number | null,
    training_days_per_week: row.training_days_per_week as number,
    main_objective: row.main_objective as SoloRacePrepCycle['main_objective'],
    reminder_time: (row.reminder_time as string | null) ?? null,
    preferred_training_days: (row.preferred_training_days as number[]) ?? [],
    station_focus: (row.station_focus as SoloRacePrepCycle['station_focus']) ?? [],
    status: row.status as SoloRacePrepCycle['status'],
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
  };
}

export function mapWeeklyCommitment(row: Record<string, unknown>): WeeklyCommitment {
  return {
    id: row.id as string,
    profile_id: row.profile_id as string,
    team_id: (row.team_id as string | null) ?? null,
    solo_race_prep_cycle_id: (row.solo_race_prep_cycle_id as string | null) ?? null,
    weekly_target_sessions: row.weekly_target_sessions as number,
    planned_days: (row.planned_days as number[]) ?? [],
    accountability_level: row.accountability_level as WeeklyCommitment['accountability_level'],
    preferred_training_time: row.preferred_training_time as string,
    created_at: row.created_at as string,
  };
}

export function mapWeeklyPlan(row: Record<string, unknown>): WeeklyPlan {
  return {
    id: row.id as string,
    profile_id: row.profile_id as string,
    crew_id: (row.crew_id as string | null) ?? null,
    solo_race_prep_cycle_id: (row.solo_race_prep_cycle_id as string | null) ?? null,
    week_start_date: row.week_start_date as string,
    weekly_target_sessions: row.weekly_target_sessions as number,
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
  };
}

export function mapPlannedSession(row: Record<string, unknown>): PlannedSession {
  return {
    id: row.id as string,
    weekly_plan_id: row.weekly_plan_id as string,
    profile_id: row.profile_id as string,
    crew_id: (row.crew_id as string | null) ?? null,
    solo_race_prep_cycle_id: (row.solo_race_prep_cycle_id as string | null) ?? null,
    title: row.title as string,
    workout_type: row.workout_type as PlannedSession['workout_type'],
    scheduled_date: row.scheduled_date as string,
    scheduled_time: (row.scheduled_time as string | null) ?? null,
    target_duration_minutes: row.target_duration_minutes as number | null,
    target_distance_meters: row.target_distance_meters as number | null,
    target_station: (row.target_station as PlannedSession['target_station']) ?? null,
    note: (row.note as string | null) ?? null,
    visibility: (row.visibility as PlannedSession['visibility']) ?? 'private',
    status: row.status as PlannedSession['status'],
    completed_workout_id: (row.completed_workout_id as string | null) ?? null,
    skip_reason: (row.skip_reason as PlannedSession['skip_reason']) ?? null,
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
    training_plan_id: (row.training_plan_id as string | null) ?? null,
    training_plan_week_id: (row.training_plan_week_id as string | null) ?? null,
    generated_from_template_id: (row.generated_from_template_id as string | null) ?? null,
    session_priority: (row.session_priority as PlannedSession['session_priority']) ?? null,
    purpose: (row.purpose as string | null) ?? null,
    why_this_matters: (row.why_this_matters as string | null) ?? null,
    intensity: (row.intensity as string | null) ?? null,
    required_equipment: (row.required_equipment as PlannedSession['required_equipment']) ?? null,
    substitution_options: (row.substitution_options as string[] | null) ?? null,
    plan_phase: (row.plan_phase as PlannedSession['plan_phase']) ?? null,
    plan_origin: (row.plan_origin as PlannedSession['plan_origin']) ?? null,
    generated_by_engine_version: (row.generated_by_engine_version as string | null) ?? null,
    instructions: (row.instructions as PlannedSession['instructions']) ?? null,
    category_label: (row.category_label as string | null) ?? null,
    focus: (row.focus as string | null) ?? null,
    equipment_label: (row.equipment_label as string | null) ?? null,
    workout_blocks: (row.workout_blocks as PlannedSession['workout_blocks']) ?? null,
    original_plan_text: (row.original_plan_text as string | null) ?? null,
  };
}

export function mapWorkout(row: Record<string, unknown>): Workout {
  return {
    id: row.id as string,
    profile_id: row.profile_id as string,
    team_id: (row.team_id as string | null) ?? null,
    solo_race_prep_cycle_id: (row.solo_race_prep_cycle_id as string | null) ?? null,
    workout_type: row.workout_type as Workout['workout_type'],
    title: (row.title as string) ?? '',
    completed_at: (row.completed_at as string | null) ?? null,
    duration_minutes: row.duration_minutes as number | null,
    distance_meters: row.distance_meters as number | null,
    perceived_effort: row.perceived_effort as number | null,
    notes: (row.notes as string | null) ?? null,
    proof_image_url: (row.proof_image_url as string | null) ?? null,
    skipped: Boolean(row.skipped),
    skip_reason: (row.skip_reason as Workout['skip_reason']) ?? null,
    station_focus: (row.station_focus as Workout['station_focus']) ?? null,
    created_at: row.created_at as string,
  };
}

export function mapTrainingProfile(row: Record<string, unknown>): TrainingProfile {
  return {
    id: row.id as string,
    profile_id: row.profile_id as string,
    race_prep_cycle_id: row.race_prep_cycle_id as string,
    planning_mode: row.planning_mode as TrainingProfile['planning_mode'],
    race_standard_id: row.race_standard_id as string,
    competition_division: row.competition_division as TrainingProfile['competition_division'],
    weekly_training_days: row.weekly_training_days as number,
    preferred_training_days: (row.preferred_training_days as number[]) ?? [],
    preferred_rest_day: row.preferred_rest_day as number,
    session_duration_preference: row.session_duration_preference as TrainingProfile['session_duration_preference'],
    equipment_profile: (row.equipment_profile as TrainingProfile['equipment_profile']) ?? [],
    current_training_frequency: row.current_training_frequency as TrainingProfile['current_training_frequency'],
    current_weekly_run_volume: row.current_weekly_run_volume as TrainingProfile['current_weekly_run_volume'],
    hybrid_experience_level: row.hybrid_experience_level as TrainingProfile['hybrid_experience_level'],
    limitations_mode: row.limitations_mode as TrainingProfile['limitations_mode'],
    adaptation_paused: Boolean(row.adaptation_paused),
    created_at: row.created_at as string,
    updated_at: row.updated_at as string,
  };
}

export function mapTrainingPlan(row: Record<string, unknown>): TrainingPlan {
  return {
    id: row.id as string,
    profile_id: row.profile_id as string,
    crew_id: (row.crew_id as string | null) ?? null,
    race_prep_cycle_id: row.race_prep_cycle_id as string,
    plan_mode: row.plan_mode as TrainingPlan['plan_mode'],
    phase: row.phase as TrainingPlan['phase'],
    race_standard_version: row.race_standard_version as string,
    target_time_seconds: row.target_time_seconds as number | null,
    projection_seconds: row.projection_seconds as number | null,
    projection_confidence: (row.projection_confidence as TrainingPlan['projection_confidence']) ?? null,
    goal_context_label: row.goal_context_label as string,
    status: row.status as TrainingPlan['status'],
    engine_version: row.engine_version as string,
    generated_at: row.generated_at as string,
    updated_at: row.updated_at as string,
  };
}

export function mapTrainingPlanWeek(row: Record<string, unknown>): TrainingPlanWeek {
  return {
    id: row.id as string,
    training_plan_id: row.training_plan_id as string,
    week_number: row.week_number as number,
    week_start_date: row.week_start_date as string,
    phase: row.phase as TrainingPlanWeek['phase'],
    planned_load: Number(row.planned_load ?? 0),
    completed_load: Number(row.completed_load ?? 0),
    adaptation_summary: (row.adaptation_summary as string | null) ?? null,
    is_recovery_week: Boolean(row.is_recovery_week),
    locked: Boolean(row.locked),
    created_at: row.created_at as string,
  };
}

export function mapBaseline(row: Record<string, unknown>): BaselineAssessment {
  return {
    id: row.id as string,
    profile_id: row.profile_id as string,
    race_prep_cycle_id: row.race_prep_cycle_id as string,
    metric_type: row.metric_type as string,
    value: Number(row.value),
    unit: row.unit as string,
    test_date: row.test_date as string,
    confidence_level: (row.confidence_level as BaselineAssessment['confidence_level']) ?? 'developing',
    notes: (row.notes as string | null) ?? null,
    created_at: row.created_at as string,
  };
}

export function sessionToRow(session: PlannedSession): Record<string, unknown> {
  return {
    id: session.id,
    weekly_plan_id: session.weekly_plan_id,
    profile_id: session.profile_id,
    crew_id: session.crew_id,
    solo_race_prep_cycle_id: session.solo_race_prep_cycle_id,
    title: session.title,
    workout_type: session.workout_type,
    scheduled_date: session.scheduled_date,
    scheduled_time: session.scheduled_time,
    target_duration_minutes: session.target_duration_minutes,
    target_distance_meters: session.target_distance_meters,
    target_station: session.target_station,
    note: session.note,
    visibility: session.visibility,
    status: session.status,
    completed_workout_id: session.completed_workout_id,
    skip_reason: session.skip_reason,
    training_plan_id: session.training_plan_id,
    training_plan_week_id: session.training_plan_week_id,
    generated_from_template_id: session.generated_from_template_id,
    session_priority: session.session_priority,
    purpose: session.purpose,
    why_this_matters: session.why_this_matters,
    intensity: session.intensity,
    required_equipment: session.required_equipment,
    substitution_options: session.substitution_options,
    plan_phase: session.plan_phase,
    plan_origin: session.plan_origin,
    generated_by_engine_version: session.generated_by_engine_version,
    instructions: session.instructions,
    category_label: session.category_label,
    focus: session.focus,
    equipment_label: session.equipment_label,
    workout_blocks: session.workout_blocks,
    original_plan_text: session.original_plan_text,
  };
}
