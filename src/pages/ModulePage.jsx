import { Link, useParams } from 'react-router-dom';
import { Container, Button } from 'react-bootstrap';
import NotFoundPage from './NotFoundPage.jsx';
import { getModule, MODULES } from '../modules/registry.js';

/** Deep-linkable page for any module: /#/module/1 to /#/module/16. */
export default function ModulePage() {
  const { id } = useParams();
  const mod = getModule(id);
  if (!mod) return <NotFoundPage />;
  const Component = mod.component;
  const prev = MODULES.find((m) => m.id === mod.id - 1);
  const next = MODULES.find((m) => m.id === mod.id + 1);
  return (
    <>
      <Component />
      <Container className="pb-4">
        <nav className="d-flex justify-content-between gap-2" aria-label="Module navigation">
          {prev ? <Button as={Link} to={`/module/${prev.id}`} variant="outline-info">Previous: {prev.title}</Button> : <span />}
          {next ? <Button as={Link} to={`/module/${next.id}`} variant="outline-info">Next: {next.title}</Button> : <span />}
        </nav>
      </Container>
    </>
  );
}
