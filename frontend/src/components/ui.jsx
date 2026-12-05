// Small building blocks shared by the pages.

import { capitalize, shortDate } from "../format";

// A labelled form control with an optional error message under it.
export function Field({ label, error, hint, children }) {
  return (
    <label className={`field${error ? " has-error" : ""}`}>
      <span className="field-label">{label}</span>
      {children}
      {hint && !error && <small className="muted">{hint}</small>}
      {error && <small className="field-error">{error}</small>}
    </label>
  );
}

// Shows an ApiError (or any Error). 501 means the SQL isn't written yet.
export function ErrorMessage({ error }) {
  if (!error) return null;
  return (
    <p className={`alert ${error.status === 501 ? "alert-todo" : "alert-error"}`} role="alert">
      {error.status === 501 && <strong>Not built yet. </strong>}
      {error.message}
    </p>
  );
}

export function Notice({ children }) {
  return children ? (
    <p className="alert alert-ok" role="status">
      {children}
    </p>
  ) : null;
}

// columns: [{ key, label, render?: (row) => node, className? }]
export function DataTable({ columns, rows, rowKey, empty = "Nothing to show." }) {
  if (!rows?.length) return <p className="muted">{empty}</p>;
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={rowKey ? row[rowKey] : i}>
              {columns.map((c) => (
                <td key={c.key} className={c.className}>
                  {c.render ? c.render(row) : (row[c.key] ?? "—")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// Combines MEDIA_ITEM.status (condition) with loan state from CHECKOUT.
export function Availability({ item }) {
  if (item.status === "repair") return <span className="status status-off">In repair</span>;
  if (item.status !== "circulating") return <span className="status status-lost">{capitalize(item.status)}</span>;
  if (item.on_loan) return <span className="status status-out">Checked out, due {shortDate(item.due_date)}</span>;
  return <span className="status status-in">On the shelf</span>;
}

// <select> for a list of allowed values, with an optional "any" choice.
export function Choice({ value, onChange, options, anyLabel, ...rest }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} {...rest}>
      {anyLabel !== undefined && <option value="">{anyLabel}</option>}
      {options.map((o) => (
        <option key={o} value={o}>
          {capitalize(o)}
        </option>
      ))}
    </select>
  );
}
