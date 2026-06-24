import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { computeSharedWorkoutStatus } from '../sharedStatus';
import type { PlannedSession, WorkoutAccountabilityInvite } from '@/types';

const baseInvite: WorkoutAccountabilityInvite = {
  id: 'inv-1',
  planned_session_id: 's1',
  inviter_profile_id: 'u1',
  invitee_profile_id: 'u2',
  invite_type: 'train_together',
  recurrence_type: 'one_time',
  scheduled_at: new Date(Date.now() + 86400000).toISOString(),
  status: 'accepted',
  message: null,
  linked_session_id: 's2',
  invite_token: 'tok',
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

function session(id: string, status: PlannedSession['status']): PlannedSession {
  return {
    id,
    profile_id: 'u1',
    crew_id: null,
    solo_race_prep_cycle_id: null,
    title: 'Test',
    workout_type: 'run',
    scheduled_date: '2026-06-20',
    scheduled_time: '06:30',
    status,
    plan_origin: 'generated',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  } as PlannedSession;
}

describe('computeSharedWorkoutStatus', () => {
  it('returns planned when neither session is complete', () => {
    const status = computeSharedWorkoutStatus(
      session('s1', 'planned'),
      session('s2', 'planned'),
      baseInvite
    );
    assert.equal(status, 'planned');
  });

  it('returns one_completed when only inviter finished', () => {
    const status = computeSharedWorkoutStatus(
      session('s1', 'completed'),
      session('s2', 'planned'),
      baseInvite
    );
    assert.equal(status, 'one_completed');
  });

  it('returns both_completed when both finished', () => {
    const status = computeSharedWorkoutStatus(
      session('s1', 'completed'),
      session('s2', 'completed'),
      baseInvite
    );
    assert.equal(status, 'both_completed');
  });

  it('returns rescheduled when invite status is rescheduled', () => {
    const status = computeSharedWorkoutStatus(session('s1', 'planned'), session('s2', 'planned'), {
      ...baseInvite,
      status: 'rescheduled',
    });
    assert.equal(status, 'rescheduled');
  });
});
