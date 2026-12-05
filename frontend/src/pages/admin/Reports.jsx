import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api";
import { DataTable, ErrorMessage, Field } from "../../components/ui";
import { capitalize, dateInDays, formatDate, formatDateTime } from "../../format";

const itemLink = (r) => <Link to={`/admin/items/${r.media_id}`}>{r.title}</Link>;
const patronLink = (r) => <Link to={`/admin/patrons/${r.patron_id}`}>{r.patron_name}</Link>;

// The required queries from requirements 3.1. #2 and #3 (insert/delete an
// item) are on the Items page; #4 (a patron's checkouts) is on each patron's page.
const REPORTS = [
  {
    n: 1,
    title: "Available copies of a title",
    path: "/admin/reports/available-copies",
    inputs: [{ name: "title", label: "Title", type: "text" }],
    columns: [
      { key: "media_id", label: "ID" },
      { key: "title", label: "Title", render: itemLink },
      { key: "author", label: "Author" },
      { key: "media_type", label: "Type", render: (r) => capitalize(r.media_type) },
      { key: "isbn", label: "ISBN" },
    ],
  },
  {
    n: 5,
    title: "Overdue items",
    path: "/admin/reports/overdue",
    inputs: [],
    columns: [
      { key: "title", label: "Title", render: itemLink },
      { key: "patron_name", label: "Patron", render: patronLink },
      { key: "email", label: "Email" },
      { key: "due_date", label: "Due", render: (r) => formatDateTime(r.due_date) },
      { key: "days_overdue", label: "Days overdue" },
    ],
  },
  {
    n: 6,
    title: "Circulation by item",
    path: "/admin/reports/circulation",
    inputs: [
      { name: "from", label: "From", type: "date", initial: dateInDays(-30) },
      { name: "to", label: "To", type: "date", initial: dateInDays(0) },
    ],
    columns: [
      { key: "title", label: "Title", render: itemLink },
      { key: "media_type", label: "Type", render: (r) => capitalize(r.media_type) },
      { key: "checkout_count", label: "Checkouts" },
    ],
  },
  {
    n: 7,
    title: "Active reservations by hold date",
    path: "/admin/reports/reservations",
    inputs: [],
    columns: [
      { key: "reservation_date", label: "Reserved", render: (r) => formatDateTime(r.reservation_date) },
      { key: "title", label: "Title", render: itemLink },
      { key: "patron_name", label: "Patron", render: patronLink },
    ],
  },
  {
    n: 8,
    title: "Magazine issues of a publication",
    path: "/admin/reports/magazines",
    inputs: [{ name: "title", label: "Publication", type: "text" }],
    columns: [
      { key: "publication_date", label: "Issue date", render: (r) => formatDate(r.publication_date) },
      { key: "title", label: "Title", render: itemLink },
      { key: "volume", label: "Volume" },
      { key: "issue_number", label: "Issue" },
      { key: "frequency", label: "Frequency", render: (r) => capitalize(r.frequency) },
    ],
  },
  {
    n: 9,
    title: "Items by media type",
    path: "/admin/reports/counts",
    inputs: [],
    columns: [
      { key: "media_type", label: "Type", render: (r) => capitalize(r.media_type) },
      { key: "item_count", label: "Items" },
    ],
  },
  {
    n: 10,
    title: "Inactive patrons",
    path: "/admin/reports/inactive-patrons",
    inputs: [{ name: "months", label: "No activity for (months)", type: "number", initial: "6" }],
    columns: [
      { key: "patron_name", label: "Patron", render: patronLink },
      { key: "email", label: "Email" },
      { key: "account_status", label: "Status", render: (r) => capitalize(r.account_status) },
      { key: "last_activity", label: "Last activity", render: (r) => formatDateTime(r.last_activity) },
    ],
  },
];

export default function Reports() {
  return (
    <>
      <h1>Reports</h1>
      <p className="muted">
        Adding and deleting items (queries 2 and 3) is on the Items page. A patron's current checkouts (query 4) are on
        their page under Patrons.
      </p>
      {REPORTS.map((report) => (
        <ReportPanel key={report.n} report={report} />
      ))}
    </>
  );
}

function ReportPanel({ report }) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(report.inputs.map((i) => [i.name, i.initial ?? ""])),
  );
  const [rows, setRows] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const run = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      setRows((await api.get(report.path, values)).rows);
    } catch (err) {
      setRows(null);
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="panel">
      <form className="filters" onSubmit={run}>
        <h2 className="report-title">
          {report.n}. {report.title}
        </h2>
        {report.inputs.map((input) => (
          <Field key={input.name} label={input.label}>
            <input
              type={input.type}
              min={input.type === "number" ? 1 : undefined}
              value={values[input.name]}
              onChange={(e) => setValues((v) => ({ ...v, [input.name]: e.target.value }))}
              required
            />
          </Field>
        ))}
        <button type="submit" disabled={busy}>
          {busy ? "Running…" : "Run"}
        </button>
      </form>
      <ErrorMessage error={error} />
      {rows && <DataTable columns={report.columns} rows={rows} empty="No results." />}
    </section>
  );
}
