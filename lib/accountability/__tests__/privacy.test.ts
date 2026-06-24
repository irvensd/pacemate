import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buddySummaryExcludesPrivateFields,
  getBuddyVisibleSessionSummary,
} from '../privacy';
import type { PlannedSession } from '@/types';

const session: PlannedSession = {
  id: 's1',
  profile_id: 'u1',
  crew_id: null,
  solo_race_prep_cycle_id: null,
  title: 'Tempo Run',
  workout_type: 'run',
  scheduled_date: '2026-06-20',
  scheduled_time: '06:30',
  status: 'planned',
  plan_origin: 'generated',
  target_duration_minutes: 45,
  note: 'Private note',
  instructions: { warmUp: 'x', mainSet: 'y', coolDown: 'z', targetEffort: 'moderate' },
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
} as PlannedSession;

describe('getBuddyVisibleSessionSummary', () => {
  it('includes title, date, time, and status only', () => {
    const summary = getBuddyVisibleSessionSummary(session);
    assert.equal(summary.title, 'Tempo Run');
    assert.equal(summary.scheduledDate, '2026-06-20');
    assert.equal(summary.scheduledTime, '06:30');
    assert.equal(summary.status, 'planned');
    assert.equal(summary.workoutType, 'run');
  });

  it('excludes health and private plan fields', () => {
    const summary = getBuddyVisibleSessionSummary(session);
    assert.ok(buddySummaryExcludesPrivateFields(summary));
    assert.equal('note' in summary, false);
    assert.equal('target_duration_minutes' in summary, false);
    assert.equal('instructions' in summary, false);
  });
});
