import { getSupabaseClient } from '../client';
import { requireSupabaseClient } from '../errors';
import {
  mapBaseline,
  mapTrainingPlan,
  mapTrainingPlanWeek,
  mapTrainingProfile,
} from '../mappers';
import type {
  BaselineAssessment,
  PlannedSession,
  TrainingPlan,
  TrainingPlanWeek,
  TrainingProfile,
  WeeklyPlan,
} from '@/types';
import type { PlanGeneratorOutput } from '@/lib/training-engine/planTypes';
import {
  createWeeklyPlanForGenerated,
  sessionsToPlannedSessions,
} from '@/lib/training-engine/planGenerator';
import { formatDateKey, getMondayWeekStart } from '@/lib/utils';
import { insertSessions, insertWeeklyPlan } from './sessionsRepository';

export async function fetchTrainingProfile(
  userId: string,
  cycleId: string
): Promise<TrainingProfile | null> {
  const supabase = requireSupabaseClient(getSupabaseClient());
  const { data, error } = await supabase
    .from('training_profiles')
    .select('*')
    .eq('profile_id', userId)
    .eq('race_prep_cycle_id', cycleId)
    .maybeSingle();
  if (error) throw error;
  return data ? mapTrainingProfile(data) : null;
}

export async function fetchActiveTrainingPlan(
  userId: string,
  cycleId: string
): Promise<TrainingPlan | null> {
  const supabase = requireSupabaseClient(getSupabaseClient());
  const { data, error } = await supabase
    .from('training_plans')
    .select('*')
    .eq('profile_id', userId)
    .eq('race_prep_cycle_id', cycleId)
    .eq('status', 'active')
    .maybeSingle();
  if (error) throw error;
  return data ? mapTrainingPlan(data) : null;
}

export async function fetchTrainingPlanWeeks(planId: string): Promise<TrainingPlanWeek[]> {
  const supabase = requireSupabaseClient(getSupabaseClient());
  const { data, error } = await supabase
    .from('training_plan_weeks')
    .select('*')
    .eq('training_plan_id', planId)
    .order('week_number');
  if (error) throw error;
  return (data ?? []).map(mapTrainingPlanWeek);
}

export async function persistGeneratedPlan(
  output: PlanGeneratorOutput,
  ctx: {
    profileId: string;
    soloCycleId: string;
    preferredTime?: string;
  }
): Promise<{ weeklyPlan: WeeklyPlan; sessions: PlannedSession[] }> {
  const supabase = requireSupabaseClient(getSupabaseClient());

  const { error: profileError } = await supabase.from('training_profiles').upsert({
    id: output.trainingProfile.id,
    profile_id: output.trainingProfile.profile_id,
    race_prep_cycle_id: output.trainingProfile.race_prep_cycle_id,
    planning_mode: output.trainingProfile.planning_mode,
    race_standard_id: output.trainingProfile.race_standard_id,
    competition_division: output.trainingProfile.competition_division,
    weekly_training_days: output.trainingProfile.weekly_training_days,
    preferred_training_days: output.trainingProfile.preferred_training_days,
    preferred_rest_day: output.trainingProfile.preferred_rest_day,
    session_duration_preference: output.trainingProfile.session_duration_preference,
    equipment_profile: output.trainingProfile.equipment_profile,
    current_training_frequency: output.trainingProfile.current_training_frequency,
    current_weekly_run_volume: output.trainingProfile.current_weekly_run_volume,
    hybrid_experience_level: output.trainingProfile.hybrid_experience_level,
    limitations_mode: output.trainingProfile.limitations_mode,
    adaptation_paused: output.trainingProfile.adaptation_paused,
  });
  if (profileError) throw profileError;

  const { error: planError } = await supabase.from('training_plans').insert({
    id: output.trainingPlan.id,
    profile_id: output.trainingPlan.profile_id,
    crew_id: output.trainingPlan.crew_id,
    race_prep_cycle_id: output.trainingPlan.race_prep_cycle_id,
    plan_mode: output.trainingPlan.plan_mode,
    phase: output.trainingPlan.phase,
    race_standard_version: output.trainingPlan.race_standard_version,
    target_time_seconds: output.trainingPlan.target_time_seconds,
    projection_seconds: output.trainingPlan.projection_seconds,
    projection_confidence: output.trainingPlan.projection_confidence,
    goal_context_label: output.trainingPlan.goal_context_label,
    status: output.trainingPlan.status,
    engine_version: output.trainingPlan.engine_version,
    generated_at: output.trainingPlan.generated_at,
  });
  if (planError) throw planError;

  if (output.planWeeks.length) {
    const { error: weeksError } = await supabase.from('training_plan_weeks').insert(
      output.planWeeks.map((w) => ({
        id: w.id,
        training_plan_id: w.training_plan_id,
        week_number: w.week_number,
        week_start_date: w.week_start_date,
        phase: w.phase,
        planned_load: w.planned_load,
        completed_load: w.completed_load,
        adaptation_summary: w.adaptation_summary,
        is_recovery_week: w.is_recovery_week,
        locked: w.locked,
      }))
    );
    if (weeksError) throw weeksError;
  }

  if (output.baselines.length) {
    const { error: baselineError } = await supabase.from('baseline_assessments').insert(
      output.baselines.map((b) => ({
        id: b.id,
        profile_id: b.profile_id,
        race_prep_cycle_id: b.race_prep_cycle_id,
        metric_type: b.metric_type,
        value: b.value,
        unit: b.unit,
        test_date: b.test_date,
        confidence_level: b.confidence_level,
        notes: b.notes,
      }))
    );
    if (baselineError) throw baselineError;
  }

  const weekStart = getMondayWeekStart();
  const weekKey = formatDateKey(weekStart);
  const weekPlan = output.planWeeks[0];
  const weeklyPlan = createWeeklyPlanForGenerated(
    ctx.profileId,
    ctx.soloCycleId,
    weekKey,
    output.trainingProfile.weekly_training_days
  );

  await insertWeeklyPlan(weeklyPlan);

  const weekSessions = output.sessions.filter((s) => {
    return (
      s.scheduledDate >= weekKey &&
      s.scheduledDate < formatDateKey(new Date(weekStart.getTime() + 7 * 86400000))
    );
  });

  const plannedSessions = sessionsToPlannedSessions(weekSessions, {
    profileId: ctx.profileId,
    crewId: null,
    soloCycleId: ctx.soloCycleId,
    weeklyPlanId: weeklyPlan.id,
    trainingPlanId: output.trainingPlan.id,
    trainingPlanWeekId: weekPlan?.id ?? output.planWeeks[0]?.id ?? '',
    preferredTime: ctx.preferredTime,
  });

  await insertSessions(plannedSessions);

  return { weeklyPlan, sessions: plannedSessions };
}

export async function fetchBaselines(userId: string, cycleId: string): Promise<BaselineAssessment[]> {
  const supabase = requireSupabaseClient(getSupabaseClient());
  const { data, error } = await supabase
    .from('baseline_assessments')
    .select('*')
    .eq('profile_id', userId)
    .eq('race_prep_cycle_id', cycleId);
  if (error) throw error;
  return (data ?? []).map(mapBaseline);
}
