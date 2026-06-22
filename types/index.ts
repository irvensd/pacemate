export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced' | 'competitive';
export type RaceType = 'doubles' | 'relay' | 'solo';
export type MainGoal =
  | 'finish_strong'
  | 'improve_performance'
  | 'podium'
  | 'train_consistently'
  | 'beat_previous_time';
export type AccountabilityLevel = 'gentle' | 'direct' | 'no_excuses';
export type PartnerStatus = 'on_track' | 'needs_attention' | 'resting' | 'catching_up';
export type WorkoutType =
  | 'run'
  | 'strength'
  | 'hybrid_conditioning'
  | 'sled_push'
  | 'sled_pull'
  | 'row'
  | 'ski_erg'
  | 'farmers_carry'
  | 'sandbag_lunges'
  | 'burpee_broad_jumps'
  | 'wall_balls'
  | 'recovery'
  | 'mobility'
  | 'other';

export type SkipReason = 'sick' | 'injury' | 'work' | 'travel' | 'low_energy' | 'other';

export type StationName =
  | 'running'
  | 'ski_erg'
  | 'sled_push'
  | 'sled_pull'
  | 'burpee_broad_jumps'
  | 'row'
  | 'farmers_carry'
  | 'sandbag_lunges'
  | 'wall_balls';

export type ActivityType =
  | 'workout_completed'
  | 'workout_missed'
  | 'personal_best'
  | 'station_score'
  | 'streak_milestone'
  | 'partner_nudge'
  | 'strategy_note'
  | 'countdown_milestone'
  | 'weekly_commitment_met';

export type ConfidenceLevel = 'strong' | 'developing' | 'needs_work';

export interface Profile {
  id: string;
  first_name: string;
  last_name: string;
  username: string;
  city: string;
  avatar_url: string | null;
  experience_level: ExperienceLevel;
  created_at: string;
}

export interface Team {
  id: string;
  name: string;
  race_name: string;
  race_type: RaceType;
  race_date: string;
  race_city: string;
  goal_finish_time_seconds: number;
  projected_finish_time_seconds: number;
  created_by: string;
  created_at: string;
}

export interface TeamMember {
  id: string;
  team_id: string;
  profile_id: string;
  role: 'owner' | 'partner';
  joined_at: string;
}

export interface WeeklyCommitment {
  id: string;
  profile_id: string;
  team_id: string;
  weekly_target_sessions: number;
  planned_days: number[];
  accountability_level: AccountabilityLevel;
  preferred_training_time: string;
  created_at: string;
}

export interface Workout {
  id: string;
  profile_id: string;
  team_id: string;
  workout_type: WorkoutType;
  title: string;
  completed_at: string | null;
  duration_minutes: number | null;
  distance_meters: number | null;
  perceived_effort: number | null;
  notes: string | null;
  proof_image_url: string | null;
  skipped: boolean;
  skip_reason: SkipReason | null;
  station_focus: StationName | null;
  created_at: string;
}

export interface StationScore {
  id: string;
  profile_id: string;
  team_id: string;
  station_name: StationName;
  score_type: string;
  score_value: number;
  unit: string;
  recorded_at: string;
  notes: string | null;
}

export interface RaceStrategy {
  id: string;
  team_id: string;
  running_pace_target: string;
  fueling_notes: string;
  warmup_notes: string;
  gear_notes: string;
  mental_notes: string;
  handoff_notes: string;
  updated_at: string;
}

export interface RaceStrategySplit {
  id: string;
  race_strategy_id: string;
  station_name: StationName;
  partner_a_percentage: number;
  partner_b_percentage: number;
  notes: string;
}

export interface TeamNote {
  id: string;
  team_id: string;
  profile_id: string;
  content: string;
  created_at: string;
}

export interface ActivityFeedItem {
  id: string;
  team_id: string;
  profile_id: string;
  activity_type: ActivityType;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface Reaction {
  id: string;
  activity_id: string;
  profile_id: string;
  reaction_type: 'fist_bump' | 'like';
  created_at: string;
}

export interface Comment {
  id: string;
  activity_id: string;
  profile_id: string;
  content: string;
  created_at: string;
}

export interface AppNotification {
  id: string;
  profile_id: string;
  type: string;
  title: string;
  body: string;
  read_at: string | null;
  created_at: string;
}

export interface StationStrategyView {
  station_name: StationName;
  label: string;
  your_confidence: ConfidenceLevel;
  partner_confidence: ConfidenceLevel;
  your_recent: string;
  partner_recent: string;
  recommendation: string;
  partner_a_percentage: number;
  partner_b_percentage: number;
}

export interface ReadinessBreakdown {
  score: number;
  workoutsThisWeek: number;
  partnerWorkoutsThisWeek: number;
  streakDays: number;
  partnerStreakDays: number;
  stationAverage: number;
}

export type SubscriptionPlan = 'free' | 'pro' | 'race_pass';

export interface OnboardingProfileData {
  firstName: string;
  lastName: string;
  username: string;
  city: string;
  avatarUri: string | null;
  experienceLevel: ExperienceLevel;
}

export interface OnboardingRaceData {
  eventName: string;
  raceType: RaceType;
  raceDate: string;
  city: string;
  teamName: string;
  goalFinishTime: string;
  currentEstimatedTime: string;
  trainingFrequency: number;
  mainGoal: MainGoal;
}

export interface OnboardingCommitmentData {
  plannedDays: number[];
  preferredTrainingTime: string;
  weeklyMinimumSessions: number;
  accountabilityLevel: AccountabilityLevel;
}

export const STATION_LABELS: Record<StationName, string> = {
  running: 'Running',
  ski_erg: 'Ski Erg',
  sled_push: 'Sled Push',
  sled_pull: 'Sled Pull',
  burpee_broad_jumps: 'Burpee Broad Jumps',
  row: 'Row',
  farmers_carry: 'Farmers Carry',
  sandbag_lunges: 'Sandbag Lunges',
  wall_balls: 'Wall Balls',
};

export const WORKOUT_TYPE_LABELS: Record<WorkoutType, string> = {
  run: 'Run',
  strength: 'Strength',
  hybrid_conditioning: 'Hybrid Conditioning',
  sled_push: 'Sled Push',
  sled_pull: 'Sled Pull',
  row: 'Row',
  ski_erg: 'Ski Erg',
  farmers_carry: 'Farmers Carry',
  sandbag_lunges: 'Sandbag Lunges',
  burpee_broad_jumps: 'Burpee Broad Jumps',
  wall_balls: 'Wall Balls',
  recovery: 'Recovery',
  mobility: 'Mobility',
  other: 'Other',
};

export const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
