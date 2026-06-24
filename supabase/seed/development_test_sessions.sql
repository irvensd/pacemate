-- Planned sessions for Account A (current week)

INSERT INTO weekly_plans (
  id,
  profile_id,
  crew_id,
  solo_race_prep_cycle_id,
  week_start_date,
  weekly_target_sessions
)
VALUES (
  '11111111-1111-4111-8111-111111111301',
  ':account_a_uuid',
  NULL,
  '11111111-1111-4111-8111-111111111101',
  date_trunc('week', CURRENT_DATE)::date,
  4
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO planned_sessions (
  id,
  weekly_plan_id,
  profile_id,
  crew_id,
  solo_race_prep_cycle_id,
  title,
  workout_type,
  scheduled_date,
  scheduled_time,
  target_duration_minutes,
  visibility,
  status,
  plan_origin,
  training_plan_id,
  training_plan_week_id
)
VALUES
  (
    '11111111-1111-4111-8111-111111111302',
    '11111111-1111-4111-8111-111111111301',
    ':account_a_uuid',
    NULL,
    '11111111-1111-4111-8111-111111111101',
    'Easy Run',
    'run',
    (date_trunc('week', CURRENT_DATE) + INTERVAL '1 day')::date,
    '06:30',
    45,
    'private',
    'planned',
    'generated',
    '11111111-1111-4111-8111-111111111202',
    '11111111-1111-4111-8111-111111111203'
  ),
  (
    '11111111-1111-4111-8111-111111111303',
    '11111111-1111-4111-8111-111111111301',
    ':account_a_uuid',
    NULL,
    '11111111-1111-4111-8111-111111111101',
    'Hybrid Conditioning',
    'hybrid_conditioning',
    (date_trunc('week', CURRENT_DATE) + INTERVAL '3 days')::date,
    '06:30',
    50,
    'private',
    'planned',
    'generated',
    '11111111-1111-4111-8111-111111111202',
    '11111111-1111-4111-8111-111111111203'
  )
ON CONFLICT (id) DO NOTHING;
