import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { calculateProgressSummary } from '../progressCalculator';
import type { Workout, StationScore } from '@/types';

describe('progressCalculator', () => {
  it('returns baseline when insufficient comparison data', () => {
    const summary = calculateProgressSummary([], [], 'u1', 2026);
    assert.equal(summary.hasMeasurableProgress, false);
    assert.equal(summary.items.length, 0);
  });

  it('computes wall ball improvement with two scores', () => {
    const scores: StationScore[] = [
      {
        id: '1',
        profile_id: 'u1',
        team_id: null,
        station_name: 'wall_balls',
        score_type: 'reps',
        score_value: 25,
        unit: 'reps',
        recorded_at: '2026-03-01T10:00:00Z',
        notes: null,
      },
      {
        id: '2',
        profile_id: 'u1',
        team_id: null,
        station_name: 'wall_balls',
        score_type: 'reps',
        score_value: 52,
        unit: 'reps',
        recorded_at: '2026-09-01T10:00:00Z',
        notes: null,
      },
    ];
    const summary = calculateProgressSummary([], scores, 'u1', 2026);
    assert.equal(summary.hasMeasurableProgress, true);
    assert.equal(summary.items[0].metric, 'wall_balls');
  });

  it('computes pace improvement from two runs', () => {
    const workouts: Workout[] = [
      {
        id: '1',
        profile_id: 'u1',
        team_id: null,
        workout_type: 'run',
        title: 'Run',
        completed_at: '2026-02-01T07:00:00Z',
        duration_minutes: 30,
        distance_meters: 5000,
        perceived_effort: 7,
        notes: null,
        proof_image_url: null,
        skipped: false,
        skip_reason: null,
        station_focus: null,
        created_at: '2026-02-01T07:00:00Z',
      },
      {
        id: '2',
        profile_id: 'u1',
        team_id: null,
        workout_type: 'run',
        title: 'Run',
        completed_at: '2026-08-01T07:00:00Z',
        duration_minutes: 27,
        distance_meters: 5000,
        perceived_effort: 7,
        notes: null,
        proof_image_url: null,
        skipped: false,
        skip_reason: null,
        station_focus: null,
        created_at: '2026-08-01T07:00:00Z',
      },
    ];
    const summary = calculateProgressSummary(workouts, [], 'u1', 2026);
    assert.ok(summary.items.some((i) => i.metric === 'run_pace'));
  });
});
