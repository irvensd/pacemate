import type { EventCategory, SoloEventType } from '@/types';

export interface EventTerminology {
  strategyTitle: string;
  strategySubtitle: string;
  planLabel: string;
  readinessLabel: string;
  focusLabel: string;
  showCountdown: boolean;
  showStationFocus: boolean;
}

export function getEventTerminology(
  category?: EventCategory,
  hasEventDate?: boolean
): EventTerminology {
  switch (category) {
    case 'running_race':
      return {
        strategyTitle: 'Race Plan',
        strategySubtitle: 'Pace focus and long-run strategy for race day.',
        planLabel: 'Race Plan',
        readinessLabel: 'Race readiness',
        focusLabel: 'Pace focus',
        showCountdown: !!hasEventDate,
        showStationFocus: false,
      };
    case 'general_performance':
      return {
        strategyTitle: 'Training Plan',
        strategySubtitle: 'Weekly focus and performance readiness.',
        planLabel: 'Training Plan',
        readinessLabel: 'Performance readiness',
        focusLabel: 'Weekly focus',
        showCountdown: !!hasEventDate,
        showStationFocus: false,
      };
    case 'hybrid_race':
    default:
      return {
        strategyTitle: 'Race Strategy',
        strategySubtitle: 'Station focus and hybrid race-day strategy.',
        planLabel: 'Hybrid plan',
        readinessLabel: 'Race readiness',
        focusLabel: 'Station focus',
        showCountdown: !!hasEventDate,
        showStationFocus: true,
      };
  }
}

export function categoryFromLegacyEventType(type: SoloEventType): EventCategory {
  if (type === 'hybrid_singles' || type === 'hybrid_doubles') return 'hybrid_race';
  if (type === '5k' || type === '10k' || type === 'half_marathon' || type === 'marathon') return 'running_race';
  return 'general_performance';
}
