import { test } from 'node:test';
import assert from 'node:assert/strict';
import { triage } from '../src/services/triageEngine.js';

test('explicit pollution type sets category and department (R1)', () => {
  const r = triage({ type: 'pollution', severity: 2, location: 'Harbour', description: 'Smell reported' });
  assert.equal(r.category, 'Pollution');
  assert.equal(r.department, 'Marine Pollution Response Unit');
  assert.equal(r.rules.find((x) => x.id === 'R1').fired, true);
});

test('oil sheen at severity 4 gives P1 through keyword match (R2 and R3)', () => {
  const r = triage({ type: 'other', severity: 4, location: 'Karachi harbour', description: 'Oil sheen spreading near the wall' });
  assert.equal(r.category, 'Pollution');
  assert.equal(r.priority, 'P1');
  assert.ok(r.fired.some((f) => f.id === 'R2'));
});

test('keyword "net" does not match inside "internet" (word-start matching)', () => {
  const r = triage({ type: 'other', severity: 2, location: 'Office', description: 'Slow internet connection at the office' });
  assert.equal(r.category, 'General marine concern');
});

test('flood at severity 3 is escalated from P2 to P1 (R4)', () => {
  const r = triage({ type: 'flood', severity: 3, location: 'Delta village', description: 'Water rising fast' });
  assert.equal(r.priority, 'P1');
  assert.equal(r.rules.find((x) => x.id === 'R4').fired, true);
});

test('life-risk words raise priority one level but never above P1 (R5)', () => {
  const low = triage({ type: 'stranded', severity: 2, location: 'Beach', description: 'Dolphin stranded, child nearby' });
  assert.equal(low.priority, 'P2');
  const top = triage({ type: 'stranded', severity: 5, location: 'Beach', description: 'People trapped near the dolphin' });
  assert.equal(top.priority, 'P1');
});

test('severity is clamped to 1 to 5 and maps to P4 at the bottom', () => {
  const r = triage({ type: 'illegal-fishing', severity: 0, location: 'Bay', description: 'Unlicensed trawl boat' });
  assert.equal(r.priority, 'P4');
  assert.equal(r.department, 'Fisheries Compliance Desk');
});

test('every result lists all five rules, fired or not', () => {
  const r = triage({ type: 'other', severity: 1, location: 'Pier', description: 'Quiet day, nothing unusual' });
  assert.deepEqual(r.rules.map((x) => x.id), ['R1', 'R2', 'R3', 'R4', 'R5']);
});
