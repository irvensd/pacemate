-- Ops: find and clean orphaned rows after deleted auth users (run manually after backup)

-- Profiles without auth.users
-- SELECT p.id FROM profiles p
-- LEFT JOIN auth.users u ON u.id = p.id
-- WHERE u.id IS NULL;

-- Orphan solo cycles
SELECT c.id, c.profile_id, c.event_name
FROM solo_race_prep_cycles c
LEFT JOIN auth.users u ON u.id = c.profile_id
WHERE u.id IS NULL;

-- Orphan training plans
SELECT tp.id, tp.profile_id
FROM training_plans tp
LEFT JOIN auth.users u ON u.id = tp.profile_id
WHERE u.id IS NULL;

-- Orphan planned sessions
SELECT ps.id, ps.profile_id
FROM planned_sessions ps
LEFT JOIN auth.users u ON u.id = ps.profile_id
WHERE u.id IS NULL;

-- Orphan workouts
SELECT w.id, w.profile_id
FROM workouts w
LEFT JOIN auth.users u ON u.id = w.profile_id
WHERE u.id IS NULL;

-- Preferences pointing at missing cycles
SELECT up.profile_id, up.active_solo_race_prep_cycle_id
FROM user_preferences up
LEFT JOIN solo_race_prep_cycles c ON c.id = up.active_solo_race_prep_cycle_id
WHERE up.active_solo_race_prep_cycle_id IS NOT NULL AND c.id IS NULL;

-- Cleanup (uncomment after review):
-- DELETE FROM planned_sessions WHERE profile_id NOT IN (SELECT id FROM auth.users);
-- DELETE FROM training_plans WHERE profile_id NOT IN (SELECT id FROM auth.users);
-- DELETE FROM solo_race_prep_cycles WHERE profile_id NOT IN (SELECT id FROM auth.users);
-- DELETE FROM workouts WHERE profile_id NOT IN (SELECT id FROM auth.users);
-- DELETE FROM profiles WHERE id NOT IN (SELECT id FROM auth.users);
-- UPDATE user_preferences SET active_solo_race_prep_cycle_id = NULL
-- WHERE active_solo_race_prep_cycle_id IS NOT NULL
--   AND active_solo_race_prep_cycle_id NOT IN (SELECT id FROM solo_race_prep_cycles);
