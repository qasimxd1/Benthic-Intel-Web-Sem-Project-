import { Container, Tabs, Tab, Table, Badge } from 'react-bootstrap';

const TEAM = [
  { name: 'Muhammad Qasim Shafique', roll: 'Fa24-BSSE-220-D', role: 'Group leader, project setup, routing, Context API, deployment, GCR submission' },
  { name: 'M. Shehroz Awan', roll: 'Fa24-BSSE-205-D', role: 'UI/UX design, Bootstrap layout, oceanic CSS theme, accessibility' },
  { name: 'Taha Sadiq', roll: 'Fa24-BSSE-199-D', role: 'Components and API integration: Open-Meteo, OBIS, custom hooks, IndexedDB CRUD' },
  { name: 'Zain', roll: 'Fa24-BSSE-219-D', role: 'Testing, Lighthouse checks, documentation, demo video, triage and PWA diagnostics' },
];

const STACK = [
  ['HTML5', 'Semantic header, nav, main, section, article, footer'],
  ['CSS3', 'Custom properties, glassmorphism, keyframes, media queries, reduced motion'],
  ['JavaScript (ES6+)', 'Modules, async/await, fetch, AbortController, Web Audio, BarcodeDetector'],
  ['React 18 + Vite 5', 'Single-page application, dev server and production build'],
  ['Bootstrap 5 + React-Bootstrap', 'Responsive grid, navbar, cards, modals, tables, tabs, forms'],
  ['React Router 6 (HashRouter)', 'Six routes plus deep links to 16 modules, refresh-safe on GitHub Pages'],
  ['Context API', 'OceanContext: units, favourites, pledges, followed areas, online status'],
  ['Custom hooks', 'useOceanApi, useLocalStore, useIndexedStore, useCountUp'],
  ['localStorage + IndexedDB', 'Preferences in localStorage; CRUD records in IndexedDB'],
  ['Service Worker (PWA)', 'Offline app shell and cached API responses'],
  ['d3-geo + world-atlas', 'Map projection and land outlines for the map modules'],
];

const APIS = [
  ['Open-Meteo Marine API', 'Sea-surface temperature and wave height (Module 2)', 'Free, no key, non-commercial use'],
  ['OBIS API (api.obis.org)', 'Species sighting records (Module 11)', 'Open access, no key'],
  ['Bundled JSON data', 'Depth zones, submersibles, treaties, dive sites, fishing zones, expeditions', 'Offline fallback for every API module'],
];

export default function AboutPage() {
  return (
    <Container className="py-4">
      <header className="bi-page-header">
        <h1 className="display-6 bi-title fw-bold">About and project documentation</h1>
        <p className="lead bi-muted">Team, technology, data sources and the ethics rules followed by this project.</p>
      </header>
      <div className="glass p-3 p-md-4">
        <Tabs defaultActiveKey="team" className="mb-3" variant="pills">
          <Tab eventKey="team" title="Team and roles">
            <Table responsive hover variant="dark" className="table-dark-glass align-middle">
              <thead><tr><th>Member</th><th>Roll number</th><th>Role and tasks</th></tr></thead>
              <tbody>
                {TEAM.map((t) => (
                  <tr key={t.roll}><td>{t.name}</td><td className="bi-mono">{t.roll}</td><td>{t.role}</td></tr>
                ))}
              </tbody>
            </Table>
            <p className="small bi-muted mb-0">Course: Web Engineering (Lab) SEE6503. Instructor: Ms. Laraib Tariq.</p>
          </Tab>
          <Tab eventKey="stack" title="Tech stack">
            <Table responsive variant="dark" className="table-dark-glass">
              <thead><tr><th>Technology</th><th>Used for</th></tr></thead>
              <tbody>{STACK.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody>
            </Table>
          </Tab>
          <Tab eventKey="apis" title="APIs and data">
            <Table responsive variant="dark" className="table-dark-glass">
              <thead><tr><th>Source</th><th>Used for</th><th>Access</th></tr></thead>
              <tbody>{APIS.map(([a, b, c]) => <tr key={a}><td>{a}</td><td>{b}</td><td>{c}</td></tr>)}</tbody>
            </Table>
            <p className="small bi-muted">Full endpoint details are in docs/API_AND_DATA.md.</p>
          </Tab>
          <Tab eventKey="ethics" title="Privacy and ethics">
            <ul>
              <li>All records are dummy or test data. No real personal data, phone numbers or CNICs are collected.</li>
              <li>No API keys are used. The app is free to run and has no paid services.</li>
              <li>Every user-entered value is shown as plain text, never as raw HTML.</li>
              <li>Forms are validated on the client before anything is saved.</li>
              <li>Figures and sources are marked approximate and must be re-checked before real-world use.</li>
            </ul>
            <Badge bg="info" text="dark">Client-side only</Badge>{' '}<Badge bg="success">No backend</Badge>
          </Tab>
        </Tabs>
      </div>
    </Container>
  );
}
