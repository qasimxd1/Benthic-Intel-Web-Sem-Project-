import { useMemo, useState } from 'react';
import { Container, Row, Col } from 'react-bootstrap';
import SearchBar from '../components/common/SearchBar.jsx';
import ModuleCard from '../components/common/ModuleCard.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import { MODULES, GROUPS } from '../modules/registry.js';

/** Lists the modules of one group (Explore, Act or Engage) with a live search filter. */
export default function GroupPage({ group }) {
  const [query, setQuery] = useState('');
  const meta = GROUPS[group];
  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MODULES.filter((m) => m.group === group && (!q || `${m.title} ${m.summary}`.toLowerCase().includes(q)));
  }, [group, query]);

  return (
    <Container className="py-4">
      <header className="bi-page-header">
        <h1 className="display-6 bi-title fw-bold"><i className={`bi ${meta.icon} me-2`} aria-hidden="true" />{group}</h1>
        <p className="lead bi-muted">{meta.description}</p>
      </header>
      <div className="col-md-6 mb-4 px-0">
        <SearchBar value={query} onChange={setQuery} placeholder={`Search ${group} modules`} label={`Search ${group} modules`} />
      </div>
      {list.length === 0 ? (
        <EmptyState title="No module matches your search" text="Try a shorter word." />
      ) : (
        <Row className="g-3">
          {list.map((m) => (
            <Col sm={6} lg={4} key={m.id}><ModuleCard module={m} /></Col>
          ))}
        </Row>
      )}
    </Container>
  );
}
