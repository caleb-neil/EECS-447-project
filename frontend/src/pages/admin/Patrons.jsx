import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ACCOUNT_STATUSES } from "../../../../shared/schema.js";
import { api } from "../../api";
import PersonForm from "../../components/PersonForm";
import { Choice, DataTable, ErrorMessage, Field } from "../../components/ui";
import { capitalize, formatDate, fullName } from "../../format";
import { useApi } from "../../useApi";

export default function Patrons() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [status, setStatus] = useState(params.get("status") ?? "");
  const [adding, setAdding] = useState(false);
  const { data, error, loading } = useApi(
    () => api.get("/admin/patrons", Object.fromEntries(params)),
    [params.toString()],
  );

  const search = (e) => {
    e.preventDefault();
    const next = {};
    if (q.trim()) next.q = q.trim();
    if (status) next.status = status;
    setParams(next);
  };

  const create = async (person) => {
    const { patron } = await api.post("/admin/patrons", person);
    navigate(`/admin/patrons/${patron.patron_id}`);
  };

  const columns = [
    { key: "patron_id", label: "ID" },
    { key: "name", label: "Name", render: (p) => <Link to={`/admin/patrons/${p.patron_id}`}>{fullName(p)}</Link> },
    { key: "email", label: "Email" },
    { key: "phone", label: "Phone" },
    { key: "account_status", label: "Status", render: (p) => capitalize(p.account_status) },
    { key: "membership_date", label: "Member since", render: (p) => formatDate(p.membership_date) },
  ];

  return (
    <>
      <div className="title-row">
        <h1>Patrons</h1>
        {!adding && (
          <button type="button" onClick={() => setAdding(true)}>
            Add patron
          </button>
        )}
      </div>

      {adding && (
        <section className="panel">
          <h2>New patron</h2>
          <PersonForm kind="patron" isNew onSave={create} onCancel={() => setAdding(false)} submitLabel="Create" />
        </section>
      )}

      <form className="filters" onSubmit={search}>
        <Field label="Name or email">
          <input value={q} onChange={(e) => setQ(e.target.value)} />
        </Field>
        <Field label="Status">
          <Choice value={status} onChange={setStatus} options={ACCOUNT_STATUSES} anyLabel="Any" />
        </Field>
        <button type="submit">Search</button>
      </form>

      <ErrorMessage error={error} />
      {loading ? (
        <p className="muted">Loading…</p>
      ) : (
        data && <DataTable columns={columns} rows={data.patrons} rowKey="patron_id" empty="No patrons match." />
      )}
    </>
  );
}
