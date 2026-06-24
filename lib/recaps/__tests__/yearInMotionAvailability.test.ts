import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  getRecapYearForDate,
  getYearInMotionAvailability,
  isYearInMotionSeason,
} from '../yearInMotionAvailability';

describe('yearInMotionAvailability', () => {
  it('returns prior year in January', () => {
    assert.equal(getRecapYearForDate(new Date('2026-01-15')), 2025);
    assert.equal(getYearInMotionAvailability({ now: new Date('2026-01-15') }).recapYear, 2025);
  });

  it('returns current year in December', () => {
    assert.equal(getRecapYearForDate(new Date('2026-12-05')), 2026);
    assert.equal(getYearInMotionAvailability({ now: new Date('2026-12-05') }).isAvailable, true);
  });

  it('is unavailable outside Dec/Jan unless preview', () => {
    assert.equal(isYearInMotionSeason(new Date('2026-06-15')), false);
    assert.equal(getYearInMotionAvailability({ now: new Date('2026-06-15') }).isAvailable, false);
    assert.equal(getYearInMotionAvailability({ preview: true, now: new Date('2026-06-15') }).isAvailable, true);
  });
});
