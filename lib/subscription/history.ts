import { getMondayWeekStart } from '@/lib/utils';

/** Free plan: current week + previous week only */
export function isWithinFreeHistoryWindow(isoDate: string): boolean {
  const date = new Date(isoDate);
  const currentWeekStart = getMondayWeekStart();
  const previousWeekStart = new Date(currentWeekStart);
  previousWeekStart.setDate(previousWeekStart.getDate() - 7);
  return date >= previousWeekStart;
}
