import type { EventCategory, EventFormat, PlanSource, SoloEventType } from '@/types';

export interface EventProfileConfig {
  supportsGoalTime: boolean;
  stationFocus: boolean;
  raceStrategy: boolean;
  competitionDivision: boolean;
  racePartnerRequired: boolean;
  requiresRelayTeam: boolean;
  supportsCrew: boolean;
  supportsEventCity: boolean;
  supportsRaceCountdown: boolean;
  supportsRunningFocus: boolean;
  guidedPlansAvailable: boolean;
  supportsPlanImport: boolean;
  supportsManualPlan: boolean;
  focusAreas: string[];
}

const HYBRID_GUIDED: Omit<EventProfileConfig, 'racePartnerRequired' | 'requiresRelayTeam'> = {
  supportsGoalTime: true,
  stationFocus: true,
  raceStrategy: true,
  competitionDivision: true,
  supportsCrew: true,
  supportsEventCity: true,
  supportsRaceCountdown: true,
  supportsRunningFocus: false,
  guidedPlansAvailable: true,
  supportsPlanImport: true,
  supportsManualPlan: true,
  focusAreas: ['stations', 'running', 'transitions', 'race simulation'],
};

const RUNNING_SHORT_GUIDED: EventProfileConfig = {
  supportsGoalTime: true,
  stationFocus: false,
  raceStrategy: false,
  competitionDivision: false,
  racePartnerRequired: false,
  requiresRelayTeam: false,
  supportsCrew: true,
  supportsEventCity: true,
  supportsRaceCountdown: true,
  supportsRunningFocus: true,
  guidedPlansAvailable: true,
  supportsPlanImport: true,
  supportsManualPlan: true,
  focusAreas: ['pace', 'intervals', 'easy running', 'strength support', 'recovery'],
};

const RUNNING_LONG_IMPORT: EventProfileConfig = {
  supportsGoalTime: true,
  stationFocus: false,
  raceStrategy: false,
  competitionDivision: false,
  racePartnerRequired: false,
  requiresRelayTeam: false,
  supportsCrew: true,
  supportsEventCity: true,
  supportsRaceCountdown: true,
  supportsRunningFocus: true,
  guidedPlansAvailable: false,
  supportsPlanImport: true,
  supportsManualPlan: true,
  focusAreas: ['endurance', 'long run', 'pace', 'recovery'],
};

const GENERAL_PERFORMANCE: EventProfileConfig = {
  supportsGoalTime: false,
  stationFocus: false,
  raceStrategy: false,
  competitionDivision: false,
  racePartnerRequired: false,
  requiresRelayTeam: false,
  supportsCrew: true,
  supportsEventCity: false,
  supportsRaceCountdown: false,
  supportsRunningFocus: false,
  guidedPlansAvailable: false,
  supportsPlanImport: true,
  supportsManualPlan: true,
  focusAreas: ['consistency', 'strength', 'conditioning'],
};

export const EVENT_PROFILES: Record<EventFormat, EventProfileConfig> = {
  hybrid_singles: {
    ...HYBRID_GUIDED,
    racePartnerRequired: false,
    requiresRelayTeam: false,
  },
  hybrid_doubles: {
    ...HYBRID_GUIDED,
    racePartnerRequired: true,
    requiresRelayTeam: false,
  },
  hybrid_relay: {
    ...HYBRID_GUIDED,
    racePartnerRequired: false,
    requiresRelayTeam: true,
  },
  race_5k: {
    ...RUNNING_SHORT_GUIDED,
    focusAreas: ['pace', 'intervals', 'easy running', 'strength support', 'recovery'],
  },
  race_10k: {
    ...RUNNING_SHORT_GUIDED,
    focusAreas: ['threshold', 'endurance', 'long run', 'pace', 'recovery'],
  },
  race_half_marathon: RUNNING_LONG_IMPORT,
  race_marathon: RUNNING_LONG_IMPORT,
  race_other: {
    ...RUNNING_LONG_IMPORT,
    guidedPlansAvailable: false,
  },
  hybrid_fitness: {
    ...GENERAL_PERFORMANCE,
    stationFocus: true,
    supportsRunningFocus: false,
    focusAreas: ['hybrid conditioning', 'stations', 'consistency'],
  },
  strength_conditioning: GENERAL_PERFORMANCE,
  running_consistency: {
    ...GENERAL_PERFORMANCE,
    supportsRunningFocus: true,
    focusAreas: ['easy running', 'consistency', 'recovery'],
  },
  build_endurance: {
    ...GENERAL_PERFORMANCE,
    supportsRunningFocus: true,
    focusAreas: ['endurance', 'long run', 'aerobic base'],
  },
  custom_goal: GENERAL_PERFORMANCE,
};

/** @deprecated use getEventProfile */
export type EventCapabilities = EventProfileConfig;

/** @deprecated use EVENT_PROFILES */
export const EVENT_CAPABILITIES = EVENT_PROFILES;

export function getEventProfile(format?: EventFormat): EventProfileConfig {
  if (!format) return EVENT_PROFILES.hybrid_singles;
  return EVENT_PROFILES[format];
}

export function getEventCapabilities(format?: EventFormat): EventProfileConfig {
  return getEventProfile(format);
}

export function getAvailablePlanSources(format?: EventFormat): PlanSource[] {
  const profile = getEventProfile(format);
  const sources: PlanSource[] = [];
  if (profile.guidedPlansAvailable) sources.push('veyrivo_guided');
  if (profile.supportsPlanImport) sources.push('imported');
  if (profile.supportsManualPlan) sources.push('simple_manual');
  return sources;
}

export function planSourceToPlanningMode(source: PlanSource): 'generated' | 'manual' {
  if (source === 'veyrivo_guided') return 'generated';
  return 'manual';
}

export function planningModeToPlanSource(mode?: 'generated' | 'manual'): PlanSource {
  return mode === 'generated' ? 'veyrivo_guided' : 'simple_manual';
}

export function resolvePlanSource(data: {
  planSource?: PlanSource;
  planningMode?: 'generated' | 'manual';
}): PlanSource | undefined {
  if (data.planSource) return data.planSource;
  if (data.planningMode === 'generated') return 'veyrivo_guided';
  if (data.planningMode === 'manual') return 'simple_manual';
  return undefined;
}

export function defaultFormatForCategory(category: EventCategory): EventFormat {
  switch (category) {
    case 'hybrid_race':
      return 'hybrid_singles';
    case 'running_race':
      return 'race_10k';
    case 'general_performance':
      return 'hybrid_fitness';
  }
}

export function categoryFromFormat(format: EventFormat): EventCategory {
  if (format.startsWith('hybrid_') && format !== 'hybrid_fitness') return 'hybrid_race';
  if (format.startsWith('race_')) return 'running_race';
  return 'general_performance';
}

export function isHybridFormat(format?: EventFormat): boolean {
  return !!format && categoryFromFormat(format) === 'hybrid_race';
}

export function isRunningFormat(format?: EventFormat): boolean {
  return !!format && categoryFromFormat(format) === 'running_race';
}

export function soloEventTypeToFormat(eventType?: SoloEventType): EventFormat {
  switch (eventType) {
    case 'hybrid_doubles':
      return 'hybrid_doubles';
    case '5k':
      return 'race_5k';
    case '10k':
      return 'race_10k';
    case 'half_marathon':
      return 'race_half_marathon';
    case 'marathon':
      return 'race_marathon';
    case 'general_hybrid':
      return 'hybrid_fitness';
    case 'custom':
      return 'custom_goal';
    case 'hybrid_singles':
    default:
      return 'hybrid_singles';
  }
}

export function getCapabilitiesFromSoloEventType(eventType?: SoloEventType): EventProfileConfig {
  return getEventCapabilities(soloEventTypeToFormat(eventType));
}
