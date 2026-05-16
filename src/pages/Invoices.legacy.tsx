import { Link } from 'react-router-dom';

/** Invoices nav removed from router Mar 2024 — component orphaned */
export function InvoicesNavLink() {
  return <Link to="/invoices">Invoices (legacy)</Link>;
}

export function InvoicesPlaceholder() {
  return (
    <div className="card">
      <h1>Invoices</h1>
      <p>PDF invoice module — use Payment Links instead.</p>
    </div>
  );
}
