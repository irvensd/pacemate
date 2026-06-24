import type { EventFormat } from '@/types';

export function generateEventName(format: EventFormat, city?: string): string {
  switch (format) {
    case 'hybrid_singles':
      return `${city?.trim() || 'My'} Hybrid Singles`;
    case 'hybrid_doubles':
      return `${city?.trim() || 'My'} Hybrid Doubles`;
    case 'hybrid_relay':
      return `${city?.trim() || 'My'} Hybrid Relay`;
    case 'race_5k':
      return `${city?.trim() || 'My'} 5K`;
    case 'race_10k':
      return `${city?.trim() || 'My'} 10K`;
    case 'race_half_marathon':
      return `${city?.trim() || 'My'} Half Marathon`;
    case 'race_marathon':
      return `${city?.trim() || 'My'} Marathon`;
    case 'race_other':
      return `${city?.trim() || 'My'} Race`;
    case 'hybrid_fitness':
      return 'Build Hybrid Fitness';
    case 'strength_conditioning':
      return 'Improve Conditioning';
    case 'running_consistency':
      return 'Running Consistency';
    case 'build_endurance':
      return 'Build Endurance';
    case 'custom_goal':
      return 'Custom Performance Goal';
    default:
      return 'My Training Goal';
  }
}

export function resolveEventName(
  format: EventFormat,
  city: string | undefined,
  edited: boolean | undefined,
  manual?: string
): string {
  if (edited && manual?.trim()) return manual.trim();
  return generateEventName(format, city);
}

export function eventFormatToLegacyEventType(format: EventFormat): import('@/types').SoloEventType {
  const map: Partial<Record<EventFormat, import('@/types').SoloEventType>> = {
    hybrid_singles: 'hybrid_singles',
    hybrid_doubles: 'hybrid_doubles',
    hybrid_relay: 'hybrid_doubles',
    race_5k: '5k',
    race_10k: '10k',
    race_half_marathon: 'half_marathon',
    race_marathon: 'marathon',
    race_other: 'custom',
    hybrid_fitness: 'general_hybrid',
    strength_conditioning: 'general_hybrid',
    running_consistency: 'general_hybrid',
    build_endurance: 'general_hybrid',
    custom_goal: 'custom',
  };
  return map[format] ?? 'hybrid_singles';
}

export function trainingModeChoiceToLegacy(
  choice: 'solo' | 'partner' | 'crew'
): import('@/types').TrainingMode {
  if (choice === 'partner') return 'race_partner';
  if (choice === 'crew') return 'crew';
  return 'solo';
}
