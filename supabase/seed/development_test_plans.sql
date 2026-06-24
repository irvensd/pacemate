-- Training plan metadata for Account A dev cycle

INSERT INTO training_profiles (
  id,
  profile_id,
  race_prep_cycle_id,
  planning_mode,
  race_standard_id,
  competition_division,
  weekly_training_days,
  preferred_training_days,
  preferred_rest_day,
  session_duration_preference,
  equipment_profile,
  current_training_frequency,
  current_weekly_run_volume,
  hybrid_experience_level,
  limitations_mode
)
VALUES (
  '11111111-1111-4111-8111-111111111201',
  ':account_a_uuid',
  '11111111-1111-4111-8111-111111111101',
  'generated',
  'hybrid_singles_open',
  'open',
  4,
  ARRAY[1, 2, 4, 6],
  0,
  'standard',
  '[]',
  '3_4',
  'under_20',
  'some_hybrid',
  'none'
)
ON CONFLICT (profile_id, race_prep_cycle_id) DO NOTHING;

INSERT INTO training_plans (
  id,
  profile_id,
  crew_id,
  race_prep_cycle_id,
  plan_mode,
  phase,
  race_standard_version,
  target_time_seconds,
  goal_context_label,
  status,
  engine_version,
  generated_at
)
VALUES (
  '11111111-1111-4111-8111-111111111202',
  ':account_a_uuid',
  NULL,
  '11111111-1111-4111-8111-111111111101',
  'generated',
  'foundation',
  '1',
  5400,
  'Dev test plan',
  'active',
  '1',
  NOW()
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO training_plan_weeks (
  id,
  training_plan_id,
  week_number,
  week_start_date,
  phase,
  planned_load,
  completed_load,
  is_recovery_week,
  locked
)
VALUES (
  '11111111-1111-4111-8111-111111111203',
  '11111111-1111-4111-8111-111111111202',
  1,
  date_trunc('week', CURRENT_DATE)::date,
  'foundation',
  100,
  0,
  false,
  false
)
ON CONFLICT (id) DO NOTHING;
