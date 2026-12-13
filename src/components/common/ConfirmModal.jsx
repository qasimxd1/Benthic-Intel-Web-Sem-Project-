import { Modal, Button } from 'react-bootstrap';

/** Reusable confirmation dialog used before any delete. */
export default function ConfirmModal({ show, title, body, confirmLabel = 'Delete', onConfirm, onCancel }) {
  return (
    <Modal show={show} onHide={onCancel} centered contentClassName="glass" aria-labelledby="confirm-title">
      <Modal.Header closeButton closeVariant="white">
        <Modal.Title id="confirm-title" className="h5">{title}</Modal.Title>
      </Modal.Header>
      <Modal.Body>{body}</Modal.Body>
      <Modal.Footer>
        <Button variant="outline-light" onClick={onCancel}>Cancel</Button>
        <Button variant="danger" onClick={onConfirm}>{confirmLabel}</Button>
      </Modal.Footer>
    </Modal>
  );
}
