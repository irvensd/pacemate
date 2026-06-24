import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { generateAnnualRecap, buildStorySlides } from '../annualRecapEngine';
import { emptyAppDataSnapshot, type AppDataSnapshot } from '@/types/appData';

describe('annualRecapEngine', () => {
  it('builds recap slides from real workout data', () => {
    const state: AppDataSnapshot = {
      ...emptyAppDataSnapshot(),
      profiles: [{ id: 'u1', first_name: 'Irvens', last_name: 'M', username: 'irvens', city: 'Houston', avatar_url: null, experience_level: 'intermediate', created_at: '2025-01-01T00:00:00Z' }],
      workouts: Array.from({ length: 12 }, (_, i) => ({
        id: `w-${i}`,
        profile_id: 'u1',
        team_id: null,
        solo_race_prep_cycle_id: 'cycle-1',
        workout_type: 'run' as const,
        title: 'Easy Run',
        completed_at: `2026-${String((i % 12) + 1).padStart(2, '0')}-15T08:00:00Z`,
        duration_minutes: 45,
        distance_meters: 8000,
        perceived_effort: 6,
        notes: null,
        proof_image_url: null,
        skipped: false,
        skip_reason: null,
        station_focus: null,
        planned_session_id: null,
        created_at: '2026-01-01T00:00:00Z',
      })),
      soloRacePrepCycles: [{
        id: 'cycle-1',
        profile_id: 'u1',
        event_name: 'Test 10K',
        event_type: '10k',
        event_date: '2026-12-01',
        event_city: 'Austin',
        status: 'active',
        training_days_per_week: 4,
        main_objective: 'improve_performance',
        reminder_time: '06:30',
        preferred_training_days: [1, 2, 4, 6],
        goal_finish_time_seconds: 2400,
        projected_finish_time_seconds: 2500,
        station_focus: [],
        created_at: '2026-01-01T00:00:00Z',
        updated_at: '2026-01-01T00:00:00Z',
      }],
      activeSoloRacePrepCycleId: 'cycle-1',
    };

    const result = generateAnnualRecap({
      state,
      profileId: 'u1',
      recapYear: 2026,
    });
    const slides = buildStorySlides(result.recap);
    assert.ok(slides.length >= 5);
    assert.ok(result.recap.total_completed_sessions >= 1);
  });
});
