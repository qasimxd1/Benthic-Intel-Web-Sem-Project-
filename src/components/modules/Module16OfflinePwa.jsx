import { useCallback, useEffect, useState } from 'react';
import { Row, Col, Button, Badge, Table } from 'react-bootstrap';
import ModuleFrame from '../common/ModuleFrame.jsx';
import SectionCard from '../common/SectionCard.jsx';
import StatTile from '../common/StatTile.jsx';
import { useOcean } from '../../context/OceanContext.jsx';
import { STORES, countRecords } from '../../services/db.js';
import { formatNumber } from '../../utils/formatters.js';

export default function Module16OfflinePwa() {
  const { online } = useOcean();
  const [swState, setSwState] = useState('checking');
  const [caches_, setCaches] = useState([]);
  const [storage, setStorage] = useState(null);
  const [counts, setCounts] = useState({});
  const [localKeys, setLocalKeys] = useState(0);
  const [installEvent, setInstallEvent] = useState(null);
  const [note, setNote] = useState('');

  const refresh = useCallback(async () => {
    // Service worker status
    if (!('serviceWorker' in navigator)) setSwState('unsupported');
    else {
      const reg = await navigator.serviceWorker.getRegistration();
      setSwState(reg?.active ? 'active' : navigator.serviceWorker.controller ? 'controlled' : 'not registered (use the production build)');
    }
    // Cache storage: names and entry counts
    if ('caches' in window) {
      const names = await caches.keys();
      const details = await Promise.all(names.map(async (n) => ({ name: n, entries: (await (await caches.open(n)).keys()).length })));
      setCaches(details);
    }
    // Storage estimate
    if (navigator.storage?.estimate) {
      const est = await navigator.storage.estimate();
      setStorage(est);
    }
    // IndexedDB record counts
    const result = {};
    for (const s of STORES) {
      try { result[s] = await countRecords(s); } catch { result[s] = 'unavailable'; }
    }
    setCounts(result);
    // localStorage keys used by this app
    try {
      setLocalKeys(Object.keys(window.localStorage).filter((k) => k.startsWith('bi:')).length);
    } catch { setLocalKeys(0); }
  }, []);

  useEffect(() => {
    refresh();
    const onBeforeInstall = (e) => { e.preventDefault(); setInstallEvent(e); };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, [refresh]);

  const clearApiCache = async () => {
    if (!('caches' in window)) return;
    await caches.delete('benthic-api-v1');
    setNote('API cache cleared. Live data will be fetched again.');
    refresh();
  };

  const install = async () => {
    if (!installEvent) { setNote('Install is offered by the browser when the site is served over HTTPS and the app is not already installed.'); return; }
    installEvent.prompt();
    const choice = await installEvent.userChoice;
    setNote(choice.outcome === 'accepted' ? 'App installed.' : 'Install was dismissed.');
    setInstallEvent(null);
  };

  const totalEntries = caches_.reduce((s, c) => s + c.entries, 0);
  const usedMb = storage?.usage ? storage.usage / (1024 * 1024) : null;

  return (
    <ModuleFrame
      id={16}
      group="Engage"
      icon="bi-wifi-off"
      title="Offline-First PWA Diagnostics"
      summary="See whether the app is online, whether the service worker is active, what is cached, and how much data is stored. Install the app to your home screen."
      howItWorks={[
        'The app shell is cached on the first visit. Pages and assets then open without a connection.',
        'Live API responses are cached network-first, so the last known data stays visible offline.',
        'Records are kept in IndexedDB and preferences in localStorage, so they survive reloads.',
      ]}
    >
      <Row className="g-3 mb-3">
        <Col sm={6} lg={3}><StatTile icon="bi-wifi" label="Connection" value={online ? 'Online' : 'Offline'} hint={online ? 'Live data can load' : 'Showing cached data'} /></Col>
        <Col sm={6} lg={3}><StatTile icon="bi-gear" label="Service worker" value={swState === 'active' || swState === 'controlled' ? 'Active' : 'Inactive'} hint={swState} /></Col>
        <Col sm={6} lg={3}><StatTile icon="bi-archive" label="Cached entries" value={formatNumber(totalEntries)} hint={`${caches_.length} cache(s)`} /></Col>
        <Col sm={6} lg={3}><StatTile icon="bi-hdd" label="Storage used" value={usedMb === null ? '-' : `${formatNumber(usedMb, 2)} MB`} hint="Browser estimate" /></Col>
      </Row>
      <Row className="g-3">
        <Col lg={6}>
          <SectionCard title="Caches" icon="bi-box" actions={<Button size="sm" variant="outline-info" onClick={refresh}>Refresh</Button>}>
            <Table size="sm" variant="dark" className="table-dark-glass mb-3">
              <thead><tr><th>Cache name</th><th>Entries</th></tr></thead>
              <tbody>
                {caches_.length === 0 && <tr><td colSpan={2} className="bi-muted">No caches yet. Load the app once while online.</td></tr>}
                {caches_.map((c) => <tr key={c.name}><td className="bi-mono">{c.name}</td><td>{c.entries}</td></tr>)}
              </tbody>
            </Table>
            <Button variant="outline-danger" size="sm" onClick={clearApiCache}>Clear live-data cache</Button>
          </SectionCard>
        </Col>
        <Col lg={6}>
          <SectionCard title="Local data" icon="bi-database">
            <Table size="sm" variant="dark" className="table-dark-glass mb-3">
              <thead><tr><th>IndexedDB store</th><th>Records</th></tr></thead>
              <tbody>{STORES.map((s) => <tr key={s}><td className="bi-mono">{s}</td><td>{counts[s] ?? '…'}</td></tr>)}</tbody>
            </Table>
            <div className="small bi-muted mb-3">localStorage keys used by Benthic Intel: {localKeys}</div>
            <Button variant="ocean" size="sm" onClick={install} disabled={!installEvent}><i className="bi bi-download me-1" aria-hidden="true" />Install app</Button>{' '}
            {!installEvent && <Badge bg="secondary" className="ms-2">Install not offered yet</Badge>}
            <div role="status" className="small text-info mt-3">{note}</div>
          </SectionCard>
        </Col>
      </Row>
    </ModuleFrame>
  );
}
