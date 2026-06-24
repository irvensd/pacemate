import type { RaceType, SoloEventType } from '@/types';

export function raceFormatToEventType(format: RaceType): SoloEventType {
  if (format === 'solo') return 'hybrid_singles';
  if (format === 'doubles') return 'hybrid_doubles';
  return 'hybrid_doubles';
}

export function generateEventName(city: string | undefined, format: RaceType): string {
  const place = city?.trim() || 'My';
  const label =
    format === 'solo' ? 'Hybrid Solo' : format === 'doubles' ? 'Hybrid Doubles' : 'Hybrid Relay';
  return `${place} ${label}`;
}

export function resolveEventName(
  city: string | undefined,
  format: RaceType,
  edited: boolean | undefined,
  manualName: string | undefined
): string {
  if (edited && manualName?.trim()) return manualName.trim();
  return generateEventName(city, format);
}
