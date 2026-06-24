-- Solo race prep cycles for Account A
-- Run after development_test_users.sql

INSERT INTO solo_race_prep_cycles (
  id,
  profile_id,
  event_name,
  event_type,
  event_date,
  event_city,
  goal_finish_time_seconds,
  training_days_per_week,
  main_objective,
  preferred_training_days,
  station_focus,
  status
)
VALUES (
  '11111111-1111-4111-8111-111111111101',
  ':account_a_uuid',
  'Dev Hybrid Test Race',
  'hybrid_singles',
  (CURRENT_DATE + INTERVAL '90 days')::date,
  'Austin',
  5400,
  4,
  'improve_performance',
  ARRAY[1, 2, 4, 6],
  ARRAY['running', 'wall_balls'],
  'active'
)
ON CONFLICT (id) DO NOTHING;

UPDATE user_preferences
SET active_solo_race_prep_cycle_id = '11111111-1111-4111-8111-111111111101'
WHERE profile_id = ':account_a_uuid';

INSERT INTO weekly_commitments (
  id,
  profile_id,
  team_id,
  solo_race_prep_cycle_id,
  weekly_target_sessions,
  planned_days,
  accountability_level,
  preferred_training_time
)
VALUES (
  '11111111-1111-4111-8111-111111111102',
  ':account_a_uuid',
  NULL,
  '11111111-1111-4111-8111-111111111101',
  4,
  ARRAY[1, 2, 4, 6],
  'direct',
  '06:30'
)
ON CONFLICT (id) DO NOTHING;
