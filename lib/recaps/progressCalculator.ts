import type { StationScore, Workout } from '@/types';
import type { ProgressSummary, ProgressSummaryEntry } from '@/types';

function inYear(iso: string, year: number): boolean {
  return new Date(iso).getFullYear() === year;
}

function formatPaceSecPerKm(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}/km`;
}

export function calculateProgressSummary(
  workouts: Workout[],
  stationScores: StationScore[],
  profileId: string,
  year: number
): ProgressSummary {
  const items: ProgressSummaryEntry[] = [];

  const yearWorkouts = workouts.filter(
    (w) => w.profile_id === profileId && !w.skipped && w.completed_at && inYear(w.completed_at, year)
  );

  const runWorkouts = yearWorkouts.filter((w) => w.workout_type === 'run' && w.distance_meters && w.duration_minutes);
  if (runWorkouts.length >= 2) {
    const sorted = [...runWorkouts].sort(
      (a, b) => new Date(a.completed_at!).getTime() - new Date(b.completed_at!).getTime()
    );
    const first = sorted[0];
    const last = sorted[sorted.length - 1];
    const firstPace = (first.duration_minutes! * 60) / (first.distance_meters! / 1000);
    const lastPace = (last.duration_minutes! * 60) / (last.distance_meters! / 1000);
    const delta = Math.round(firstPace - lastPace);
    if (Math.abs(delta) >= 5) {
      items.push({
        metric: 'run_pace',
        label: 'Running pace',
        fromValue: formatPaceSecPerKm(firstPace),
        toValue: formatPaceSecPerKm(lastPace),
        deltaLabel: delta > 0 ? `${delta} sec/km faster` : `${Math.abs(delta)} sec/km slower`,
      });
    }
  }

  const wallBallScores = stationScores
    .filter((s) => s.profile_id === profileId && s.station_name === 'wall_balls' && inYear(s.recorded_at, year))
    .sort((a, b) => new Date(a.recorded_at).getTime() - new Date(b.recorded_at).getTime());
  if (wallBallScores.length >= 2) {
    const first = wallBallScores[0];
    const last = wallBallScores[wallBallScores.length - 1];
    if (last.score_value !== first.score_value) {
      items.push({
        metric: 'wall_balls',
        label: 'Wall ball capacity',
        fromValue: String(Math.round(first.score_value)),
        toValue: String(Math.round(last.score_value)),
        deltaLabel: `${Math.round(first.score_value)} → ${Math.round(last.score_value)} controlled reps`,
      });
    }
  }

  const weekBuckets = new Map<string, number>();
  for (const w of yearWorkouts) {
    const d = new Date(w.completed_at!);
    const key = `${d.getFullYear()}-W${Math.ceil(d.getDate() / 7)}-${d.getMonth()}`;
    weekBuckets.set(key, (weekBuckets.get(key) ?? 0) + 1);
  }
  const weeklyCounts = [...weekBuckets.values()];
  if (weeklyCounts.length >= 4) {
    const firstHalf = weeklyCounts.slice(0, Math.floor(weeklyCounts.length / 2));
    const secondHalf = weeklyCounts.slice(Math.floor(weeklyCounts.length / 2));
    const avg = (arr: number[]) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);
    const firstAvg = avg(firstHalf);
    const secondAvg = avg(secondHalf);
    if (Math.abs(secondAvg - firstAvg) >= 0.3) {
      items.push({
        metric: 'weekly_sessions',
        label: 'Average weekly sessions',
        fromValue: firstAvg.toFixed(1),
        toValue: secondAvg.toFixed(1),
        deltaLabel: `${firstAvg.toFixed(1)} → ${secondAvg.toFixed(1)}`,
      });
    }
  }

  const totalDistance = yearWorkouts.reduce((sum, w) => sum + (w.distance_meters ?? 0), 0);
  if (totalDistance >= 5000 && runWorkouts.length >= 3) {
    const miles = (totalDistance / 1609.34).toFixed(0);
    items.push({
      metric: 'total_distance',
      label: 'Total running distance',
      fromValue: '—',
      toValue: `${miles} mi`,
      deltaLabel: `${miles} miles logged`,
    });
  }

  return {
    items,
    hasMeasurableProgress: items.length > 0,
  };
}
