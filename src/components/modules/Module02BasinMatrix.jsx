import { useEffect, useMemo, useState } from 'react';
import { Table, ProgressBar, Button, ButtonGroup, Form } from 'react-bootstrap';
import ModuleFrame from '../common/ModuleFrame.jsx';
import SectionCard from '../common/SectionCard.jsx';
import LiveBadge from '../common/LiveBadge.jsx';
import { OCEANS } from '../../data/oceanData.js';
import { fetchSeaConditions } from '../../services/marineApi.js';
import { formatNumber, formatMillionKm2 } from '../../utils/formatters.js';

const METRICS = {
  temp: { label: 'Temperature (°C)', get: (o, live) => (live[o.id] ? live[o.id].sst : o.meanTempC), unit: '°C' },
  biodiversity: { label: 'Biodiversity index (1 to 10)', get: (o) => o.biodiversity, unit: '' },
  shipping: { label: 'Shipping lanes (1 to 10)', get: (o) => o.shippingLanes, unit: '' },
};

export default function Module02BasinMatrix() {
  const [live, setLive] = useState({});
  const [status, setStatus] = useState('loading');
  const [metric, setMetric] = useState('temp');
  const [view, setView] = useState('table');
  const [sortKey, setSortKey] = useState('name');
  const [sortDir, setSortDir] = useState('asc');
  const [showLive, setShowLive] = useState(true);

  // Five parallel requests, one per ocean centre. Promise.allSettled keeps the good results if one fails.
  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    Promise.allSettled(OCEANS.map((o) => fetchSeaConditions(o.lat, o.lon, controller.signal))).then((results) => {
      if (controller.signal.aborted) return;
      const map = {};
      results.forEach((r, i) => { if (r.status === 'fulfilled') map[OCEANS[i].id] = r.value; });
      setLive(map);
      setStatus(Object.keys(map).length ? 'live' : 'error');
    });
    return () => controller.abort();
  }, []);

  const rows = useMemo(() => {
    const data = OCEANS.map((o) => ({ ...o, tempShown: METRICS.temp.get(o, showLive ? live : {}) }));
    const keyVal = (o) => (sortKey === 'temp' ? o.tempShown : o[sortKey]);
    return [...data].sort((a, b) => {
      const va = keyVal(a), vb = keyVal(b);
      const cmp = typeof va === 'string' ? va.localeCompare(vb) : va - vb;
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [live, sortKey, sortDir, showLive]);

  const sortBy = (key) => {
    if (sortKey === key) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('asc'); }
  };
  const ariaSort = (key) => (sortKey === key ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none');
  const headerBtn = (key, label) => (
    <button type="button" className="btn btn-link p-0 text-info text-decoration-none fw-semibold" onClick={() => sortBy(key)}>
      {label}{sortKey === key ? (sortDir === 'asc' ? ' ▲' : ' ▼') : ''}
    </button>
  );

  const chartValues = rows.map((o) => METRICS[metric].get(o, showLive ? live : {}));
  const chartMax = Math.max(...chartValues.map((v) => Math.abs(v)), 1);

  return (
    <ModuleFrame
      id={2}
      group="Explore"
      icon="bi-bar-chart-line"
      title="Ocean Basin Matrix"
      summary="Compare the five major oceans side by side. Temperature is pulled live from the Open-Meteo Marine API at each ocean centre."
      howItWorks={[
        'Five requests run in parallel. If one fails, the bundled reference value is used for that ocean.',
        'Click a column heading to sort. Switch between a table and a bar chart.',
        'Turn off live data to compare the bundled reference values only.',
      ]}
    >
      <SectionCard
        title="Basin comparison"
        icon="bi-table"
        actions={
          <div className="d-flex flex-wrap gap-2 align-items-center">
            <LiveBadge status={status} />
            <Form.Check type="switch" id="live-switch" label="Use live data" checked={showLive} onChange={(e) => setShowLive(e.target.checked)} />
            <ButtonGroup size="sm">
              <Button variant={view === 'table' ? 'info' : 'outline-info'} onClick={() => setView('table')}>Table</Button>
              <Button variant={view === 'chart' ? 'info' : 'outline-info'} onClick={() => setView('chart')}>Bar chart</Button>
            </ButtonGroup>
          </div>
        }
      >
        {view === 'table' ? (
          <div className="table-responsive">
            <Table hover variant="dark" className="table-dark-glass align-middle">
              <thead>
                <tr>
                  <th aria-sort={ariaSort('name')}>{headerBtn('name', 'Ocean')}</th>
                  <th aria-sort={ariaSort('areaKm2')}>{headerBtn('areaKm2', 'Area')}</th>
                  <th aria-sort={ariaSort('meanDepthM')}>{headerBtn('meanDepthM', 'Mean depth (m)')}</th>
                  <th aria-sort={ariaSort('tempShown')}>{headerBtn('tempShown', 'Temp (°C)')}</th>
                  <th aria-sort={ariaSort('biodiversity')}>{headerBtn('biodiversity', 'Biodiversity')}</th>
                  <th aria-sort={ariaSort('shippingLanes')}>{headerBtn('shippingLanes', 'Shipping lanes')}</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((o) => (
                  <tr key={o.id}>
                    <td className="fw-semibold">{o.name}</td>
                    <td>{formatMillionKm2(o.areaKm2)}</td>
                    <td>{formatNumber(o.meanDepthM)}</td>
                    <td>
                      <span className="bi-mono">{formatNumber(o.tempShown, 1)}</span>{' '}
                      {showLive && live[o.id] && <small className="text-success">live</small>}
                    </td>
                    <td style={{ minWidth: 120 }}><ProgressBar now={o.biodiversity * 10} aria-label={`Biodiversity ${o.biodiversity} of 10`} /></td>
                    <td style={{ minWidth: 120 }}><ProgressBar variant="warning" now={o.shippingLanes * 10} aria-label={`Shipping ${o.shippingLanes} of 10`} /></td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        ) : (
          <>
            <Form.Select aria-label="Metric" className="mb-3 w-auto" value={metric} onChange={(e) => setMetric(e.target.value)}>
              {Object.entries(METRICS).map(([k, m]) => <option key={k} value={k}>{m.label}</option>)}
            </Form.Select>
            <div className="bi-bar-chart" role="img" aria-label={`Bar chart of ${METRICS[metric].label}`}>
              {rows.map((o, i) => {
                const v = chartValues[i];
                const pct = Math.max(4, (Math.abs(v) / chartMax) * 100);
                return (
                  <div className="bi-bar-col" key={o.id}>
                    <div className="small bi-mono mb-1">{formatNumber(v, metric === 'temp' ? 1 : 0)}{METRICS[metric].unit}</div>
                    <div className="bi-bar" style={{ height: `${pct}%` }} title={`${o.name}: ${v}`} />
                    <div className="bi-bar-label">{o.name}</div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </SectionCard>
    </ModuleFrame>
  );
}
