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
