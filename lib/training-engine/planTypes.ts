import type {
  BaselineAssessment,
  CompetitionDivision,
  EquipmentItem,
  LimitationsMode,
  PlanPhase,
  PlanningMode,
  PlanBuilderInput,
  SessionPriority,
  TrainingPlan,
  TrainingPlanWeek,
  TrainingProfile,
  WorkoutTemplate,
} from '@/types';

export type { PlanBuilderInput, TrainingProfile, TrainingPlan, TrainingPlanWeek, BaselineAssessment };

export interface PlanGeneratorInput extends PlanBuilderInput {
  profileId: string;
  racePrepCycleId: string;
  planningMode: PlanningMode;
  isPro: boolean;
  eventFormat?: import('@/types').EventFormat;
}

export interface GeneratedSessionDraft {
  templateId: string;
  title: string;
  workoutType: import('@/types').WorkoutType;
  scheduledDate: string;
  targetDurationMinutes: number;
  intensity: string;
  purpose: string;
  whyThisMatters: string;
  sessionPriority: SessionPriority;
  planPhase: PlanPhase;
  targetStation: import('@/types').StationName | null;
  requiredEquipment: EquipmentItem[];
  substitutionOptions: string[];
  instructions: {
    warmUp: string;
    mainSet: string;
    coolDown: string;
    targetEffort: string;
  };
}

export interface PlanGeneratorOutput {
  trainingProfile: TrainingProfile;
  trainingPlan: TrainingPlan;
  planWeeks: TrainingPlanWeek[];
  baselines: BaselineAssessment[];
  sessions: GeneratedSessionDraft[];
  goalContextLabel: string;
  goalContextDescription: string;
  confidenceLevel: 'low' | 'moderate' | 'high';
  adaptationPaused: boolean;
}

export interface WeeklyTemplateSlot {
  slot: string;
  categories: WorkoutTemplate['category'][];
  intensity: 'easy' | 'moderate' | 'hard';
}

export interface GoalContextResult {
  label: string;
  description: string;
  category:
    | 'finish_ready'
    | 'refinement'
    | 'progressive'
    | 'stretch'
    | 'long_term'
    | 'need_baseline'
    | 'foundation_first';
  showTargetGap: boolean;
}

export interface PhaseSchedule {
  phase: PlanPhase;
  weekCount: number;
  startWeek: number;
  endWeek: number;
}

export interface AdaptationInput {
  completedCount: number;
  plannedCount: number;
  missedCount: number;
  highRpeCount: number;
  skipReasons: import('@/types').SkipReason[];
  injuryOrPainSkip: boolean;
  raceWeeksOut: number;
}

export interface AdaptationResult {
  shouldProgress: boolean;
  shouldMaintain: boolean;
  shouldSimplify: boolean;
  pauseProgression: boolean;
  summary: string;
  explanation: string;
  unchanged: string;
}

export interface ProjectionResult {
  available: boolean;
  seconds: number | null;
  confidence: 'low' | 'moderate' | 'high' | null;
  message: string;
}

export const ENGINE_VERSION = '1.0.0';

export const COMPETITION_DIVISION_LABELS: Record<CompetitionDivision, string> = {
  women_open: 'Women Open',
  men_open: 'Men Open',
  women_pro: 'Women Pro',
  men_pro: 'Men Pro',
};
