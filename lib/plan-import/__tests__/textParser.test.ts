import test from 'node:test';
import assert from 'node:assert/strict';
import { parsePlanText } from '../textParser';
import { countParsedSessions } from '../mapToPlannedSessions';
import { DEMO_HYBRID_PLAN, DEMO_10K_PLAN } from '../demoPlans';
import {
  getAvailablePlanSources,
  getEventCapabilities,
  EVENT_PROFILES,
} from '../../onboarding/eventCapabilities';

test('parsePlanText counts hybrid demo sessions', () => {
  const plan = parsePlanText(DEMO_HYBRID_PLAN);
  assert.ok(countParsedSessions(plan) >= 5);
  assert.ok(plan.days.some((d) => d.dayLabel === 'Monday'));
});

test('parsePlanText counts 10K demo sessions', () => {
  const plan = parsePlanText(DEMO_10K_PLAN);
  assert.ok(countParsedSessions(plan) >= 6);
});

test('race_10k has no station focus or strategy', () => {
  const caps = getEventCapabilities('race_10k');
  assert.equal(caps.stationFocus, false);
  assert.equal(caps.raceStrategy, false);
  assert.equal(caps.competitionDivision, false);
});

test('race_marathon offers import and manual only', () => {
  const sources = getAvailablePlanSources('race_marathon');
  assert.deepEqual(sources, ['imported', 'simple_manual']);
});

test('hybrid singles offers all plan sources', () => {
  const sources = getAvailablePlanSources('hybrid_singles');
  assert.ok(sources.includes('veyrivo_guided'));
  assert.ok(sources.includes('imported'));
  assert.ok(sources.includes('simple_manual'));
});

test('every event format has profile config', () => {
  for (const format of Object.keys(EVENT_PROFILES)) {
    const profile = EVENT_PROFILES[format as keyof typeof EVENT_PROFILES];
    assert.ok(Array.isArray(profile.focusAreas));
    assert.ok(profile.focusAreas.length > 0);
  }
});
