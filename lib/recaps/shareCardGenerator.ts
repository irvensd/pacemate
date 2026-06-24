import type { AnnualRecapCardType, SharePrivacySettings } from '@/types';
import type { RecapSharePayload, ShareCardFormat, ShareCardLayout } from './annualRecapTypes';

const FORMAT_DIMENSIONS: Record<ShareCardFormat, { width: number; height: number }> = {
  story: { width: 1080, height: 1920 },
  feed: { width: 1080, height: 1350 },
  square: { width: 1080, height: 1080 },
};

export function applySharePrivacy(
  payload: RecapSharePayload,
  privacy: SharePrivacySettings,
  athleteName?: string
): RecapSharePayload {
  const statLines = [...payload.statLines];
  if (privacy.includeExactTrainingNumbers) {
    return {
      ...payload,
      headline: privacy.includeName && athleteName ? `${athleteName} — ${payload.headline}` : payload.headline,
      subline: payload.subline,
      statLines,
      eventName: privacy.includeEventName ? payload.eventName : undefined,
      finishTime: privacy.includeFinishTime ? payload.finishTime : undefined,
    };
  }
  return {
    headline: privacy.includeName && athleteName ? `${athleteName} — ${payload.headline}` : payload.headline,
    subline: payload.subline,
    statLines: statLines.slice(0, 2),
    eventName: privacy.includeEventName ? payload.eventName : undefined,
    finishTime: privacy.includeFinishTime ? payload.finishTime : undefined,
  };
}

export function buildShareCardLayout(
  year: number,
  payload: RecapSharePayload,
  format: ShareCardFormat,
  privacy: SharePrivacySettings,
  athleteName?: string
): ShareCardLayout {
  const sanitized = applySharePrivacy(payload, privacy, athleteName);
  const dims = FORMAT_DIMENSIONS[format];
  const statLines = [
    ...sanitized.statLines,
    ...(sanitized.eventName && privacy.includeEventName ? [sanitized.eventName] : []),
    ...(sanitized.finishTime && privacy.includeFinishTime ? [sanitized.finishTime] : []),
  ].filter(Boolean);

  return {
    year,
    titleLine: `${year} YEAR IN MOTION`,
    statLines: statLines.length > 0 ? statLines : [sanitized.headline],
    showWordmark: true,
    width: dims.width,
    height: dims.height,
    privacy,
  };
}

export function defaultSharePrivacy(): SharePrivacySettings {
  return {
    includeName: false,
    includeEventName: true,
    includeFinishTime: false,
    includeExactTrainingNumbers: false,
  };
}

export function cardTypeShareLabel(cardType: AnnualRecapCardType): string {
  switch (cardType) {
    case 'intro':
      return 'Year overview';
    case 'consistency':
      return 'Consistency';
    case 'training_breakdown':
      return 'Training mix';
    case 'event_moments':
    case 'trained_with_purpose':
      return 'Race moments';
    case 'accountability':
    case 'kept_own_promise':
      return 'Accountability';
    case 'progress':
    case 'built_baseline':
      return 'Progress';
    case 'biggest_win':
      return 'Biggest win';
    case 'next_year':
      return 'Next year focus';
    default:
      return 'Year in Motion';
  }
}

export { FORMAT_DIMENSIONS };
