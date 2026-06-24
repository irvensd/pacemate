import { eventFormatToLegacyEventType } from '@/lib/onboarding/eventNames';
import { parseOptionalTime } from '@/lib/solo/migrateToCrew';
import { formatDateKey } from '@/lib/utils';
import type {
  CompetitionDivision,
  ConfidenceBand,
  EquipmentItem,
  EventFormat,
  HybridExperienceLevel,
  OnboardingSoloRaceData,
  PlanBuilderInput,
  RunVolumeBand,
  TrainingFrequencyBand,
} from '@/types';

const EQUIPMENT_PRESETS: Record<string, EquipmentItem[]> = {
  full_hybrid: ['hybrid_race_gym', 'outdoor_running', 'ski_erg', 'row_erg', 'sled_push', 'sled_pull', 'wall_ball_target'],
  commercial: ['commercial_gym', 'outdoor_running', 'row_erg', 'dumbbells', 'barbell'],
  apartment: ['apartment_gym', 'treadmill', 'dumbbells', 'kettlebells'],
  home: ['home_only', 'treadmill', 'kettlebells', 'medicine_ball'],
};

function defaultRaceDate(data: Partial<OnboardingSoloRaceData>): string {
  if (data.eventDate && !data.noEventDate) return data.eventDate;
  const d = new Date();
  d.setDate(d.getDate() + 84);
  return formatDateKey(d);
}

function mapFrequency(days?: number): TrainingFrequencyBand {
  if (!days || days <= 1) return '0_1';
  if (days <= 3) return '2_3';
  if (days <= 5) return '4_5';
  return '6_plus';
}

function mapHybridExperience(exp?: OnboardingSoloRaceData['trainingExperience']): HybridExperienceLevel {
  switch (exp) {
    case 'new_to_hybrid':
      return 'first_event';
    case 'building_consistency':
      return 'one_event';
    case 'competitive':
      return 'competitive';
    case 'experienced':
    default:
      return 'multiple_events';
  }
}

function mapConfidence(mode?: OnboardingSoloRaceData['startingPointMode']): ConfidenceBand {
  if (mode === 'know_estimate' || mode === 'previous_race') return 'strong';
  if (mode === 'not_sure') return 'building';
  return 'consistent';
}

function mapDivision(value?: OnboardingSoloRaceData['competitionDivision']): CompetitionDivision {
  if (!value || value === 'not_sure') return 'men_open';
  return value;
}

function buildBaselines(data: Partial<OnboardingSoloRaceData>): Partial<Record<string, number | string>> {
  const baselines: Partial<Record<string, number | string>> = {};
  if (data.baselineRun5k) baselines.run_5k_seconds = data.baselineRun5k;
  if (data.baselineRun1k) baselines.run_1k_seconds = data.baselineRun1k;
  return baselines;
}

function mapRunVolume(data: Partial<OnboardingSoloRaceData>): RunVolumeBand {
  const band = data.currentWeeklyRunVolume;
  if (band) return band;
  return '6_15km';
}

export function buildPlanInputFromOnboarding(data: Partial<OnboardingSoloRaceData>): PlanBuilderInput & { eventFormat?: EventFormat } {
  const preset = data.equipmentPreset ?? 'full_hybrid';
  const equipment = data.equipment?.length ? data.equipment : EQUIPMENT_PRESETS[preset] ?? EQUIPMENT_PRESETS.full_hybrid;
  const trainingDays = (data.trainingDaysPerWeek ?? 4) as 3 | 4 | 5 | 6;
  const preferredDays = data.preferredTrainingDays?.length ? data.preferredTrainingDays : [1, 2, 4, 6];

  return {
    eventName: data.eventName ?? 'My Event',
    eventType: data.eventFormat
      ? eventFormatToLegacyEventType(data.eventFormat)
      : data.eventType ?? 'hybrid_singles',
    competitionDivision: mapDivision(data.competitionDivision),
    raceDate: defaultRaceDate(data),
    raceCity: data.eventCity,
    goalFinishTimeSeconds: data.targetNotSure ? null : parseOptionalTime(data.goalFinishTime),
    previousRaceTimeSeconds: parseOptionalTime(data.previousRaceTime),
    currentEstimatedTimeSeconds:
      data.startingPointMode === 'know_estimate'
        ? parseOptionalTime(data.currentEstimatedTime)
        : data.startingPointMode === 'previous_race'
          ? parseOptionalTime(data.previousRaceTime)
          : null,
    trainingDaysPerWeek: trainingDays,
    preferredTrainingDays: preferredDays,
    preferredRestDay: data.preferredRestDay ?? 5,
    sessionDurationPreference: data.sessionDurationPreference ?? '60',
    preferredTrainingTime: data.noReminder ? undefined : data.reminderTime,
    longSessionDay: preferredDays[preferredDays.length - 1] ?? 6,
    twiceDaily: 'no',
    currentTrainingFrequency: mapFrequency(trainingDays),
    currentWeeklyRunVolume: mapRunVolume(data),
    hybridExperience: mapHybridExperience(data.trainingExperience),
    confidenceBand: mapConfidence(data.startingPointMode),
    equipment,
    equipmentPreset: preset,
    baselines: buildBaselines(data),
    limitationsMode: 'none',
    continueDespiteLimitation: false,
    eventFormat: data.eventFormat,
  };
}
