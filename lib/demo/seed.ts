import type {
  ActivityFeedItem,
  Comment,
  Profile,
  RaceStrategy,
  RaceStrategySplit,
  Reaction,
  StationScore,
  Team,
  TeamMember,
  TeamNote,
  WeeklyCommitment,
  Workout,
  AppNotification,
} from '@/types';

export const DEMO_USER_ID = 'profile-irvens';
export const DEMO_PARTNER_ID = 'profile-jordan';
export const DEMO_TEAM_ID = 'team-pace-chasers';
export const DEMO_STRATEGY_ID = 'strategy-1';

export const demoProfiles: Profile[] = [
  {
    id: DEMO_USER_ID,
    first_name: 'Irvens',
    last_name: 'Martinez',
    username: 'irvens',
    city: 'Houston',
    avatar_url: null,
    experience_level: 'advanced',
    created_at: '2025-11-01T10:00:00Z',
  },
  {
    id: DEMO_PARTNER_ID,
    first_name: 'Jordan',
    last_name: 'Chen',
    username: 'jordanc',
    city: 'Connecticut',
    avatar_url: null,
    experience_level: 'intermediate',
    created_at: '2025-11-02T14:00:00Z',
  },
];

export const demoTeam: Team = {
  id: DEMO_TEAM_ID,
  name: 'Pace Chasers',
  race_name: 'Miami Hybrid Doubles',
  race_type: 'doubles',
  race_date: '2026-09-03',
  race_city: 'Miami',
  goal_finish_time_seconds: 4500,
  projected_finish_time_seconds: 5020,
  created_by: DEMO_USER_ID,
  created_at: '2025-11-05T09:00:00Z',
};

export const demoTeamMembers: TeamMember[] = [
  {
    id: 'tm-1',
    team_id: DEMO_TEAM_ID,
    profile_id: DEMO_USER_ID,
    role: 'owner',
    joined_at: '2025-11-05T09:00:00Z',
  },
  {
    id: 'tm-2',
    team_id: DEMO_TEAM_ID,
    profile_id: DEMO_PARTNER_ID,
    role: 'partner',
    joined_at: '2025-11-06T11:00:00Z',
  },
];

export const demoCommitments: WeeklyCommitment[] = [
  {
    id: 'wc-1',
    profile_id: DEMO_USER_ID,
    team_id: DEMO_TEAM_ID,
    weekly_target_sessions: 4,
    planned_days: [1, 2, 4, 6],
    accountability_level: 'direct',
    preferred_training_time: '06:30',
    created_at: '2025-11-05T09:00:00Z',
  },
  {
    id: 'wc-2',
    profile_id: DEMO_PARTNER_ID,
    team_id: DEMO_TEAM_ID,
    weekly_target_sessions: 4,
    planned_days: [1, 3, 5, 6],
    accountability_level: 'gentle',
    preferred_training_time: '17:00',
    created_at: '2025-11-06T11:00:00Z',
  },
];

const daysAgo = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
};

export const demoWorkouts: Workout[] = [
  {
    id: 'w-1',
    profile_id: DEMO_USER_ID,
    team_id: DEMO_TEAM_ID,
    workout_type: 'hybrid_conditioning',
    title: 'Hybrid Conditioning Session',
    completed_at: daysAgo(0),
    duration_minutes: 52,
    distance_meters: null,
    perceived_effort: 8,
    notes: 'Felt strong on transitions. Wall balls need work.',
    proof_image_url: null,
    skipped: false,
    skip_reason: null,
    station_focus: 'wall_balls',
    created_at: daysAgo(0),
  },
  {
    id: 'w-2',
    profile_id: DEMO_PARTNER_ID,
    team_id: DEMO_TEAM_ID,
    workout_type: 'ski_erg',
    title: 'Ski Erg Intervals',
    completed_at: daysAgo(0),
    duration_minutes: 35,
    distance_meters: 3000,
    perceived_effort: 7,
    notes: 'Hit 1:52/500m pace consistently.',
    proof_image_url: null,
    skipped: false,
    skip_reason: null,
    station_focus: 'ski_erg',
    created_at: daysAgo(0),
  },
  {
    id: 'w-3',
    profile_id: DEMO_USER_ID,
    team_id: DEMO_TEAM_ID,
    workout_type: 'run',
    title: 'Tempo Run',
    completed_at: daysAgo(1),
    duration_minutes: 45,
    distance_meters: 8000,
    perceived_effort: 7,
    notes: '4x1km at race pace.',
    proof_image_url: null,
    skipped: false,
    skip_reason: null,
    station_focus: 'running',
    created_at: daysAgo(1),
  },
  {
    id: 'w-4',
    profile_id: DEMO_PARTNER_ID,
    team_id: DEMO_TEAM_ID,
    workout_type: 'sled_push',
    title: 'Sled Push Practice',
    completed_at: daysAgo(1),
    duration_minutes: 40,
    distance_meters: null,
    perceived_effort: 9,
    notes: 'Heavy sled work — legs burning.',
    proof_image_url: null,
    skipped: false,
    skip_reason: null,
    station_focus: 'sled_push',
    created_at: daysAgo(1),
  },
  {
    id: 'w-5',
    profile_id: DEMO_USER_ID,
    team_id: DEMO_TEAM_ID,
    workout_type: 'wall_balls',
    title: 'Wall Ball Volume',
    completed_at: daysAgo(2),
    duration_minutes: 30,
    distance_meters: null,
    perceived_effort: 8,
    notes: '100 unbroken goal — got to 72.',
    proof_image_url: null,
    skipped: false,
    skip_reason: null,
    station_focus: 'wall_balls',
    created_at: daysAgo(2),
  },
  {
    id: 'w-6',
    profile_id: DEMO_PARTNER_ID,
    team_id: DEMO_TEAM_ID,
    workout_type: 'hybrid_conditioning',
    title: 'Full Simulation',
    completed_at: daysAgo(3),
    duration_minutes: 68,
    distance_meters: null,
    perceived_effort: 9,
    notes: 'Simulated race flow — tough but productive.',
    proof_image_url: null,
    skipped: false,
    skip_reason: null,
    station_focus: null,
    created_at: daysAgo(3),
  },
  {
    id: 'w-7',
    profile_id: DEMO_USER_ID,
    team_id: DEMO_TEAM_ID,
    workout_type: 'recovery',
    title: 'Active Recovery',
    completed_at: daysAgo(4),
    duration_minutes: 25,
    distance_meters: null,
    perceived_effort: 3,
    notes: 'Easy mobility and foam rolling.',
    proof_image_url: null,
    skipped: false,
    skip_reason: null,
    station_focus: null,
    created_at: daysAgo(4),
  },
  {
    id: 'w-8',
    profile_id: DEMO_PARTNER_ID,
    team_id: DEMO_TEAM_ID,
    workout_type: 'run',
    title: 'Easy Run',
    completed_at: null,
    duration_minutes: null,
    distance_meters: null,
    perceived_effort: null,
    notes: null,
    proof_image_url: null,
    skipped: true,
    skip_reason: 'work',
    station_focus: null,
    created_at: daysAgo(5),
  },
  {
    id: 'w-9',
    profile_id: DEMO_USER_ID,
    team_id: DEMO_TEAM_ID,
    workout_type: 'row',
    title: 'Row Intervals',
    completed_at: daysAgo(5),
    duration_minutes: 38,
    distance_meters: 5000,
    perceived_effort: 8,
    notes: 'Strong splits today.',
    proof_image_url: null,
    skipped: false,
    skip_reason: null,
    station_focus: 'row',
    created_at: daysAgo(5),
  },
  {
    id: 'w-10',
    profile_id: DEMO_PARTNER_ID,
    team_id: DEMO_TEAM_ID,
    workout_type: 'farmers_carry',
    title: 'Farmers Carry Practice',
    completed_at: daysAgo(6),
    duration_minutes: 32,
    distance_meters: null,
    perceived_effort: 7,
    notes: 'Grip held up well.',
    proof_image_url: null,
    skipped: false,
    skip_reason: null,
    station_focus: 'farmers_carry',
    created_at: daysAgo(6),
  },
];

export const demoStationScores: StationScore[] = [
  { id: 'ss-1', profile_id: DEMO_USER_ID, team_id: DEMO_TEAM_ID, station_name: 'running', score_type: 'pace', score_value: 420, unit: 'sec/km', recorded_at: daysAgo(1), notes: null },
  { id: 'ss-2', profile_id: DEMO_PARTNER_ID, team_id: DEMO_TEAM_ID, station_name: 'running', score_type: 'pace', score_value: 445, unit: 'sec/km', recorded_at: daysAgo(3), notes: null },
  { id: 'ss-3', profile_id: DEMO_USER_ID, team_id: DEMO_TEAM_ID, station_name: 'ski_erg', score_type: 'time', score_value: 240, unit: 'sec/500m', recorded_at: daysAgo(4), notes: null },
  { id: 'ss-4', profile_id: DEMO_PARTNER_ID, team_id: DEMO_TEAM_ID, station_name: 'ski_erg', score_type: 'time', score_value: 112, unit: 'sec/500m', recorded_at: daysAgo(0), notes: 'PB!' },
  { id: 'ss-5', profile_id: DEMO_USER_ID, team_id: DEMO_TEAM_ID, station_name: 'sled_push', score_type: 'time', score_value: 95, unit: 'sec', recorded_at: daysAgo(6), notes: null },
  { id: 'ss-6', profile_id: DEMO_PARTNER_ID, team_id: DEMO_TEAM_ID, station_name: 'sled_push', score_type: 'time', score_value: 108, unit: 'sec', recorded_at: daysAgo(1), notes: null },
  { id: 'ss-7', profile_id: DEMO_USER_ID, team_id: DEMO_TEAM_ID, station_name: 'wall_balls', score_type: 'reps', score_value: 72, unit: 'unbroken', recorded_at: daysAgo(2), notes: null },
  { id: 'ss-8', profile_id: DEMO_PARTNER_ID, team_id: DEMO_TEAM_ID, station_name: 'wall_balls', score_type: 'reps', score_value: 45, unit: 'unbroken', recorded_at: daysAgo(4), notes: null },
  { id: 'ss-9', profile_id: DEMO_USER_ID, team_id: DEMO_TEAM_ID, station_name: 'row', score_type: 'time', score_value: 108, unit: 'sec/500m', recorded_at: daysAgo(5), notes: null },
  { id: 'ss-10', profile_id: DEMO_PARTNER_ID, team_id: DEMO_TEAM_ID, station_name: 'row', score_type: 'time', score_value: 115, unit: 'sec/500m', recorded_at: daysAgo(7), notes: null },
];

export const demoRaceStrategy: RaceStrategy = {
  id: DEMO_STRATEGY_ID,
  team_id: DEMO_TEAM_ID,
  running_pace_target: '4:20/km average — hold back first 1km',
  fueling_notes: 'Gel at 30 min mark. Electrolytes every 20 min. No new foods on race day.',
  warmup_notes: '10 min easy jog, dynamic stretches, 2x200m strides, station-specific activation.',
  gear_notes: 'Race shoes, grip socks, lifting belt for sled, chalk for carries.',
  mental_notes: 'Stay calm on transitions. Communicate at every station handoff. Trust the plan.',
  handoff_notes: 'High-five at station exits. Call out remaining reps. Switch on even numbers.',
  updated_at: daysAgo(2),
};

export const demoStrategySplits: RaceStrategySplit[] = [
  { id: 'rs-1', race_strategy_id: DEMO_STRATEGY_ID, station_name: 'running', partner_a_percentage: 50, partner_b_percentage: 50, notes: 'Alternate 1km segments' },
  { id: 'rs-2', race_strategy_id: DEMO_STRATEGY_ID, station_name: 'ski_erg', partner_a_percentage: 45, partner_b_percentage: 55, notes: 'Jordan leads — stronger erg pace' },
  { id: 'rs-3', race_strategy_id: DEMO_STRATEGY_ID, station_name: 'sled_push', partner_a_percentage: 55, partner_b_percentage: 45, notes: 'Irvens takes first push' },
  { id: 'rs-4', race_strategy_id: DEMO_STRATEGY_ID, station_name: 'sled_pull', partner_a_percentage: 50, partner_b_percentage: 50, notes: 'Split evenly with quick transitions' },
  { id: 'rs-5', race_strategy_id: DEMO_STRATEGY_ID, station_name: 'burpee_broad_jumps', partner_a_percentage: 50, partner_b_percentage: 50, notes: 'Alternate sets of 10' },
  { id: 'rs-6', race_strategy_id: DEMO_STRATEGY_ID, station_name: 'row', partner_a_percentage: 55, partner_b_percentage: 45, notes: 'Irvens handles first 500m' },
  { id: 'rs-7', race_strategy_id: DEMO_STRATEGY_ID, station_name: 'farmers_carry', partner_a_percentage: 50, partner_b_percentage: 50, notes: 'Switch at 25m marks' },
  { id: 'rs-8', race_strategy_id: DEMO_STRATEGY_ID, station_name: 'sandbag_lunges', partner_a_percentage: 45, partner_b_percentage: 55, notes: 'Jordan takes extra reps — better lunge form' },
  { id: 'rs-9', race_strategy_id: DEMO_STRATEGY_ID, station_name: 'wall_balls', partner_a_percentage: 60, partner_b_percentage: 40, notes: 'Irvens handles majority — controlled sets of 15 for Jordan' },
];

export const demoTeamNotes: TeamNote[] = [
  {
    id: 'tn-1',
    team_id: DEMO_TEAM_ID,
    profile_id: DEMO_USER_ID,
    content: 'Let\'s do a full simulation next Saturday. Sync up on Zoom after.',
    created_at: daysAgo(1),
  },
  {
    id: 'tn-2',
    team_id: DEMO_TEAM_ID,
    profile_id: DEMO_PARTNER_ID,
    content: 'Wall ball volume is my focus this week. Aiming for 50 unbroken by Friday.',
    created_at: daysAgo(2),
  },
];

export const demoActivityFeed: ActivityFeedItem[] = [
  {
    id: 'af-1',
    team_id: DEMO_TEAM_ID,
    profile_id: DEMO_USER_ID,
    activity_type: 'workout_completed',
    metadata: { workout_type: 'hybrid_conditioning', title: 'Hybrid Conditioning Session' },
    created_at: daysAgo(0),
  },
  {
    id: 'af-2',
    team_id: DEMO_TEAM_ID,
    profile_id: DEMO_PARTNER_ID,
    activity_type: 'station_score',
    metadata: { station: 'ski_erg', value: '1:52/500m', is_pb: true },
    created_at: daysAgo(0),
  },
  {
    id: 'af-3',
    team_id: DEMO_TEAM_ID,
    profile_id: DEMO_PARTNER_ID,
    activity_type: 'workout_completed',
    metadata: { workout_type: 'ski_erg', title: 'Ski Erg Intervals' },
    created_at: daysAgo(0),
  },
  {
    id: 'af-4',
    team_id: DEMO_TEAM_ID,
    profile_id: DEMO_USER_ID,
    activity_type: 'streak_milestone',
    metadata: { days: 14, message: '14-day consistency streak' },
    created_at: daysAgo(1),
  },
  {
    id: 'af-5',
    team_id: DEMO_TEAM_ID,
    profile_id: DEMO_PARTNER_ID,
    activity_type: 'workout_missed',
    metadata: { workout_type: 'run', reason: 'work' },
    created_at: daysAgo(5),
  },
  {
    id: 'af-6',
    team_id: DEMO_TEAM_ID,
    profile_id: DEMO_USER_ID,
    activity_type: 'partner_nudge',
    metadata: { message: 'We need a strategy check-in.' },
    created_at: daysAgo(2),
  },
  {
    id: 'af-7',
    team_id: DEMO_TEAM_ID,
    profile_id: DEMO_PARTNER_ID,
    activity_type: 'strategy_note',
    metadata: { content: 'Updated wall ball split to 60/40' },
    created_at: daysAgo(2),
  },
  {
    id: 'af-8',
    team_id: DEMO_TEAM_ID,
    profile_id: DEMO_USER_ID,
    activity_type: 'weekly_commitment_met',
    metadata: { message: 'Jordan completed 4 of 4 planned workouts' },
    created_at: daysAgo(3),
  },
];

export const demoReactions: Reaction[] = [
  { id: 'r-1', activity_id: 'af-2', profile_id: DEMO_USER_ID, reaction_type: 'fist_bump', created_at: daysAgo(0) },
  { id: 'r-2', activity_id: 'af-3', profile_id: DEMO_USER_ID, reaction_type: 'fist_bump', created_at: daysAgo(0) },
  { id: 'r-3', activity_id: 'af-1', profile_id: DEMO_PARTNER_ID, reaction_type: 'like', created_at: daysAgo(0) },
];

export const demoComments: Comment[] = [
  { id: 'c-1', activity_id: 'af-2', profile_id: DEMO_USER_ID, content: 'Huge pace! 🔥', created_at: daysAgo(0) },
  { id: 'c-2', activity_id: 'af-3', profile_id: DEMO_USER_ID, content: 'Let\'s match that on sim day.', created_at: daysAgo(0) },
];

export const demoNotifications: AppNotification[] = [
  {
    id: 'n-1',
    profile_id: DEMO_USER_ID,
    type: 'partner_workout',
    title: 'Jordan checked in',
    body: 'Jordan completed Ski Erg Intervals — 35 min, effort 7/10',
    read_at: null,
    created_at: daysAgo(0),
  },
  {
    id: 'n-2',
    profile_id: DEMO_USER_ID,
    type: 'streak',
    title: '14-day streak!',
    body: 'Your team hit a 14-day consistency streak. Keep it going.',
    read_at: null,
    created_at: daysAgo(1),
  },
  {
    id: 'n-3',
    profile_id: DEMO_USER_ID,
    type: 'nudge',
    title: 'Strategy check-in',
    body: 'Jordan nudged you: "We need a strategy check-in."',
    read_at: daysAgo(1),
    created_at: daysAgo(2),
  },
];

export interface DemoState {
  profiles: Profile[];
  team: Team;
  teamMembers: TeamMember[];
  commitments: WeeklyCommitment[];
  workouts: Workout[];
  stationScores: StationScore[];
  raceStrategy: RaceStrategy;
  strategySplits: RaceStrategySplit[];
  teamNotes: TeamNote[];
  activityFeed: ActivityFeedItem[];
  reactions: Reaction[];
  comments: Comment[];
  notifications: AppNotification[];
}

export function getInitialDemoState(): DemoState {
  return {
    profiles: [...demoProfiles],
    team: { ...demoTeam },
    teamMembers: [...demoTeamMembers],
    commitments: [...demoCommitments],
    workouts: [...demoWorkouts],
    stationScores: [...demoStationScores],
    raceStrategy: { ...demoRaceStrategy },
    strategySplits: [...demoStrategySplits],
    teamNotes: [...demoTeamNotes],
    activityFeed: [...demoActivityFeed],
    reactions: [...demoReactions],
    comments: [...demoComments],
    notifications: [...demoNotifications],
  };
}
