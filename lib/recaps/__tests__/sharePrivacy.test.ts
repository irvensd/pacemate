import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { applySharePrivacy, defaultSharePrivacy } from '../shareCardGenerator';

describe('sharePrivacy', () => {
  it('defaults name and finish time off', () => {
    const privacy = defaultSharePrivacy();
    assert.equal(privacy.includeName, false);
    assert.equal(privacy.includeFinishTime, false);
    assert.equal(privacy.includeExactTrainingNumbers, false);
  });

  it('strips finish time when toggle off', () => {
    const result = applySharePrivacy(
      {
        headline: 'Miami Hybrid Doubles',
        statLines: ['84 Sessions'],
        eventName: 'Miami Hybrid Doubles',
        finishTime: '1:34:00',
      },
      { ...defaultSharePrivacy(), includeEventName: true, includeFinishTime: false },
      'Irvens'
    );
    assert.equal(result.finishTime, undefined);
    assert.ok(!result.headline.includes('Irvens'));
  });

  it('includes name only when opted in', () => {
    const result = applySharePrivacy(
      { headline: '84 Sessions Completed', statLines: ['84 Sessions'] },
      { ...defaultSharePrivacy(), includeName: true },
      'Irvens'
    );
    assert.ok(result.headline.includes('Irvens'));
  });
});
