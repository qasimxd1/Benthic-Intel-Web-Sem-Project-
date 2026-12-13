import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateExpedition, validateSighting, validateReport, validateCatch, isValidCode, hasErrors, validatePhotoFile } from '../src/utils/validators.js';

const goodExpedition = { year: 1960, name: 'Trieste dive', leader: 'Piccard', vessel: 'Trieste', depthM: 10911, findings: 'Flatfish seen above the seabed' };

test('a complete expedition passes validation', () => {
  assert.equal(hasErrors(validateExpedition(goodExpedition)), false);
});

test('expedition depth above 11,000 m and future years are rejected', () => {
  const e = validateExpedition({ ...goodExpedition, depthM: 12000, year: 2999 });
  assert.ok(e.depthM);
  assert.ok(e.year);
});

test('empty required fields produce messages for each field', () => {
  const e = validateExpedition({ year: '', name: '', leader: '', vessel: '', depthM: '', findings: '' });
  assert.deepEqual(Object.keys(e).sort(), ['depthM', 'findings', 'leader', 'name', 'vessel', 'year']);
});

test('sighting rejects latitude outside -90 to 90 and future dates', () => {
  const e = validateSighting({ species: 'Dugong', lat: 120, lon: 67, date: '2099-01-01', depthM: 3, location: 'Karachi coast', notes: '' });
  assert.ok(e.lat);
  assert.ok(e.date);
  assert.equal(e.species, undefined);
});

test('report needs severity 1 to 5 and a description of at least 10 characters', () => {
  assert.ok(validateReport({ severity: 9, location: 'Pier', description: 'short' }).severity);
  assert.ok(validateReport({ severity: 3, location: 'Pier', description: 'short' }).description);
  assert.equal(hasErrors(validateReport({ severity: 3, location: 'Pier', description: 'Long enough text here.' })), false);
});

test('catch must be a positive weight and a known zone', () => {
  const e = validateCatch({ date: '2026-01-01', zoneId: 'nope', species: 'Tuna', kg: 0 }, ['fz1']);
  assert.ok(e.zoneId);
  assert.ok(e.kg);
});

test('product codes must be 8 to 14 digits', () => {
  assert.equal(isValidCode('8901234567890'), true);
  assert.equal(isValidCode('12AB'), false);
  assert.equal(isValidCode('123'), false);
});

test('photo validation rejects non-images and files over 1 MB', () => {
  assert.ok(validatePhotoFile({ type: 'application/pdf', size: 10 }).photo);
  assert.ok(validatePhotoFile({ type: 'image/png', size: 2 * 1024 * 1024 }).photo);
  assert.equal(hasErrors(validatePhotoFile({ type: 'image/png', size: 1000 })), false);
});
