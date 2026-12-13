import { Form, InputGroup } from 'react-bootstrap';

/** Reusable accessible search input. */
export default function SearchBar({ value, onChange, placeholder = 'Search…', label = 'Search' }) {
  return (
    <InputGroup>
      <InputGroup.Text className="bg-transparent text-info border-info-subtle"><i className="bi bi-search" aria-hidden="true" /></InputGroup.Text>
      <Form.Control
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </InputGroup>
  );
}
