-- Development test users (profiles)
-- Replace :account_a_uuid and :account_b_uuid with real auth.users IDs from Supabase Auth.

-- Account A
INSERT INTO profiles (id, first_name, last_name, username, city, experience_level, onboarding_complete)
VALUES (
  ':account_a_uuid',
  'Dev',
  'AccountA',
  'dev_account_a',
  'Austin',
  'intermediate',
  true
)
ON CONFLICT (id) DO UPDATE SET onboarding_complete = true;

INSERT INTO user_preferences (profile_id, training_mode)
VALUES (':account_a_uuid', 'solo')
ON CONFLICT (profile_id) DO NOTHING;

-- Account B (minimal — empty state testing)
INSERT INTO profiles (id, first_name, last_name, username, city, experience_level, onboarding_complete)
VALUES (
  ':account_b_uuid',
  'Dev',
  'AccountB',
  'dev_account_b',
  'Denver',
  'beginner',
  false
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO user_preferences (profile_id, training_mode)
VALUES (':account_b_uuid', 'solo')
ON CONFLICT (profile_id) DO NOTHING;
