-- PaceMate Database Schema
-- Run this in Supabase SQL Editor

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Profiles
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  username TEXT UNIQUE NOT NULL,
  city TEXT,
  avatar_url TEXT,
  experience_level TEXT CHECK (experience_level IN ('beginner', 'intermediate', 'advanced', 'competitive')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Teams
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  race_name TEXT NOT NULL,
  race_type TEXT CHECK (race_type IN ('doubles', 'relay', 'solo')) DEFAULT 'doubles',
  race_date DATE NOT NULL,
  race_city TEXT,
  goal_finish_time_seconds INTEGER,
  projected_finish_time_seconds INTEGER,
  created_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Team Members
CREATE TABLE team_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  role TEXT CHECK (role IN ('owner', 'partner')) DEFAULT 'partner',
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(team_id, profile_id)
);

-- Weekly Commitments
CREATE TABLE weekly_commitments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  weekly_target_sessions INTEGER DEFAULT 4,
  planned_days INTEGER[] DEFAULT '{}',
  accountability_level TEXT CHECK (accountability_level IN ('gentle', 'direct', 'no_excuses')) DEFAULT 'direct',
  preferred_training_time TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(profile_id, team_id)
);

-- Workouts
CREATE TABLE workouts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  workout_type TEXT NOT NULL,
  title TEXT,
  completed_at TIMESTAMPTZ,
  duration_minutes INTEGER,
  distance_meters INTEGER,
  perceived_effort INTEGER CHECK (perceived_effort BETWEEN 1 AND 10),
  notes TEXT,
  proof_image_url TEXT,
  skipped BOOLEAN DEFAULT FALSE,
  skip_reason TEXT,
  station_focus TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Station Scores
CREATE TABLE station_scores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  station_name TEXT NOT NULL,
  score_type TEXT NOT NULL,
  score_value NUMERIC NOT NULL,
  unit TEXT,
  recorded_at TIMESTAMPTZ DEFAULT NOW(),
  notes TEXT
);

-- Race Strategies
CREATE TABLE race_strategies (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE UNIQUE,
  running_pace_target TEXT,
  fueling_notes TEXT,
  warmup_notes TEXT,
  gear_notes TEXT,
  mental_notes TEXT,
  handoff_notes TEXT,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Race Strategy Splits
CREATE TABLE race_strategy_splits (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  race_strategy_id UUID REFERENCES race_strategies(id) ON DELETE CASCADE,
  station_name TEXT NOT NULL,
  partner_a_percentage INTEGER CHECK (partner_a_percentage BETWEEN 0 AND 100),
  partner_b_percentage INTEGER CHECK (partner_b_percentage BETWEEN 0 AND 100),
  notes TEXT,
  UNIQUE(race_strategy_id, station_name)
);

-- Team Notes
CREATE TABLE team_notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Activity Feed
CREATE TABLE activity_feed (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Reactions
CREATE TABLE reactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  activity_id UUID REFERENCES activity_feed(id) ON DELETE CASCADE,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  reaction_type TEXT CHECK (reaction_type IN ('fist_bump', 'like')) DEFAULT 'fist_bump',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(activity_id, profile_id)
);

-- Comments
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  activity_id UUID REFERENCES activity_feed(id) ON DELETE CASCADE,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Notifications
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  read_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_workouts_team ON workouts(team_id);
CREATE INDEX idx_workouts_profile ON workouts(profile_id);
CREATE INDEX idx_activity_feed_team ON activity_feed(team_id);
CREATE INDEX idx_team_members_profile ON team_members(profile_id);
CREATE INDEX idx_notifications_profile ON notifications(profile_id);

-- Helper: check team membership
CREATE OR REPLACE FUNCTION is_team_member(p_team_id UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM team_members
    WHERE team_id = p_team_id AND profile_id = auth.uid()
  );
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE weekly_commitments ENABLE ROW LEVEL SECURITY;
ALTER TABLE workouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE station_scores ENABLE ROW LEVEL SECURITY;
ALTER TABLE race_strategies ENABLE ROW LEVEL SECURITY;
ALTER TABLE race_strategy_splits ENABLE ROW LEVEL SECURITY;
ALTER TABLE team_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_feed ENABLE ROW LEVEL SECURITY;
ALTER TABLE reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "Team members can view partner profiles" ON profiles FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM team_members tm1
    JOIN team_members tm2 ON tm1.team_id = tm2.team_id
    WHERE tm1.profile_id = auth.uid() AND tm2.profile_id = profiles.id
  ));

-- Teams policies
CREATE POLICY "Team members can view team" ON teams FOR SELECT USING (is_team_member(id));
CREATE POLICY "Authenticated users can create teams" ON teams FOR INSERT WITH CHECK (auth.uid() = created_by);
CREATE POLICY "Team owners can update team" ON teams FOR UPDATE USING (created_by = auth.uid());

-- Team members policies
CREATE POLICY "Team members can view members" ON team_members FOR SELECT
  USING (is_team_member(team_id));
CREATE POLICY "Users can join teams" ON team_members FOR INSERT WITH CHECK (auth.uid() = profile_id);

-- Weekly commitments
CREATE POLICY "Team members can view commitments" ON weekly_commitments FOR SELECT USING (is_team_member(team_id));
CREATE POLICY "Users can manage own commitments" ON weekly_commitments FOR ALL USING (auth.uid() = profile_id);

-- Workouts
CREATE POLICY "Team members can view workouts" ON workouts FOR SELECT USING (is_team_member(team_id));
CREATE POLICY "Users can manage own workouts" ON workouts FOR ALL USING (auth.uid() = profile_id);

-- Station scores
CREATE POLICY "Team members can view scores" ON station_scores FOR SELECT USING (is_team_member(team_id));
CREATE POLICY "Users can manage own scores" ON station_scores FOR ALL USING (auth.uid() = profile_id);

-- Race strategies
CREATE POLICY "Team members can view strategy" ON race_strategies FOR SELECT USING (is_team_member(team_id));
CREATE POLICY "Team members can manage strategy" ON race_strategies FOR ALL USING (is_team_member(team_id));

-- Strategy splits
CREATE POLICY "Team members can view splits" ON race_strategy_splits FOR SELECT
  USING (EXISTS (SELECT 1 FROM race_strategies rs WHERE rs.id = race_strategy_id AND is_team_member(rs.team_id)));
CREATE POLICY "Team members can manage splits" ON race_strategy_splits FOR ALL
  USING (EXISTS (SELECT 1 FROM race_strategies rs WHERE rs.id = race_strategy_id AND is_team_member(rs.team_id)));

-- Team notes
CREATE POLICY "Team members can view notes" ON team_notes FOR SELECT USING (is_team_member(team_id));
CREATE POLICY "Team members can create notes" ON team_notes FOR INSERT WITH CHECK (is_team_member(team_id) AND auth.uid() = profile_id);

-- Activity feed
CREATE POLICY "Team members can view activity" ON activity_feed FOR SELECT USING (is_team_member(team_id));
CREATE POLICY "Team members can create activity" ON activity_feed FOR INSERT WITH CHECK (is_team_member(team_id));

-- Reactions
CREATE POLICY "Team members can view reactions" ON reactions FOR SELECT
  USING (EXISTS (SELECT 1 FROM activity_feed af WHERE af.id = activity_id AND is_team_member(af.team_id)));
CREATE POLICY "Users can manage own reactions" ON reactions FOR ALL USING (auth.uid() = profile_id);

-- Comments
CREATE POLICY "Team members can view comments" ON comments FOR SELECT
  USING (EXISTS (SELECT 1 FROM activity_feed af WHERE af.id = activity_id AND is_team_member(af.team_id)));
CREATE POLICY "Users can manage own comments" ON comments FOR ALL USING (auth.uid() = profile_id);

-- Notifications
CREATE POLICY "Users can view own notifications" ON notifications FOR SELECT USING (auth.uid() = profile_id);
CREATE POLICY "Users can update own notifications" ON notifications FOR UPDATE USING (auth.uid() = profile_id);

-- Realtime subscriptions (enable in Supabase dashboard for these tables)
-- activity_feed, workouts, notifications, team_notes

-- =====================================================
-- CREW MVP EXTENSIONS (teams table maps to crews)
-- =====================================================

ALTER TABLE teams ADD COLUMN IF NOT EXISTS shared_goal_type TEXT;
ALTER TABLE teams ADD COLUMN IF NOT EXISTS max_members INTEGER DEFAULT 12;

ALTER TABLE team_members ADD COLUMN IF NOT EXISTS status TEXT;
ALTER TABLE team_members ADD COLUMN IF NOT EXISTS last_active_at TIMESTAMPTZ;

-- Crew Invites
CREATE TABLE IF NOT EXISTS crew_invites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  crew_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  invite_code TEXT NOT NULL,
  invite_token TEXT NOT NULL UNIQUE,
  created_by UUID REFERENCES profiles(id),
  expires_at TIMESTAMPTZ,
  max_uses INTEGER,
  uses_count INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Weekly Plans
CREATE TABLE IF NOT EXISTS weekly_plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  crew_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  week_start_date DATE NOT NULL,
  weekly_target_sessions INTEGER DEFAULT 3,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(profile_id, crew_id, week_start_date)
);

-- Planned Sessions
CREATE TABLE IF NOT EXISTS planned_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  weekly_plan_id UUID REFERENCES weekly_plans(id) ON DELETE CASCADE,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  crew_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  workout_type TEXT NOT NULL,
  scheduled_date DATE NOT NULL,
  scheduled_time TEXT,
  target_duration_minutes INTEGER,
  target_distance_meters INTEGER,
  target_station TEXT,
  note TEXT,
  visibility TEXT CHECK (visibility IN ('crew', 'private')) DEFAULT 'crew',
  status TEXT CHECK (status IN ('planned', 'completed', 'skipped', 'rescheduled')) DEFAULT 'planned',
  completed_workout_id UUID REFERENCES workouts(id),
  skip_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Race Partner Pairs
CREATE TABLE IF NOT EXISTS race_partner_pairs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  crew_id UUID REFERENCES teams(id) ON DELETE CASCADE,
  athlete_one_profile_id UUID REFERENCES profiles(id),
  athlete_two_profile_id UUID REFERENCES profiles(id),
  race_name TEXT,
  race_date DATE,
  status TEXT CHECK (status IN ('pending', 'active', 'archived')) DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_planned_sessions_crew ON planned_sessions(crew_id);
CREATE INDEX IF NOT EXISTS idx_planned_sessions_profile ON planned_sessions(profile_id);
CREATE INDEX IF NOT EXISTS idx_weekly_plans_crew ON weekly_plans(crew_id);
CREATE INDEX IF NOT EXISTS idx_crew_invites_code ON crew_invites(invite_code);

ALTER TABLE crew_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE weekly_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE planned_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE race_partner_pairs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Crew members can view invites" ON crew_invites FOR SELECT USING (is_team_member(crew_id));
CREATE POLICY "Crew admins can manage invites" ON crew_invites FOR ALL
  USING (EXISTS (SELECT 1 FROM team_members tm WHERE tm.team_id = crew_id AND tm.profile_id = auth.uid() AND tm.role IN ('admin', 'owner')));

CREATE POLICY "Crew members can view weekly plans" ON weekly_plans FOR SELECT USING (is_team_member(crew_id));
CREATE POLICY "Users manage own weekly plans" ON weekly_plans FOR ALL USING (auth.uid() = profile_id);

CREATE POLICY "Crew members view crew-visible sessions" ON planned_sessions FOR SELECT
  USING (is_team_member(crew_id) AND (visibility = 'crew' OR auth.uid() = profile_id));
CREATE POLICY "Users manage own planned sessions" ON planned_sessions FOR ALL USING (auth.uid() = profile_id);

CREATE POLICY "Race partners view active pair strategy context" ON race_partner_pairs FOR SELECT
  USING (
    is_team_member(crew_id) AND (
      auth.uid() IN (athlete_one_profile_id, athlete_two_profile_id)
      OR EXISTS (SELECT 1 FROM team_members tm WHERE tm.team_id = crew_id AND tm.profile_id = auth.uid() AND tm.role IN ('admin', 'owner'))
    )
  );
CREATE POLICY "Crew admins manage race partner pairs" ON race_partner_pairs FOR ALL
  USING (EXISTS (SELECT 1 FROM team_members tm WHERE tm.team_id = crew_id AND tm.profile_id = auth.uid() AND tm.role IN ('admin', 'owner')));

-- Restrict detailed strategy splits to race partners + admins (crew members see summary via app layer)
DROP POLICY IF EXISTS "Team members can view splits" ON race_strategy_splits;
CREATE POLICY "Race partners can view splits" ON race_strategy_splits FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM race_strategies rs
    JOIN race_partner_pairs rpp ON rpp.crew_id = rs.team_id AND rpp.status = 'active'
    WHERE rs.id = race_strategy_id
    AND (auth.uid() IN (rpp.athlete_one_profile_id, rpp.athlete_two_profile_id)
      OR EXISTS (SELECT 1 FROM team_members tm WHERE tm.team_id = rs.team_id AND tm.profile_id = auth.uid() AND tm.role IN ('admin', 'owner')))
  ));

-- Accountability connections (buddy relationships)
CREATE TABLE IF NOT EXISTS accountability_connections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  requester_profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  recipient_profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  status TEXT CHECK (status IN ('pending', 'accepted', 'declined', 'blocked')) DEFAULT 'pending',
  relationship_type TEXT CHECK (relationship_type IN ('accountability_buddy', 'training_partner')) DEFAULT 'accountability_buddy',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS workout_accountability_invites (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  planned_session_id UUID REFERENCES planned_sessions(id) ON DELETE CASCADE,
  inviter_profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  invitee_profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  invite_type TEXT CHECK (invite_type IN ('train_together', 'keep_accountable')) NOT NULL,
  recurrence_type TEXT CHECK (recurrence_type IN ('one_time', 'weekly', 'custom')) DEFAULT 'one_time',
  scheduled_at TIMESTAMPTZ NOT NULL,
  status TEXT CHECK (status IN ('pending', 'accepted', 'declined', 'completed', 'canceled', 'rescheduled')) DEFAULT 'pending',
  message TEXT,
  linked_session_id UUID REFERENCES planned_sessions(id) ON DELETE SET NULL,
  invite_token TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS accountability_interactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workout_accountability_invite_id UUID REFERENCES workout_accountability_invites(id) ON DELETE CASCADE,
  sender_profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  interaction_type TEXT CHECK (interaction_type IN ('encouragement', 'nudge', 'completion_check', 'comment')) NOT NULL,
  content TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_accountability_connections_requester ON accountability_connections(requester_profile_id);
CREATE INDEX IF NOT EXISTS idx_accountability_connections_recipient ON accountability_connections(recipient_profile_id);
CREATE INDEX IF NOT EXISTS idx_workout_accountability_invites_session ON workout_accountability_invites(planned_session_id);
CREATE INDEX IF NOT EXISTS idx_workout_accountability_invites_invitee ON workout_accountability_invites(invitee_profile_id);
CREATE INDEX IF NOT EXISTS idx_workout_accountability_invites_status ON workout_accountability_invites(status);

ALTER TABLE accountability_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_accountability_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE accountability_interactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own accountability connections" ON accountability_connections FOR SELECT
  USING (auth.uid() IN (requester_profile_id, recipient_profile_id));
CREATE POLICY "Users manage own accountability connections" ON accountability_connections FOR ALL
  USING (auth.uid() IN (requester_profile_id, recipient_profile_id));

CREATE POLICY "Users view own workout accountability invites" ON workout_accountability_invites FOR SELECT
  USING (auth.uid() IN (inviter_profile_id, invitee_profile_id));
CREATE POLICY "Users manage own workout accountability invites" ON workout_accountability_invites FOR ALL
  USING (auth.uid() IN (inviter_profile_id, invitee_profile_id));

CREATE POLICY "Users view accountability interactions on their invites" ON accountability_interactions FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM workout_accountability_invites wai
    WHERE wai.id = workout_accountability_invite_id
    AND auth.uid() IN (wai.inviter_profile_id, wai.invitee_profile_id)
  ));
CREATE POLICY "Users send accountability interactions" ON accountability_interactions FOR INSERT
  WITH CHECK (auth.uid() = sender_profile_id);

-- Annual recaps (Year in Motion)
CREATE TABLE IF NOT EXISTS annual_recaps (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  recap_year INTEGER NOT NULL,
  generated_at TIMESTAMPTZ NOT NULL,
  total_completed_sessions INTEGER DEFAULT 0,
  total_planned_sessions INTEGER DEFAULT 0,
  completion_rate NUMERIC(5,4) DEFAULT 0,
  longest_streak_days INTEGER DEFAULT 0,
  total_training_minutes INTEGER,
  total_distance_meters INTEGER,
  workout_type_breakdown JSONB DEFAULT '[]',
  events_summary JSONB DEFAULT '{}',
  progress_summary JSONB DEFAULT '{}',
  accountability_summary JSONB DEFAULT '{}',
  biggest_win_type TEXT,
  biggest_win_value JSONB DEFAULT '{}',
  next_year_recommendation TEXT,
  recap_version INTEGER DEFAULT 1,
  strongest_month TEXT,
  athlete_focus TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(profile_id, recap_year)
);

CREATE TABLE IF NOT EXISTS annual_recap_shares (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  annual_recap_id UUID REFERENCES annual_recaps(id) ON DELETE CASCADE,
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  share_type TEXT CHECK (share_type IN ('native_share', 'crew_share', 'exported_image')) NOT NULL,
  card_type TEXT,
  privacy_settings JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_annual_recaps_profile_year ON annual_recaps(profile_id, recap_year);
CREATE INDEX IF NOT EXISTS idx_annual_recap_shares_recap ON annual_recap_shares(annual_recap_id);

ALTER TABLE annual_recaps ENABLE ROW LEVEL SECURITY;
ALTER TABLE annual_recap_shares ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own annual recaps" ON annual_recaps FOR SELECT
  USING (auth.uid() = profile_id);
CREATE POLICY "Users manage own annual recaps" ON annual_recaps FOR ALL
  USING (auth.uid() = profile_id);

CREATE POLICY "Users view own annual recap shares" ON annual_recap_shares FOR SELECT
  USING (auth.uid() = profile_id);
CREATE POLICY "Users manage own annual recap shares" ON annual_recap_shares FOR ALL
  USING (auth.uid() = profile_id);

-- =====================================================
-- SOLO BACKEND (see migrations/20250621000000_solo_backend.sql)
-- Apply that migration in Supabase SQL Editor for solo auth + RLS.
-- Dev seeds: supabase/seed/README.md
-- =====================================================
