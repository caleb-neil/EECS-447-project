import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ITEM_STATUSES, MEDIA_TYPES } from "../../../shared/schema.js";
import { api } from "../api";
import { capitalize, year } from "../format";
import { useApi } from "../useApi";
import { Availability, Choice, DataTable, ErrorMessage, Field } from "./ui";

const FILTERS = ["title", "author", "isbn", "media_type", "status", "available"];

// Catalog search used by both views. The filters live in the URL, so a search
// survives going to an item and pressing Back.
// staff: shows the status filter (librarians can see lost/withdrawn items).
export default function ItemSearch({ linkBase, staff = false }) {
  const [params, setParams] = useSearchParams();
  const [form, setForm] = useState(() =>
    Object.fromEntries(FILTERS.map((f) => [f, f === "available" ? params.get(f) === "true" : (params.get(f) ?? "")])),
  );
  const set = (field) => (value) => setForm((f) => ({ ...f, [field]: value }));

  const { data, error, loading } = useApi(
    () => api.get("/catalog/items", Object.fromEntries(params)),
    [params.toString()],
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    for (const f of FILTERS) {
      const v = form[f];
      if (v === true) next[f] = "true";
      else if (typeof v === "string" && v.trim()) next[f] = v.trim();
    }
    setParams(next);
  };

  const columns = [
    {
      key: "title",
      label: "Title",
      className: "title",
      render: (i) => <Link to={`${linkBase}/${i.media_id}`}>{i.title}</Link>,
    },
    { key: "author", label: "Author" },
    { key: "media_type", label: "Type", render: (i) => capitalize(i.media_type) },
    { key: "publication_date", label: "Year", render: (i) => year(i.publication_date) },
    { key: "availability", label: "Availability", render: (i) => <Availability item={i} /> },
  ];

  return (
    <>
      <form className="filters" onSubmit={handleSubmit}>
        <Field label="Title">
          <input value={form.title} onChange={(e) => set("title")(e.target.value)} />
        </Field>
        <Field label="Author">
          <input value={form.author} onChange={(e) => set("author")(e.target.value)} />
        </Field>
        <Field label="ISBN">
          <input value={form.isbn} onChange={(e) => set("isbn")(e.target.value)} inputMode="numeric" />
        </Field>
        <Field label="Type">
          <Choice value={form.media_type} onChange={set("media_type")} options={MEDIA_TYPES} anyLabel="Any" />
        </Field>
        {staff && (
          <Field label="Condition">
            <Choice value={form.status} onChange={set("status")} options={ITEM_STATUSES} anyLabel="Any" />
          </Field>
        )}
        <label className="check">
          <input type="checkbox" checked={form.available} onChange={(e) => set("available")(e.target.checked)} />
          On the shelf now
        </label>
        <button type="submit">Search</button>
      </form>

      <ErrorMessage error={error} />
      {loading ? (
        <p className="muted">Searching…</p>
      ) : (
        data && <DataTable columns={columns} rows={data.items} rowKey="media_id" empty="No items match." />
      )}
    </>
  );
}
