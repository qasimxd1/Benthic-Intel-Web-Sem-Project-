import { test } from 'node:test';
import assert from 'node:assert/strict';
import { exposureShare, leadTimeHours, cityExposure } from '../src/services/coastalModel.js';

test('no sea-level rise means no exposure', () => {
  assert.equal(exposureShare(0, 5), 0);
  assert.equal(exposureShare(-1, 5), 0);
});

test('exposure share is capped at 90 percent', () => {
  assert.equal(exposureShare(50, 1), 0.9);
});

test('lower elevation gives a larger exposure share for the same rise', () => {
  assert.ok(exposureShare(1, 2) > exposureShare(1, 10));
});

test('lead time thresholds: 24 h up to 0.5 m, 48 h up to 1.0 m, 72 h above', () => {
  assert.equal(leadTimeHours(0.5), 24);
  assert.equal(leadTimeHours(1.0), 48);
  assert.equal(leadTimeHours(1.1), 72);
});

test('city exposure returns a whole-number population and a level', () => {
  const city = { population: 1000000, elevationM: 4 };
  const r = cityExposure(city, 1);
  assert.equal(Number.isInteger(r.exposed), true);
  assert.equal(r.leadHours, 48);
  assert.equal(r.level, 'warning');
});
