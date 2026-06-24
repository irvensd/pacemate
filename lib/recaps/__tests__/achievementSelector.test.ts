import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { selectBiggestWin } from '../achievementSelector';

describe('achievementSelector', () => {
  it('prefers race completion over total sessions', () => {
    const win = selectBiggestWin({
      totalCompletedSessions: 84,
      longestStreakDays: 18,
      strongestMonth: 'August',
      strongestMonthCount: 12,
      eventsSummary: {
        races: [
          {
            eventName: 'Miami Hybrid Doubles',
            eventDate: '2026-03-15',
            finishTimeSeconds: 5640,
            eventType: 'hybrid_doubles',
            cycleCompleted: true,
          },
        ],
        cyclesCompleted: 1,
        primaryGoal: 'Miami Hybrid Doubles',
      },
      progressSummary: { hasMeasurableProgress: false, items: [] },
      accountabilitySummary: {
        accountabilityWorkoutsCompleted: 0,
        sessionsSharedWithPartner: 0,
        encouragementsSent: 0,
        nudgesReceived: 0,
        crewSessionsCompleted: 0,
        mostActiveBuddyName: null,
        mostActiveBuddySessionCount: 0,
        rescheduledInsteadOfSkipped: 0,
        selfCompletedSessions: 84,
        longestIndependentStreak: 18,
        hasSocialAccountability: false,
      },
    });
    assert.equal(win.type, 'first_completed_race');
  });

  it('does not invent progress without data', () => {
    const win = selectBiggestWin({
      totalCompletedSessions: 8,
      longestStreakDays: 4,
      strongestMonth: 'June',
      strongestMonthCount: 3,
      eventsSummary: { races: [], cyclesCompleted: 1, primaryGoal: null },
      progressSummary: { hasMeasurableProgress: false, items: [] },
      accountabilitySummary: {
        accountabilityWorkoutsCompleted: 3,
        sessionsSharedWithPartner: 0,
        encouragementsSent: 2,
        nudgesReceived: 1,
        crewSessionsCompleted: 0,
        mostActiveBuddyName: 'Jordan',
        mostActiveBuddySessionCount: 3,
        rescheduledInsteadOfSkipped: 2,
        selfCompletedSessions: 8,
        longestIndependentStreak: 4,
        hasSocialAccountability: true,
      },
    });
    assert.ok(['total_sessions', 'accountability_sessions', 'completed_plan_cycle'].includes(win.type));
  });
});
