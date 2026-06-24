export const queryKeys = {
  profile: (userId: string) => ['profile', userId] as const,
  preferences: (userId: string) => ['preferences', userId] as const,
  cycles: (userId: string) => ['cycles', userId] as const,
  activeCycle: (userId: string) => ['activeCycle', userId] as const,
  commitment: (userId: string, cycleId: string | null) =>
    ['commitment', userId, cycleId] as const,
  weeklyPlan: (userId: string, weekStart: string, cycleId: string | null) =>
    ['weeklyPlan', userId, weekStart, cycleId] as const,
  sessions: (userId: string, weekStart: string, cycleId: string | null) =>
    ['sessions', userId, weekStart, cycleId] as const,
  allSessions: (userId: string, cycleId: string | null) =>
    ['allSessions', userId, cycleId] as const,
  trainingProfile: (userId: string, cycleId: string | null) =>
    ['trainingProfile', userId, cycleId] as const,
  trainingPlan: (userId: string, cycleId: string | null) =>
    ['trainingPlan', userId, cycleId] as const,
  trainingPlanWeeks: (planId: string) => ['trainingPlanWeeks', planId] as const,
  workouts: (userId: string) => ['workouts', userId] as const,
  activity: (userId: string) => ['activity', userId] as const,
  dashboard: (userId: string, cycleId: string | null) =>
    ['dashboard', userId, cycleId] as const,
  annualRecap: (userId: string, year: number) => ['annualRecap', userId, year] as const,
};
