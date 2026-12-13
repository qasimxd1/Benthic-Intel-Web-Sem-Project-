import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatDepth, pressureAtm, formatNumber, joinList, clamp } from '../src/utils/formatters.js';

test('pressure approximation P = 1 + depth/10 gives about 1,091 atm at the Trieste dive', () => {
  assert.equal(Math.round(pressureAtm(10911)), 1092);
  assert.equal(pressureAtm(0), 1);
});

test('depth formats in metres or feet depending on units', () => {
  assert.equal(formatDepth(1000, 'metric'), '1,000 m');
  assert.equal(formatDepth(1000, 'imperial'), '3,281 ft');
});

test('numbers use thousands separators and clamp works at both ends', () => {
  assert.equal(formatNumber(10935), '10,935');
  assert.equal(clamp(15, 0, 10), 10);
  assert.equal(clamp(-3, 0, 10), 0);
});

test('joinList builds readable English lists', () => {
  assert.equal(joinList(['Reef', 'Shelf', 'Estuary']), 'Reef, Shelf and Estuary');
  assert.equal(joinList(['Reef']), 'Reef');
});
