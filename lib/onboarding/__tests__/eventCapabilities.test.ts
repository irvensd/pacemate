import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getAvailablePlanSources,
  getEventCapabilities,
  planSourceToPlanningMode,
} from '../eventCapabilities';

test('plan source step filters marathon correctly', () => {
  assert.equal(getAvailablePlanSources('race_marathon').includes('veyrivo_guided'), false);
});

test('5K guided onboarding capabilities', () => {
  const caps = getEventCapabilities('race_5k');
  assert.equal(caps.guidedPlansAvailable, true);
  assert.equal(caps.stationFocus, false);
});

test('planSourceToPlanningMode maps guided to generated', () => {
  assert.equal(planSourceToPlanningMode('veyrivo_guided'), 'generated');
  assert.equal(planSourceToPlanningMode('imported'), 'manual');
});
