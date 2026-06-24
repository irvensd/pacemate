import type { YearInMotionAvailability } from './annualRecapTypes';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function getRecapYearForDate(date: Date = new Date()): number {
  const month = date.getMonth();
  const year = date.getFullYear();
  if (month === 0) return year - 1;
  if (month >= 11) return year;
  return year;
}

export function isYearInMotionSeason(date: Date = new Date()): boolean {
  const month = date.getMonth();
  return month === 0 || month >= 11;
}

export function getYearInMotionAvailability(options?: {
  preview?: boolean;
  now?: Date;
}): YearInMotionAvailability {
  const now = options?.now ?? new Date();
  const preview = options?.preview ?? false;
  const recapYear = getRecapYearForDate(now);
  const isAvailable = preview || isYearInMotionSeason(now);

  let profileSubtitle: string;
  if (preview) {
    profileSubtitle = `Preview your ${recapYear} recap`;
  } else if (isAvailable) {
    profileSubtitle = `Review your ${recapYear} recap`;
  } else {
    profileSubtitle = `Your ${now.getFullYear()} recap is coming in December`;
  }

  return {
    isAvailable,
    recapYear,
    profileSubtitle,
    isPreview: preview,
  };
}

export function formatRecapYearLabel(year: number): string {
  return String(year);
}

export { MONTH_NAMES };
