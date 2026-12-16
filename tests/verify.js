/* Browser port of the original node:test suites (triage, validators, formatters, coastal model). */
(function (BI) {
  'use strict';
  const { triage } = BI.triage;
  const V = BI.val;
  const F = BI.fmt;
  const C = BI.coastal;
  const results = [];
  const test = (name, fn) => {
    try {
      fn();
      results.push({ name, ok: true });
    } catch (err) {
      results.push({ name, ok: false, error: err.message });
    }
  };
  const eq = (a, b) => {
    if (a !== b) throw new Error(`expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`);
  };
  const ok = (v) => {
    if (!v) throw new Error('expected a truthy value');
  };
  const deepEq = (a, b) => {
    if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`);
  };

  // ---- Triage engine ----
  test('explicit pollution type sets category and department (R1)', () => {
    const r = triage({ type: 'pollution', severity: 2, location: 'Harbour', description: 'Smell reported' });
    eq(r.category, 'Pollution');
    eq(r.department, 'Marine Pollution Response Unit');
    eq(r.rules.find((x) => x.id === 'R1').fired, true);
  });
  test('oil sheen at severity 4 gives P1 through keyword match (R2 and R3)', () => {
    const r = triage({ type: 'other', severity: 4, location: 'Karachi harbour', description: 'Oil sheen spreading near the wall' });
    eq(r.category, 'Pollution');
    eq(r.priority, 'P1');
    ok(r.fired.some((f) => f.id === 'R2'));
  });
  test('keyword "net" does not match inside "internet"', () => {
    const r = triage({ type: 'other', severity: 2, location: 'Office', description: 'Slow internet connection at the office' });
    eq(r.category, 'General marine concern');
  });
  test('flood at severity 3 is escalated from P2 to P1 (R4)', () => {
    const r = triage({ type: 'flood', severity: 3, location: 'Delta village', description: 'Water rising fast' });
    eq(r.priority, 'P1');
    eq(r.rules.find((x) => x.id === 'R4').fired, true);
  });
  test('life-risk words raise priority one level but never above P1 (R5)', () => {
    eq(triage({ type: 'stranded', severity: 2, location: 'Beach', description: 'Dolphin stranded, child nearby' }).priority, 'P2');
    eq(triage({ type: 'stranded', severity: 5, location: 'Beach', description: 'People trapped near the dolphin' }).priority, 'P1');
  });
  test('severity is clamped to 1 to 5 and maps to P4 at the bottom', () => {
    const r = triage({ type: 'illegal-fishing', severity: 0, location: 'Bay', description: 'Unlicensed trawl boat' });
    eq(r.priority, 'P4');
    eq(r.department, 'Fisheries Compliance Desk');
  });
  test('every result lists all five rules, fired or not', () => {
    const r = triage({ type: 'other', severity: 1, location: 'Pier', description: 'Quiet day, nothing unusual' });
    deepEq(r.rules.map((x) => x.id), ['R1', 'R2', 'R3', 'R4', 'R5']);
  });

  // ---- Validators ----
  const goodExpedition = { year: 1960, name: 'Trieste dive', leader: 'Piccard', vessel: 'Trieste', depthM: 10911, findings: 'Flatfish seen above the seabed' };
  test('a complete expedition passes validation', () => eq(V.hasErrors(V.validateExpedition(goodExpedition)), false));
  test('expedition depth above 11,000 m and future years are rejected', () => {
    const e = V.validateExpedition({ ...goodExpedition, depthM: 12000, year: 2999 });
    ok(e.depthM);
    ok(e.year);
  });
  test('empty required fields produce messages for each field', () => {
    const e = V.validateExpedition({ year: '', name: '', leader: '', vessel: '', depthM: '', findings: '' });
    deepEq(Object.keys(e).sort(), ['depthM', 'findings', 'leader', 'name', 'vessel', 'year']);
  });
  test('sighting rejects latitude outside -90 to 90 and future dates', () => {
    const e = V.validateSighting({ species: 'Dugong', lat: 120, lon: 67, date: '2099-01-01', depthM: 3, location: 'Karachi coast', notes: '' });
    ok(e.lat);
    ok(e.date);
    eq(e.species, undefined);
  });
  test('report needs severity 1 to 5 and a description of at least 10 characters', () => {
    ok(V.validateReport({ severity: 9, location: 'Pier', description: 'short' }).severity);
    ok(V.validateReport({ severity: 3, location: 'Pier', description: 'short' }).description);
    eq(V.hasErrors(V.validateReport({ severity: 3, location: 'Pier', description: 'Long enough text here.' })), false);
  });
  test('catch must be a positive weight and a known zone', () => {
    const e = V.validateCatch({ date: '2026-01-01', zoneId: 'nope', species: 'Tuna', kg: 0 }, ['fz1']);
    ok(e.zoneId);
    ok(e.kg);
  });
  test('product codes must be 8 to 14 digits', () => {
    eq(V.isValidCode('8901234567890'), true);
    eq(V.isValidCode('12AB'), false);
    eq(V.isValidCode('123'), false);
  });
  test('photo validation rejects non-images and files over 1 MB', () => {
    ok(V.validatePhotoFile({ type: 'application/pdf', size: 10 }).photo);
    ok(V.validatePhotoFile({ type: 'image/png', size: 2 * 1024 * 1024 }).photo);
    eq(V.hasErrors(V.validatePhotoFile({ type: 'image/png', size: 1000 })), false);
  });

  // ---- Formatters ----
  test('pressure approximation P = 1 + depth/10 gives about 1,092 atm at the Trieste dive', () => {
    eq(Math.round(F.pressureAtm(10911)), 1092);
    eq(F.pressureAtm(0), 1);
  });
  test('depth formats in metres or feet depending on units', () => {
    eq(F.formatDepth(1000, 'metric'), '1,000 m');
    eq(F.formatDepth(1000, 'imperial'), '3,281 ft');
  });
  test('numbers use thousands separators and clamp works at both ends', () => {
    eq(F.formatNumber(10935), '10,935');
    eq(F.clamp(15, 0, 10), 10);
    eq(F.clamp(-3, 0, 10), 0);
  });
  test('joinList builds readable English lists', () => {
    eq(F.joinList(['Reef', 'Shelf', 'Estuary']), 'Reef, Shelf and Estuary');
    eq(F.joinList(['Reef']), 'Reef');
  });

  // ---- Sea-level model ----
  test('no sea-level rise means no exposure', () => {
    eq(C.exposureShare(0, 5), 0);
    eq(C.exposureShare(-1, 5), 0);
  });
  test('exposure share is capped at 90 percent', () => eq(C.exposureShare(50, 1), 0.9));
  test('lower elevation gives a larger exposure share for the same rise', () => ok(C.exposureShare(1, 2) > C.exposureShare(1, 10)));
  test('lead time thresholds: 24 h up to 0.5 m, 48 h up to 1.0 m, 72 h above', () => {
    eq(C.leadTimeHours(0.5), 24);
    eq(C.leadTimeHours(1.0), 48);
    eq(C.leadTimeHours(1.1), 72);
  });
  test('city exposure returns a whole-number population and a level', () => {
    const r = C.cityExposure({ population: 1000000, elevationM: 4 }, 1);
    eq(Number.isInteger(r.exposed), true);
    eq(r.leadHours, 48);
    eq(r.level, 'warning');
  });

  const passed = results.filter((r) => r.ok).length;
  const summary = document.getElementById('summary');
  summary.textContent = `${passed} of ${results.length} checks passed`;
  summary.className = `fw-bold mb-3 ${passed === results.length ? 'ok' : 'bad'}`;
  document.getElementById('results').innerHTML = results.map((r) => `<li class="${r.ok ? 'ok' : 'bad'}">${r.ok ? 'PASS' : 'FAIL'}: ${BI.esc(r.name)}${r.ok ? '' : ` (${BI.esc(r.error)})`}</li>`).join('');
})((window.BI = window.BI || {}));
