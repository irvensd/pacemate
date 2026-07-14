-- Split account onboarding from training setup (Phase D)
-- account_onboarding_status: not_started | account_created | profile_completed | goal_selected | completed
-- training_setup_status: not_started | in_progress | completed
-- training_category: hybrid_race | running_race | general_performance | null

ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS account_onboarding_status TEXT DEFAULT 'not_started',
  ADD COLUMN IF NOT EXISTS training_setup_status TEXT DEFAULT 'not_started',
  ADD COLUMN IF NOT EXISTS training_category TEXT;

-- Existing fully onboarded users: both complete
UPDATE profiles
SET
  account_onboarding_status = 'completed',
  training_setup_status = 'completed'
WHERE onboarding_complete = true
  AND (
    account_onboarding_status IS NULL
    OR account_onboarding_status = 'not_started'
  );
