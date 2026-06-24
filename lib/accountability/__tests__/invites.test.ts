import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import type { AppDataSnapshot } from '@/types/appData';
import type { PlannedSession } from '@/types';
import { createWorkoutInvite, respondToWorkoutInvite } from '../invites';

const USER_ID = 'user-a';
const PARTNER_ID = 'user-b';

function minimalSession(id: string): PlannedSession {
  return {
    id,
    profile_id: USER_ID,
    crew_id: null,
    solo_race_prep_cycle_id: null,
    title: 'Tempo Run',
    workout_type: 'run',
    scheduled_date: '2026-06-25',
    scheduled_time: '06:30',
    status: 'planned',
    plan_origin: 'generated',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  } as PlannedSession;
}

function minimalState(session: PlannedSession): AppDataSnapshot {
  return {
    accountabilityConnections: [],
    workoutAccountabilityInvites: [],
    accountabilityInteractions: [],
    plannedSessions: [session],
    profiles: [],
    activityFeed: [],
    activeSoloRacePrepCycleId: null,
    soloRacePrepCycles: [],
    commitments: [],
    stationScores: [],
    annualRecaps: [],
    workouts: [],
    team: null,
    raceStrategy: null,
    racePartnerPair: null,
    trainingMode: 'solo',
    soloMode: true,
  };
}

describe('workout accountability invites', () => {
  it('creates a pending invite', () => {
    const session = minimalSession('sess-1');
    const state = minimalState(session);
    const next = createWorkoutInvite(state, {
      inviterProfileId: USER_ID,
      inviteeProfileId: PARTNER_ID,
      plannedSessionId: session.id,
      inviteType: 'keep_accountable',
      recurrenceType: 'one_time',
      scheduledAt: '2026-06-25T06:30:00Z',
    });
    assert.equal(next.workoutAccountabilityInvites.length, 1);
    assert.equal(next.workoutAccountabilityInvites[0].status, 'pending');
  });

  it('accepts an invite', () => {
    const session = minimalSession('sess-2');
    let state = minimalState(session);
    state = createWorkoutInvite(state, {
      inviterProfileId: USER_ID,
      inviteeProfileId: PARTNER_ID,
      plannedSessionId: session.id,
      inviteType: 'train_together',
      recurrenceType: 'one_time',
      scheduledAt: '2026-06-25T06:30:00Z',
    });
    const inviteId = state.workoutAccountabilityInvites[0].id;
    const next = respondToWorkoutInvite(state, inviteId, 'accepted');
    assert.equal(next.workoutAccountabilityInvites[0].status, 'accepted');
  });
});
