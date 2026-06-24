import type { StationName, StationScore } from '@/types';
import { formatRelativeTime } from '@/lib/utils';

export type StationDataTier = 'none' | 'baseline' | 'full';

export type SplitConfidenceLevel = 'early' | 'moderate' | 'strong';

export interface AthleteStationData {
  tier: StationDataTier;
  scoreCount: number;
  latest: StationScore | null;
  display: string;
  recordedLabel: string | null;
}

export interface StationConfidenceView {
  station: StationName;
  user: AthleteStationData;
  partner: AthleteStationData;
  canRecommendSplit: boolean;
  splitConfidence: SplitConfidenceLevel | null;
  trend: 'improving' | 'stable' | 'declining' | null;
  recommendation: string | null;
  partnerAPct: number | null;
  partnerBPct: number | null;
}

const WINDOW_DAYS = 45;

function cutoffDate(): Date {
  const d = new Date();
  d.setDate(d.getDate() - WINDOW_DAYS);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function getRecentStationScores(
  scores: StationScore[],
  profileId: string,
  station: StationName
): StationScore[] {
  const cutoff = cutoffDate();
  return scores
    .filter(
      (s) =>
        s.profile_id === profileId &&
        s.station_name === station &&
        new Date(s.recorded_at) >= cutoff
    )
    .sort((a, b) => new Date(b.recorded_at).getTime() - new Date(a.recorded_at).getTime());
}

export function formatStationScore(score: StationScore | null): string {
  if (!score) return 'No data yet';
  if (score.unit === 'sec/km') {
    const m = Math.floor(score.score_value / 60);
    const s = Math.round(score.score_value % 60);
    return `${m}:${String(s).padStart(2, '0')}/km`;
  }
  if (score.unit === 'sec/500m') {
    const m = Math.floor(score.score_value / 60);
    const s = Math.round(score.score_value % 60);
    return `${m}:${String(s).padStart(2, '0')}/500m`;
  }
  if (score.unit === 'unbroken') return `${score.score_value} unbroken`;
  if (score.unit === 'sec') return `${score.score_value}s`;
  return `${score.score_value} ${score.unit}`;
}

function athleteData(scores: StationScore[]): AthleteStationData {
  const count = scores.length;
  const latest = scores[0] ?? null;

  if (count === 0) {
    return {
      tier: 'none',
      scoreCount: 0,
      latest: null,
      display: 'No baseline yet',
      recordedLabel: null,
    };
  }

  if (count === 1) {
    return {
      tier: 'baseline',
      scoreCount: 1,
      latest,
      display: formatStationScore(latest),
      recordedLabel: latest ? formatRelativeTime(latest.recorded_at) : null,
    };
  }

  return {
    tier: 'full',
    scoreCount: count,
    latest,
    display: formatStationScore(latest),
    recordedLabel: latest ? formatRelativeTime(latest.recorded_at) : null,
  };
}

function computeTrend(scores: StationScore[]): 'improving' | 'stable' | 'declining' | null {
  if (scores.length < 2) return null;
  const lowerIsBetter = scores[0].unit !== 'unbroken' && scores[0].score_type !== 'reps';
  const latest = scores[0].score_value;
  const previous = scores[1].score_value;
  const delta = latest - previous;
  if (Math.abs(delta) < 0.01) return 'stable';
  if (lowerIsBetter) return delta < 0 ? 'improving' : 'declining';
  return delta > 0 ? 'improving' : 'declining';
}

function splitConfidence(userCount: number, partnerCount: number): SplitConfidenceLevel {
  const total = userCount + partnerCount;
  if (userCount >= 2 && partnerCount >= 2) return 'strong';
  if (total >= 4 || (userCount >= 2 && partnerCount >= 1) || (partnerCount >= 2 && userCount >= 1)) {
    return 'moderate';
  }
  return 'early';
}

function strongerAthleteIsUser(
  userLatest: StationScore | null,
  partnerLatest: StationScore | null
): boolean | null {
  if (!userLatest || !partnerLatest) return null;
  if (userLatest.unit === 'unbroken' || userLatest.score_type === 'reps') {
    return userLatest.score_value >= partnerLatest.score_value;
  }
  return userLatest.score_value <= partnerLatest.score_value;
}

export function buildStationConfidenceView(
  station: StationName,
  scores: StationScore[],
  userId: string,
  partnerId: string,
  splitNotes: string | undefined,
  defaultAPct: number,
  defaultBPct: number,
  partnerAName: string,
  partnerBName: string
): StationConfidenceView {
  const userScores = getRecentStationScores(scores, userId, station);
  const partnerScores = getRecentStationScores(scores, partnerId, station);
  const user = athleteData(userScores);
  const partner = athleteData(partnerScores);

  const canRecommendSplit = user.scoreCount >= 1 && partner.scoreCount >= 1;
  const trend = computeTrend(userScores.length >= 2 ? userScores : partnerScores);

  if (!canRecommendSplit) {
    return {
      station,
      user,
      partner,
      canRecommendSplit: false,
      splitConfidence: null,
      trend: null,
      recommendation: null,
      partnerAPct: null,
      partnerBPct: null,
    };
  }

  const confidence = splitConfidence(user.scoreCount, partner.scoreCount);
  const strongerIsUser = strongerAthleteIsUser(user.latest, partner.latest);
  let aPct = defaultAPct;
  let bPct = defaultBPct;

  if (strongerIsUser !== null && confidence !== 'early') {
    if (strongerIsUser) {
      aPct = Math.min(65, defaultAPct + 10);
      bPct = 100 - aPct;
    } else {
      bPct = Math.min(65, defaultBPct + 10);
      aPct = 100 - bPct;
    }
  }

  let recommendation = splitNotes ?? null;
  if (!recommendation && strongerIsUser !== null) {
    recommendation = strongerIsUser
      ? `${partnerAName} leads this station at ${aPct}% — recent data favors ${partnerAName}.`
      : `${partnerBName} leads this station at ${bPct}% — recent data favors ${partnerBName}.`;
  }

  return {
    station,
    user,
    partner,
    canRecommendSplit: true,
    splitConfidence: confidence,
    trend,
    recommendation,
    partnerAPct: aPct,
    partnerBPct: bPct,
  };
}

export const STATION_SCORE_HINTS: Record<
  StationName,
  { metric: string; unit: string; scoreType: string; placeholder: string }
> = {
  running: { metric: 'Pace per km', unit: 'sec/km', scoreType: 'pace', placeholder: '420' },
  ski_erg: { metric: '500m time (seconds)', unit: 'sec/500m', scoreType: 'time', placeholder: '112' },
  sled_push: { metric: '50m time (seconds)', unit: 'sec', scoreType: 'time', placeholder: '95' },
  sled_pull: { metric: '50m time (seconds)', unit: 'sec', scoreType: 'time', placeholder: '98' },
  burpee_broad_jumps: { metric: '80m time (seconds)', unit: 'sec', scoreType: 'time', placeholder: '180' },
  row: { metric: '500m time (seconds)', unit: 'sec/500m', scoreType: 'time', placeholder: '108' },
  farmers_carry: { metric: '200m time (seconds)', unit: 'sec', scoreType: 'time', placeholder: '120' },
  sandbag_lunges: { metric: '100m time (seconds)', unit: 'sec', scoreType: 'time', placeholder: '240' },
  wall_balls: { metric: 'Unbroken reps', unit: 'unbroken', scoreType: 'reps', placeholder: '50' },
};

export type PaceLeader = 'athlete_a' | 'athlete_b' | 'alternate';

export function parseKmPaceSeconds(paceStr: string): number | null {
  const match = paceStr.match(/(\d+):(\d+)/);
  if (!match) return null;
  return parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
}

export function formatKmSplit(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.round(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}/km`;
}
