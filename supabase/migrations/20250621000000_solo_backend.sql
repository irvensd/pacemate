-- Solo backend migration — run manually in Supabase SQL Editor (dev/staging first)
-- Rollback block at bottom (commented)

-- =====================================================
-- PROFILES
-- =====================================================
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS onboarding_complete BOOLEAN DEFAULT false;

-- =====================================================
-- SOLO RACE PREP CYCLES
-- =====================================================
CREATE TABLE IF NOT EXISTS solo_race_prep_cycles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  event_name TEXT NOT NULL,
  event_type TEXT NOT NULL,
  event_date DATE,
  event_city TEXT,
  goal_finish_time_seconds INTEGER,
  projected_finish_time_seconds INTEGER,
  training_days_per_week INTEGER NOT NULL DEFAULT 4,
  main_objective TEXT NOT NULL DEFAULT 'improve_performance',
  reminder_time TEXT,
  preferred_training_days INTEGER[] DEFAULT '{}',
  station_focus TEXT[] DEFAULT '{}',
  status TEXT CHECK (status IN ('active', 'archived')) DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_solo_cycles_profile ON solo_race_prep_cycles(profile_id);

-- =====================================================
-- USER PREFERENCES
-- =====================================================
CREATE TABLE IF NOT EXISTS user_preferences (
  profile_id UUID PRIMARY KEY REFERENCES profiles(id) ON DELETE CASCADE,
  active_solo_race_prep_cycle_id UUID REFERENCES solo_race_prep_cycles(id) ON DELETE SET NULL,
  training_mode TEXT CHECK (training_mode IN ('solo', 'race_partner', 'crew')) DEFAULT 'solo',
  accountability_notification_preference TEXT DEFAULT 'all',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- TRAINING PROFILES & PLANS
-- =====================================================
CREATE TABLE IF NOT EXISTS training_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  race_prep_cycle_id UUID NOT NULL REFERENCES solo_race_prep_cycles(id) ON DELETE CASCADE,
  planning_mode TEXT CHECK (planning_mode IN ('generated', 'manual')) NOT NULL,
  race_standard_id TEXT NOT NULL DEFAULT '',
  competition_division TEXT NOT NULL DEFAULT 'open',
  weekly_training_days INTEGER NOT NULL DEFAULT 4,
  preferred_training_days INTEGER[] DEFAULT '{}',
  preferred_rest_day INTEGER DEFAULT 0,
  session_duration_preference TEXT DEFAULT 'standard',
  equipment_profile JSONB DEFAULT '[]',
  current_training_frequency TEXT DEFAULT '3_4',
  current_weekly_run_volume TEXT DEFAULT 'under_20',
  hybrid_experience_level TEXT DEFAULT 'some_hybrid',
  limitations_mode TEXT DEFAULT 'none',
  adaptation_paused BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(profile_id, race_prep_cycle_id)
);

CREATE TABLE IF NOT EXISTS training_plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  crew_id UUID REFERENCES teams(id) ON DELETE SET NULL,
  race_prep_cycle_id UUID NOT NULL REFERENCES solo_race_prep_cycles(id) ON DELETE CASCADE,
  plan_mode TEXT CHECK (plan_mode IN ('generated', 'manual')) NOT NULL,
  phase TEXT NOT NULL DEFAULT 'foundation',
  race_standard_version TEXT NOT NULL DEFAULT '1',
  target_time_seconds INTEGER,
  projection_seconds INTEGER,
  projection_confidence TEXT,
  goal_context_label TEXT NOT NULL DEFAULT '',
  status TEXT CHECK (status IN ('active', 'archived')) DEFAULT 'active',
  engine_version TEXT NOT NULL DEFAULT '1',
  generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS training_plan_weeks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  training_plan_id UUID NOT NULL REFERENCES training_plans(id) ON DELETE CASCADE,
  week_number INTEGER NOT NULL,
  week_start_date DATE NOT NULL,
  phase TEXT NOT NULL DEFAULT 'foundation',
  planned_load NUMERIC DEFAULT 0,
  completed_load NUMERIC DEFAULT 0,
  adaptation_summary TEXT,
  is_recovery_week BOOLEAN DEFAULT false,
  locked BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS baseline_assessments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  race_prep_cycle_id UUID NOT NULL REFERENCES solo_race_prep_cycles(id) ON DELETE CASCADE,
  metric_type TEXT NOT NULL,
  value NUMERIC NOT NULL,
  unit TEXT NOT NULL,
  test_date DATE NOT NULL,
  confidence_level TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- ALTER EXISTING TABLES FOR SOLO
-- =====================================================
ALTER TABLE weekly_commitments ALTER COLUMN team_id DROP NOT NULL;
ALTER TABLE weekly_commitments ADD COLUMN IF NOT EXISTS solo_race_prep_cycle_id UUID REFERENCES solo_race_prep_cycles(id) ON DELETE CASCADE;

ALTER TABLE weekly_plans ALTER COLUMN crew_id DROP NOT NULL;
ALTER TABLE weekly_plans ADD COLUMN IF NOT EXISTS solo_race_prep_cycle_id UUID REFERENCES solo_race_prep_cycles(id) ON DELETE CASCADE;

ALTER TABLE planned_sessions ALTER COLUMN crew_id DROP NOT NULL;
ALTER TABLE planned_sessions ADD COLUMN IF NOT EXISTS solo_race_prep_cycle_id UUID REFERENCES solo_race_prep_cycles(id) ON DELETE CASCADE;
ALTER TABLE planned_sessions ADD COLUMN IF NOT EXISTS training_plan_id UUID REFERENCES training_plans(id) ON DELETE SET NULL;
ALTER TABLE planned_sessions ADD COLUMN IF NOT EXISTS training_plan_week_id UUID REFERENCES training_plan_weeks(id) ON DELETE SET NULL;
ALTER TABLE planned_sessions ADD COLUMN IF NOT EXISTS generated_from_template_id TEXT;
ALTER TABLE planned_sessions ADD COLUMN IF NOT EXISTS session_priority TEXT;
ALTER TABLE planned_sessions ADD COLUMN IF NOT EXISTS purpose TEXT;
ALTER TABLE planned_sessions ADD COLUMN IF NOT EXISTS why_this_matters TEXT;
ALTER TABLE planned_sessions ADD COLUMN IF NOT EXISTS intensity TEXT;
ALTER TABLE planned_sessions ADD COLUMN IF NOT EXISTS required_equipment JSONB;
ALTER TABLE planned_sessions ADD COLUMN IF NOT EXISTS substitution_options JSONB;
ALTER TABLE planned_sessions ADD COLUMN IF NOT EXISTS plan_phase TEXT;
ALTER TABLE planned_sessions ADD COLUMN IF NOT EXISTS plan_origin TEXT;
ALTER TABLE planned_sessions ADD COLUMN IF NOT EXISTS generated_by_engine_version TEXT;
ALTER TABLE planned_sessions ADD COLUMN IF NOT EXISTS instructions JSONB;
ALTER TABLE planned_sessions ADD COLUMN IF NOT EXISTS category_label TEXT;
ALTER TABLE planned_sessions ADD COLUMN IF NOT EXISTS focus TEXT;
ALTER TABLE planned_sessions ADD COLUMN IF NOT EXISTS equipment_label TEXT;
ALTER TABLE planned_sessions ADD COLUMN IF NOT EXISTS workout_blocks JSONB;
ALTER TABLE planned_sessions ADD COLUMN IF NOT EXISTS original_plan_text TEXT;
ALTER TABLE planned_sessions ADD COLUMN IF NOT EXISTS rescheduled_from_date DATE;

ALTER TABLE workouts ALTER COLUMN team_id DROP NOT NULL;
ALTER TABLE workouts ADD COLUMN IF NOT EXISTS solo_race_prep_cycle_id UUID REFERENCES solo_race_prep_cycles(id) ON DELETE SET NULL;
ALTER TABLE workouts ADD COLUMN IF NOT EXISTS planned_session_id UUID REFERENCES planned_sessions(id) ON DELETE SET NULL;

ALTER TABLE activity_feed ADD COLUMN IF NOT EXISTS solo_race_prep_cycle_id UUID REFERENCES solo_race_prep_cycles(id) ON DELETE SET NULL;
ALTER TABLE activity_feed ALTER COLUMN team_id DROP NOT NULL;

-- Fix team_members role enum for policy compatibility
ALTER TABLE team_members DROP CONSTRAINT IF EXISTS team_members_role_check;
ALTER TABLE team_members ADD CONSTRAINT team_members_role_check
  CHECK (role IN ('owner', 'partner', 'admin', 'member', 'race_partner'));

-- =====================================================
-- AUTH: auto-create profile on sign-up
-- =====================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, first_name, last_name, username, onboarding_complete)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'first_name', 'Athlete'),
    COALESCE(NEW.raw_user_meta_data->>'last_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'username', 'athlete_' || substr(NEW.id::text, 1, 8)),
    false
  )
  ON CONFLICT (id) DO NOTHING;
  INSERT INTO public.user_preferences (profile_id) VALUES (NEW.id)
  ON CONFLICT (profile_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =====================================================
-- RLS: NEW TABLES
-- =====================================================
ALTER TABLE solo_race_prep_cycles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE training_plan_weeks ENABLE ROW LEVEL SECURITY;
ALTER TABLE baseline_assessments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users manage own solo cycles" ON solo_race_prep_cycles FOR ALL
  USING (auth.uid() = profile_id) WITH CHECK (auth.uid() = profile_id);

CREATE POLICY "Users manage own preferences" ON user_preferences FOR ALL
  USING (auth.uid() = profile_id) WITH CHECK (auth.uid() = profile_id);

CREATE POLICY "Users manage own training profiles" ON training_profiles FOR ALL
  USING (auth.uid() = profile_id) WITH CHECK (auth.uid() = profile_id);

CREATE POLICY "Users manage own training plans" ON training_plans FOR ALL
  USING (auth.uid() = profile_id) WITH CHECK (auth.uid() = profile_id);

CREATE POLICY "Users manage own plan weeks" ON training_plan_weeks FOR ALL
  USING (EXISTS (
    SELECT 1 FROM training_plans tp WHERE tp.id = training_plan_id AND tp.profile_id = auth.uid()
  ));

CREATE POLICY "Users manage own baselines" ON baseline_assessments FOR ALL
  USING (auth.uid() = profile_id) WITH CHECK (auth.uid() = profile_id);

-- Solo-friendly policies on existing tables
CREATE POLICY "Users manage solo weekly commitments" ON weekly_commitments FOR ALL
  USING (auth.uid() = profile_id AND (team_id IS NULL OR is_team_member(team_id)))
  WITH CHECK (auth.uid() = profile_id);

CREATE POLICY "Users manage solo weekly plans" ON weekly_plans FOR ALL
  USING (auth.uid() = profile_id AND (crew_id IS NULL OR is_team_member(crew_id)))
  WITH CHECK (auth.uid() = profile_id);

CREATE POLICY "Users manage solo workouts" ON workouts FOR ALL
  USING (auth.uid() = profile_id AND (team_id IS NULL OR is_team_member(team_id)))
  WITH CHECK (auth.uid() = profile_id);

CREATE POLICY "Users view own solo activity" ON activity_feed FOR SELECT
  USING (auth.uid() = profile_id OR (team_id IS NOT NULL AND is_team_member(team_id)));

CREATE POLICY "Users create own solo activity" ON activity_feed FOR INSERT
  WITH CHECK (auth.uid() = profile_id AND (team_id IS NULL OR is_team_member(team_id)));

-- =====================================================
-- ROLLBACK (run manually if migration fails — dev only)
-- =====================================================
-- DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
-- DROP FUNCTION IF EXISTS public.handle_new_user();
-- DROP POLICY IF EXISTS "Users manage own solo cycles" ON solo_race_prep_cycles;
-- ... (drop new policies, then new tables in reverse dependency order)
