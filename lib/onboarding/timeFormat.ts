export function parseDurationToSeconds(value?: string): number | null {
  if (!value?.trim()) return null;
  const parts = value.split(':').map(Number);
  if (parts.some(Number.isNaN)) return null;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return null;
}

export function formatDurationPickerValue(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function secondsToDurationDate(seconds: number): Date {
  const d = new Date();
  d.setHours(Math.floor(seconds / 3600));
  d.setMinutes(Math.floor((seconds % 3600) / 60));
  d.setSeconds(seconds % 60);
  return d;
}

export function formatTimePickerValue(date: Date): string {
  const h = date.getHours();
  const m = date.getMinutes();
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function parseTimeString(time?: string): Date {
  const d = new Date();
  if (!time) {
    d.setHours(6, 30, 0, 0);
    return d;
  }
  const [h, m] = time.split(':').map(Number);
  d.setHours(h || 0, m || 0, 0, 0);
  return d;
}
