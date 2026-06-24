export type TrainingMode = 'solo' | 'race_partner' | 'crew';

export type SoloEventType =
  | 'hybrid_singles'
  | 'hybrid_doubles'
  | '5k'
  | '10k'
  | 'half_marathon'
  | 'marathon'
  | 'general_hybrid'
  | 'custom';

export interface SoloRacePrepCycle {
  id: string;
  profile_id: string;
  event_name: string;
  event_type: SoloEventType;
  event_date: string | null;
  event_city: string | null;
  goal_finish_time_seconds: number | null;
  projected_finish_time_seconds: number | null;
  training_days_per_week: number;
  main_objective: MainGoal;
  reminder_time: string | null;
  preferred_training_days: number[];
  station_focus: StationName[];
  status: 'active' | 'archived';
  created_at: string;
  updated_at: string;
}

/** Race countdown / strategy context for solo or crew */
export interface RaceContext {
  id: string;
  race_name: string;
  race_date: string;
  race_city: string;
  goal_finish_time_seconds: number;
  projected_finish_time_seconds: number;
}

export type ExperienceLevel = 'beginner' | 'intermediate' | 'advanced' | 'competitive';
export type RaceType = 'doubles' | 'relay' | 'solo';
export type MainGoal =
  | 'finish_strong'
  | 'improve_performance'
  | 'podium'
  | 'train_consistently'
  | 'beat_previous_time';
export type AccountabilityLevel = 'gentle' | 'direct' | 'no_excuses';
export type AccountabilityConnectionStatus = 'pending' | 'accepted' | 'declined' | 'blocked';
export type AccountabilityRelationshipType = 'accountability_buddy' | 'training_partner';
export type WorkoutInviteType = 'train_together' | 'keep_accountable';
export type WorkoutInviteRecurrence = 'one_time' | 'weekly' | 'custom';
export type WorkoutAccountabilityInviteStatus =
  | 'pending'
  | 'accepted'
  | 'declined'
  | 'completed'
  | 'canceled'
  | 'rescheduled';
export type AccountabilityInteractionType =
  | 'encouragement'
  | 'nudge'
  | 'completion_check'
  | 'comment';
export type SharedWorkoutStatus =
  | 'planned'
  | 'one_completed'
  | 'both_completed'
  | 'rescheduled'
  | 'missed';
export type AccountabilityNotificationPreference = 'all' | 'important_only' | 'none';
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

export type SharedGoalType =
  | 'hybrid_race'
  | 'running_race'
  | 'general_training'
  | 'other';

export type CrewMemberRole = 'admin' | 'race_partner' | 'member';

export type SessionVisibility = 'crew' | 'private';

export type PlannedSessionStatus = 'planned' | 'completed' | 'skipped' | 'rescheduled';

export type PlanningMode = 'generated' | 'manual';
export type PlanSource = 'veyrivo_guided' | 'imported' | 'simple_manual';
export type PlanPhase = 'foundation' | 'build' | 'race_specific' | 'taper' | 'race_readiness';
export type SessionPriority = 'essential' | 'important' | 'optional';
export type PlanOrigin = 'manual' | 'generated' | 'imported';
export type WorkoutBlockKind = 'warm_up' | 'main' | 'finisher' | 'other';
export type CompetitionDivision = 'women_open' | 'men_open' | 'women_pro' | 'men_pro';
export type SessionDurationPreference = '30' | '45' | '60' | '75' | '90_plus';
export type TrainingFrequencyBand = '0_1' | '2_3' | '4_5' | '6_plus';
export type RunVolumeBand = 'none' | '1_5km' | '6_15km' | '16_30km' | '30_plus';
export type HybridExperienceLevel =
  | 'first_event'
  | 'one_event'
  | 'multiple_events'
  | 'competitive';
export type ConfidenceBand = 'building' | 'consistent' | 'strong' | 'competitive';
export type LimitationsMode = 'none' | 'lower_impact' | 'limited_equipment' | 'injury_medical';
export type TwiceDailyOption = 'no' | 'sometimes' | 'yes';

export type EquipmentItem =
  | 'treadmill'
  | 'outdoor_running'
  | 'ski_erg'
  | 'row_erg'
  | 'sled_push'
  | 'sled_pull'
  | 'kettlebells'
  | 'dumbbells'
  | 'barbell'
  | 'wall_ball_target'
  | 'sandbags'
  | 'medicine_ball'
  | 'pull_up_bar'
  | 'commercial_gym'
  | 'hybrid_race_gym'
  | 'apartment_gym'
  | 'home_only';

export interface WorkoutInstructions {
  warmUp: string;
  mainSet: string;
  coolDown: string;
  targetEffort: string;
}

export interface WorkoutBlock {
  kind: WorkoutBlockKind;
  title?: string | null;
  items: string[];
}

export interface StructuredSessionMeta {
  categoryLabel?: string | null;
  focus?: string | null;
  equipment?: string | null;
  blocks?: WorkoutBlock[] | null;
  originalPlanText?: string | null;
}

export interface PlanBuilderInput {
  eventName: string;
  eventType: SoloEventType;
  eventFormat?: EventFormat;
  competitionDivision: CompetitionDivision;
  raceDate: string;
  raceCity?: string;
  goalFinishTimeSeconds: number | null;
  previousRaceTimeSeconds: number | null;
  currentEstimatedTimeSeconds: number | null;
  trainingDaysPerWeek: 3 | 4 | 5 | 6;
  preferredTrainingDays: number[];
  preferredRestDay: number;
  sessionDurationPreference: SessionDurationPreference;
  preferredTrainingTime?: string;
  longSessionDay: number;
  twiceDaily: TwiceDailyOption;
  currentTrainingFrequency: TrainingFrequencyBand;
  currentWeeklyRunVolume: RunVolumeBand;
  hybridExperience: HybridExperienceLevel;
  recentRaceResult?: string;
  confidenceBand: ConfidenceBand;
  equipment: EquipmentItem[];
  equipmentPreset?: string;
  baselines: Partial<Record<string, number | string>>;
  limitationsMode: LimitationsMode;
  continueDespiteLimitation?: boolean;
}

export interface TrainingProfile {
  id: string;
  profile_id: string;
  race_prep_cycle_id: string;
  planning_mode: PlanningMode;
  race_standard_id: string;
  competition_division: CompetitionDivision;
  weekly_training_days: number;
  preferred_training_days: number[];
  preferred_rest_day: number;
  session_duration_preference: SessionDurationPreference;
  equipment_profile: EquipmentItem[];
  current_training_frequency: TrainingFrequencyBand;
  current_weekly_run_volume: RunVolumeBand;
  hybrid_experience_level: HybridExperienceLevel;
  limitations_mode: LimitationsMode;
  adaptation_paused: boolean;
  created_at: string;
  updated_at: string;
}

export interface BaselineAssessment {
  id: string;
  profile_id: string;
  race_prep_cycle_id: string;
  metric_type: string;
  value: number;
  unit: string;
  test_date: string;
  confidence_level: ConfidenceLevel;
  notes: string | null;
  created_at: string;
}

export interface TrainingPlan {
  id: string;
  profile_id: string;
  crew_id: string | null;
  race_prep_cycle_id: string;
  plan_mode: PlanningMode;
  phase: PlanPhase;
  race_standard_version: string;
  target_time_seconds: number | null;
  projection_seconds: number | null;
  projection_confidence: ConfidenceLevel | null;
  goal_context_label: string;
  status: 'active' | 'archived';
  engine_version: string;
  generated_at: string;
  updated_at: string;
}

export interface TrainingPlanWeek {
  id: string;
  training_plan_id: string;
  week_number: number;
  week_start_date: string;
  phase: PlanPhase;
  planned_load: number;
  completed_load: number;
  adaptation_summary: string | null;
  is_recovery_week: boolean;
  locked: boolean;
  created_at: string;
}

export interface PlanAdjustment {
  id: string;
  training_plan_id: string;
  training_plan_week_id: string | null;
  trigger_type: string;
  previous_plan_summary: string;
  new_plan_summary: string;
  explanation: string;
  created_at: string;
}

export interface WorkoutTemplate {
  id: string;
  title: string;
  category:
    | 'running'
    | 'strength'
    | 'station_capacity'
    | 'hybrid'
    | 'recovery'
    | 'baseline';
  purpose: string;
  requiredEquipment: EquipmentItem[];
  intensity: 'easy' | 'moderate' | 'hard';
  durationMin: number;
  durationMax: number;
  warmUp: string;
  mainSet: string;
  coolDown: string;
  targetEffort: string;
  whyThisMatters: string;
  progression: string;
  regression: string;
  stationFocus: StationName[];
  phases: PlanPhase[];
  workoutType: WorkoutType;
  sessionPriority: SessionPriority;
  swapGroup: string;
}

export type RacePartnerPairStatus = 'pending' | 'active' | 'archived';

export type ActivityType =
  | 'workout_completed'
  | 'workout_missed'
  | 'workout_planned'
  | 'workout_skipped'
  | 'workout_moved'
  | 'personal_best'
  | 'station_score'
  | 'streak_milestone'
  | 'partner_nudge'
  | 'strategy_note'
  | 'countdown_milestone'
  | 'weekly_commitment_met'
  | 'weekly_plan_completed'
  | 'crew_member_joined'
  | 'race_partners_selected'
  | 'shared_note_posted'
  | 'nudge_sent'
  | 'accountability_invite'
  | 'accountability_nudge'
  | 'buddy_workout_completed'
  | 'year_in_motion_shared';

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
  shared_goal_type?: SharedGoalType;
  goal_finish_time_seconds: number;
  projected_finish_time_seconds: number;
  max_members?: number;
  created_by: string;
  created_at: string;
}

/** Crew is the product term; Team is kept for backward compatibility */
export type Crew = Team;

export interface TeamMember {
  id: string;
  team_id: string;
  profile_id: string;
  role: CrewMemberRole | 'owner' | 'partner';
  status?: PartnerStatus;
  last_active_at?: string | null;
  joined_at: string;
}

export type CrewMember = TeamMember;

export interface CrewInvite {
  id: string;
  crew_id: string;
  invite_code: string;
  invite_token: string;
  created_by: string;
  expires_at: string | null;
  max_uses: number | null;
  uses_count: number;
  is_active: boolean;
  created_at: string;
}

export interface WeeklyPlan {
  id: string;
  profile_id: string;
  crew_id: string | null;
  solo_race_prep_cycle_id?: string | null;
  week_start_date: string;
  weekly_target_sessions: number;
  created_at: string;
  updated_at: string;
}

export interface PlannedSession {
  id: string;
  weekly_plan_id: string;
  profile_id: string;
  crew_id: string | null;
  solo_race_prep_cycle_id?: string | null;
  title: string;
  workout_type: WorkoutType;
  scheduled_date: string;
  scheduled_time: string | null;
  target_duration_minutes: number | null;
  target_distance_meters: number | null;
  target_station: StationName | null;
  note: string | null;
  visibility: SessionVisibility;
  status: PlannedSessionStatus;
  completed_workout_id: string | null;
  skip_reason: SkipReason | null;
  created_at: string;
  updated_at: string;
  /** Training engine fields (optional for manual sessions) */
  training_plan_id?: string | null;
  training_plan_week_id?: string | null;
  generated_from_template_id?: string | null;
  session_priority?: SessionPriority | null;
  purpose?: string | null;
  why_this_matters?: string | null;
  intensity?: string | null;
  required_equipment?: EquipmentItem[] | null;
  substitution_options?: string[] | null;
  plan_phase?: PlanPhase | null;
  plan_origin?: PlanOrigin | null;
  generated_by_engine_version?: string | null;
  instructions?: WorkoutInstructions | null;
  category_label?: string | null;
  focus?: string | null;
  equipment_label?: string | null;
  workout_blocks?: WorkoutBlock[] | null;
  original_plan_text?: string | null;
}

export interface RacePartnerPair {
  id: string;
  crew_id: string;
  athlete_one_profile_id: string;
  athlete_two_profile_id: string;
  race_name: string;
  race_date: string;
  status: RacePartnerPairStatus;
  created_at: string;
}

export interface AccountabilityConnection {
  id: string;
  requester_profile_id: string;
  recipient_profile_id: string;
  status: AccountabilityConnectionStatus;
  relationship_type: AccountabilityRelationshipType;
  created_at: string;
  updated_at: string;
}

export interface WorkoutAccountabilityInvite {
  id: string;
  planned_session_id: string;
  inviter_profile_id: string;
  invitee_profile_id: string;
  invite_type: WorkoutInviteType;
  recurrence_type: WorkoutInviteRecurrence;
  scheduled_at: string;
  status: WorkoutAccountabilityInviteStatus;
  message: string | null;
  linked_session_id: string | null;
  invite_token: string | null;
  created_at: string;
  updated_at: string;
}

export interface AccountabilityInteraction {
  id: string;
  workout_accountability_invite_id: string;
  sender_profile_id: string;
  interaction_type: AccountabilityInteractionType;
  content: string | null;
  created_at: string;
}

export interface BuddyVisibleSessionSummary {
  sessionId: string;
  title: string;
  scheduledDate: string;
  scheduledTime: string | null;
  status: PlannedSessionStatus;
  workoutType: WorkoutType;
}

export type AnnualRecapCardType =
  | 'intro'
  | 'consistency'
  | 'training_breakdown'
  | 'event_moments'
  | 'trained_with_purpose'
  | 'accountability'
  | 'kept_own_promise'
  | 'progress'
  | 'built_baseline'
  | 'biggest_win'
  | 'next_year';

export type AnnualRecapBiggestWinType =
  | 'longest_streak'
  | 'highest_training_month'
  | 'first_completed_race'
  | 'completed_plan_cycle'
  | 'running_improvement'
  | 'station_improvement'
  | 'consistency_recovery'
  | 'accountability_sessions'
  | 'total_sessions';

export type AnnualRecapShareType = 'native_share' | 'crew_share' | 'exported_image';

export type YearInMotionDemoVariant = 'hybrid' | 'running' | 'low_data';

export interface WorkoutTypeBreakdownEntry {
  category: 'running' | 'strength' | 'hybrid_conditioning' | 'recovery_mobility' | 'station_training' | 'other';
  label: string;
  sessionCount: number;
  totalMinutes: number;
  totalDistanceMeters: number;
}

export interface EventsSummaryEntry {
  eventName: string;
  eventDate: string | null;
  finishTimeSeconds: number | null;
  eventType: string | null;
  cycleCompleted: boolean;
}

export interface EventsSummary {
  races: EventsSummaryEntry[];
  cyclesCompleted: number;
  primaryGoal: string | null;
}

export interface ProgressSummaryEntry {
  metric: string;
  label: string;
  fromValue: string;
  toValue: string;
  deltaLabel: string | null;
}

export interface ProgressSummary {
  items: ProgressSummaryEntry[];
  hasMeasurableProgress: boolean;
}

export interface AccountabilitySummary {
  accountabilityWorkoutsCompleted: number;
  sessionsSharedWithPartner: number;
  encouragementsSent: number;
  nudgesReceived: number;
  crewSessionsCompleted: number;
  mostActiveBuddyName: string | null;
  mostActiveBuddySessionCount: number;
  rescheduledInsteadOfSkipped: number;
  selfCompletedSessions: number;
  longestIndependentStreak: number;
  hasSocialAccountability: boolean;
}

export interface SharePrivacySettings {
  includeName: boolean;
  includeEventName: boolean;
  includeFinishTime: boolean;
  includeExactTrainingNumbers: boolean;
}

export interface AnnualRecap {
  id: string;
  profile_id: string;
  recap_year: number;
  generated_at: string;
  total_completed_sessions: number;
  total_planned_sessions: number;
  completion_rate: number;
  longest_streak_days: number;
  total_training_minutes: number | null;
  total_distance_meters: number | null;
  workout_type_breakdown: WorkoutTypeBreakdownEntry[];
  events_summary: EventsSummary;
  progress_summary: ProgressSummary;
  accountability_summary: AccountabilitySummary;
  biggest_win_type: AnnualRecapBiggestWinType;
  biggest_win_value: Record<string, unknown>;
  next_year_recommendation: string;
  recap_version: number;
  strongest_month: string | null;
  athlete_focus: 'running' | 'hybrid' | 'general';
  created_at: string;
  updated_at: string;
}

export interface AnnualRecapShare {
  id: string;
  annual_recap_id: string;
  profile_id: string;
  share_type: AnnualRecapShareType;
  card_type: AnnualRecapCardType | 'full_recap';
  privacy_settings: SharePrivacySettings;
  created_at: string;
}

export interface WeeklyCommitment {
  id: string;
  profile_id: string;
  team_id: string | null;
  solo_race_prep_cycle_id?: string | null;
  weekly_target_sessions: number;
  planned_days: number[];
  accountability_level: AccountabilityLevel;
  preferred_training_time: string;
  created_at: string;
}

export interface Workout {
  id: string;
  profile_id: string;
  team_id: string | null;
  solo_race_prep_cycle_id?: string | null;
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
  team_id: string | null;
  solo_race_prep_cycle_id?: string | null;
  station_name: StationName;
  score_type: string;
  score_value: number;
  unit: string;
  recorded_at: string;
  notes: string | null;
}

export interface RaceStrategy {
  id: string;
  team_id: string | null;
  solo_race_prep_cycle_id?: string | null;
  running_pace_target: string;
  running_pace_leader?: 'athlete_a' | 'athlete_b' | 'alternate';
  running_communication_cue?: string;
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
  team_id: string | null;
  solo_race_prep_cycle_id?: string | null;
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
  type:
    | 'partner_workout'
    | 'streak'
    | 'nudge'
    | 'crew_join'
    | 'accountability_reminder_before'
    | 'accountability_check_after'
    | 'train_together_reminder'
    | 'accountability_invite_received';
  title: string;
  body: string;
  read_at: string | null;
  created_at: string;
  metadata?: Record<string, string> | null;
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

export type SubscriptionPlan = 'free' | 'pro';

export type BillingOption = 'monthly' | 'yearly' | 'race_pass';

export type ProFeature =
  | 'advanced_strategy'
  | 'station_splits'
  | 'readiness_score'
  | 'station_trends'
  | 'race_day_plan'
  | 'strategy_summary'
  | 'weekly_review_advanced'
  | 'crew_extended'
  | 'full_history'
  | 'race_cycles'
  | 'pro_insights'
  | 'advanced_calendar_filters'
  | 'race_strategy_summary_share'
  | 'generated_plan_full'
  | 'plan_adaptation'
  | 'plan_regenerate_week'
  | 'equipment_substitutions'
  | 'detailed_session_instructions';

export interface CrewSubscription {
  crewId: string;
  plan: SubscriptionPlan;
  billingOption?: BillingOption;
  isDemoMode: boolean;
  updatedAt: string;
}

export const FREE_MEMBER_LIMIT = 4;
export const PRO_MEMBER_LIMIT = 12;

export const BILLING_LABELS: Record<BillingOption, string> = {
  monthly: 'Monthly Pro',
  yearly: 'Yearly Pro',
  race_pass: '12-Week Race Pass',
};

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

export type OnboardingTrainingMode = TrainingMode;

export type EventCategory = 'hybrid_race' | 'running_race' | 'general_performance';

export type EventFormat =
  | 'hybrid_singles'
  | 'hybrid_doubles'
  | 'hybrid_relay'
  | 'race_5k'
  | 'race_10k'
  | 'race_half_marathon'
  | 'race_marathon'
  | 'race_other'
  | 'hybrid_fitness'
  | 'strength_conditioning'
  | 'running_consistency'
  | 'build_endurance'
  | 'custom_goal';

export type OnboardingTrainingModeChoice = 'solo' | 'partner' | 'crew';

export type RunningFocusArea =
  | 'endurance'
  | 'pace'
  | 'hills'
  | 'long_run'
  | 'recovery'
  | 'strength_support';

export interface OnboardingSoloRaceData {
  eventName: string;
  eventCategory?: EventCategory;
  eventFormat?: EventFormat;
  planSource?: PlanSource;
  /** @deprecated use planSource — kept for migration */
  planningMode?: PlanningMode;
  trainingModeChoice?: OnboardingTrainingModeChoice;
  racePartnerRequired?: boolean;
  relayTeamRequired?: boolean;
  raceFormat?: RaceType;
  eventType: SoloEventType;
  eventDate?: string;
  noEventDate?: boolean;
  eventCity?: string;
  eventNameEdited?: boolean;
  partnerSetupChoice?: 'invite' | 'later';
  optionalCrew?: boolean;
  competitionDivision?: CompetitionDivision | 'not_sure';
  goalFinishTime?: string;
  previousRaceTime?: string;
  /** @deprecated use startingPointMode instead */
  currentEstimatedTime?: string;
  startingPointMode?: 'know_estimate' | 'previous_race' | 'baseline_sessions' | 'not_sure';
  useBaselineForLevel?: boolean;
  targetNotSure?: boolean;
  trainingDaysPerWeek: number;
  mainObjective: MainGoal;
  reminderTime?: string;
  noReminder?: boolean;
  preferredTrainingDays: number[];
  preferredRestDay?: number;
  sessionDurationPreference?: SessionDurationPreference;
  stationFocus: StationName[];
  runningFocus?: RunningFocusArea[];
  trainingExperience?: 'new_to_hybrid' | 'building_consistency' | 'experienced' | 'competitive';
  baselineChoice?: 'add_now' | 'week1_sessions' | 'skip';
  baselineRun5k?: string;
  baselineRun1k?: string;
  comfortableRunDuration?: string;
  fitnessUnknown?: boolean;
  equipmentPreset?: string;
  equipment?: EquipmentItem[];
  currentWeeklyRunVolume?: RunVolumeBand;
  setupStep?: number;
}

export type OnboardingCrewChoice = 'create' | 'join' | 'solo';

export interface OnboardingCrewData {
  choice: OnboardingCrewChoice;
  crewName?: string;
  sharedRaceName?: string;
  raceDate?: string;
  city?: string;
  goalType?: SharedGoalType;
  inviteCode?: string;
}

export const SOLO_EVENT_TYPE_LABELS: Record<SoloEventType, string> = {
  hybrid_singles: 'Hybrid Race Singles',
  hybrid_doubles: 'Hybrid Race Doubles',
  '5k': '5K',
  '10k': '10K',
  half_marathon: 'Half Marathon',
  marathon: 'Marathon',
  general_hybrid: 'General Hybrid Fitness',
  custom: 'Custom',
};

export const TRAINING_MODE_LABELS: Record<TrainingMode, string> = {
  solo: 'Solo Race Prep',
  race_partner: 'Race Partners',
  crew: 'Crew Training',
};

export const SHARED_GOAL_LABELS: Record<SharedGoalType, string> = {
  hybrid_race: 'Hybrid Race',
  running_race: 'Running Race',
  general_training: 'General Training Consistency',
  other: 'Other',
};

export const CREW_ROLE_LABELS: Record<CrewMemberRole, string> = {
  admin: 'Crew Admin',
  race_partner: 'Race Partner',
  member: 'Crew Member',
};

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
