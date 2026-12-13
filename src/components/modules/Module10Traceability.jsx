import { useEffect, useRef, useState } from 'react';
import { Row, Col, Form, Button, Badge, Alert } from 'react-bootstrap';
import ModuleFrame from '../common/ModuleFrame.jsx';
import SectionCard from '../common/SectionCard.jsx';
import EmptyState from '../common/EmptyState.jsx';
import { TRACE_PRODUCTS } from '../../data/oceanData.js';
import { isValidCode } from '../../utils/validators.js';
import { useIndexedStore } from '../../hooks/useIndexedStore.js';

const STATUS_BG = { Sustainable: 'success', Monitored: 'warning' };

export default function Module10Traceability() {
  const [code, setCode] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [scanning, setScanning] = useState(false);
  const [scanMsg, setScanMsg] = useState('');
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const { items: lookups, add: saveLookup } = useIndexedStore('lookups', []);

  // Stop the camera when the component unmounts.
  useEffect(() => () => stopCamera(), []); // eslint-disable-line react-hooks/exhaustive-deps

  function stopCamera() {
    if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }

  const lookup = (value) => {
    const clean = String(value).trim();
    if (!isValidCode(clean)) {
      setError('Enter 8 to 14 digits, for example 8901234567890.');
      setResult(null);
      return;
    }
    setError('');
    setCode(clean);
    setResult(TRACE_PRODUCTS[clean] ? { code: clean, ...TRACE_PRODUCTS[clean] } : { code: clean, notFound: true });
  };

  const startScan = async () => {
    setScanMsg('');
    if (!('BarcodeDetector' in window) || !navigator.mediaDevices?.getUserMedia) {
      setScanMsg('Camera scanning is not supported in this browser. Type the code instead.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play(); }
      setScanning(true);
      const detector = new window.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'code_128'] });
      const tick = async () => {
        if (!streamRef.current || !videoRef.current) return;
        try {
          const found = await detector.detect(videoRef.current);
          if (found.length) {
            stopCamera();
            setScanning(false);
            lookup(found[0].rawValue);
            return;
          }
        } catch { /* frame not ready yet */ }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    } catch {
      setScanMsg('Camera permission was refused or no camera is available. Type the code instead.');
    }
  };

  const stopScan = () => { stopCamera(); setScanning(false); };

  const saveUnverified = async () => {
    await saveLookup({ code: result.code, note: 'Not found in the product table. Saved as unverified.' });
  };

  return (
    <ModuleFrame
      id={10}
      group="Act"
      icon="bi-upc-scan"
      title="Seafood Traceability Tracker"
      summary="Type a product code or scan a barcode to see where a seafood product came from, how it was handled, and its sustainability status."
      howItWorks={[
        'Enter 8 to 14 digits, or use the camera if your browser supports the BarcodeDetector API.',
        'Known codes show origin, handling steps and status. Unknown codes can be saved as unverified lookups.',
        'Try the sample codes 8901234567890 and 8901234567906.',
      ]}
    >
      <Row className="g-3">
        <Col lg={5}>
          <SectionCard title="Look up a product" icon="bi-search">
            <Form onSubmit={(e) => { e.preventDefault(); lookup(code); }} noValidate>
              <Form.Group controlId="code" className="mb-2">
                <Form.Label>Product code</Form.Label>
                <Form.Control inputMode="numeric" value={code} onChange={(e) => setCode(e.target.value)} isInvalid={!!error} placeholder="8901234567890" />
                <Form.Control.Feedback type="invalid">{error}</Form.Control.Feedback>
              </Form.Group>
              <Button type="submit" variant="ocean">Look up</Button>
            </Form>
            <div className="small bi-muted mt-3 mb-1">Sample codes</div>
            <div className="d-flex flex-wrap gap-2">
              {Object.keys(TRACE_PRODUCTS).map((c) => <Button key={c} size="sm" variant="outline-info" onClick={() => lookup(c)}>{c}</Button>)}
            </div>
            <hr className="border-info-subtle" />
            <div className="d-flex gap-2 mb-2">
              {!scanning ? <Button size="sm" variant="outline-light" onClick={startScan}><i className="bi bi-camera me-1" aria-hidden="true" />Scan with camera</Button> : <Button size="sm" variant="outline-danger" onClick={stopScan}>Stop camera</Button>}
            </div>
            {scanMsg && <Alert variant="warning" className="py-2 small">{scanMsg}</Alert>}
            <video ref={videoRef} className={`w-100 rounded-3 ${scanning ? '' : 'd-none'}`} muted playsInline aria-label="Camera preview for barcode scanning" />
          </SectionCard>
          <div className="mt-3">
            <SectionCard title="Recent unverified lookups" icon="bi-clock">
              {lookups.length === 0 ? <div className="small bi-muted">None saved yet.</div> : (
                <ul className="small mb-0">{lookups.slice(0, 5).map((l) => <li key={l.id} className="bi-mono">{l.code}</li>)}</ul>
              )}
            </SectionCard>
          </div>
        </Col>
        <Col lg={7}>
          {!result && <SectionCard><EmptyState icon="bi-box-seam" title="No product checked yet" text="Look up a code to see its origin and handling." /></SectionCard>}
          {result && result.notFound && (
            <SectionCard title="Not found" icon="bi-question-circle">
              <p>Code <span className="bi-mono">{result.code}</span> is not in the product table.</p>
              <Button variant="outline-warning" onClick={saveUnverified}>Save as unverified lookup</Button>
            </SectionCard>
          )}
          {result && !result.notFound && (
            <SectionCard title={result.product} icon="bi-patch-check">
              <Badge bg={STATUS_BG[result.status] || 'secondary'} text={result.status === 'Monitored' ? 'dark' : undefined} pill className="mb-3">{result.status}</Badge>
              <div className="small bi-muted">Origin</div>
              <div className="mb-2">{result.origin}</div>
              <div className="small bi-muted">Handling</div>
              <div className="mb-3">{result.handling}</div>
              <div className="small bi-muted mb-2">Origin to plate</div>
              <ol className="list-unstyled d-flex flex-column gap-2 mb-0">
                {result.steps.map((s, i) => (
                  <li key={s} className="d-flex align-items-center gap-3 bi-fade-in" style={{ animationDelay: `${i * 0.15}s` }}>
                    <span className="rounded-circle d-inline-flex align-items-center justify-content-center" style={{ width: 30, height: 30, background: 'var(--bi-teal)' }}>{i + 1}</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ol>
            </SectionCard>
          )}
        </Col>
      </Row>
    </ModuleFrame>
  );
}
