import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FREQUENCIES, ITEM_STATUSES, MEDIA_TYPES } from "../../../../shared/schema.js";
import { cleanItem, hasErrors, validateItem } from "../../../../shared/validate.js";
import { api } from "../../api";
import { Availability, Choice, ErrorMessage, Field, Notice } from "../../components/ui";
import { capitalize, formatDate } from "../../format";
import { useApi } from "../../useApi";
import ItemManagers from "./ItemManagers";

const BLANK = {
  title: "",
  author: "",
  publisher: "",
  publication_date: "",
  media_type: "book",
  status: "circulating",
  isbn: "",
  issue_number: "",
  volume: "",
  frequency: "monthly",
};

// /admin/items/new and /admin/items/:id
export default function ItemForm() {
  const { id } = useParams();
  const isNew = id === undefined;
  const existing = useApi(() => (isNew ? Promise.resolve(null) : api.get(`/catalog/items/${id}`)), [id]);

  if (existing.loading && !existing.data) return <p className="muted">Loading…</p>;
  if (existing.error) return <ErrorMessage error={existing.error} />;
  const item = existing.data?.item;

  return (
    <>
      <Link className="back" to="/admin/items">
        Back to items
      </Link>
      <h1>{isNew ? "Add an item" : item.title}</h1>
      {!isNew && (
        <dl className="facts lede-facts">
          <div>
            <dt>Item no.</dt>
            <dd>{item.media_id}</dd>
          </div>
          <div>
            <dt>Type</dt>
            <dd>{capitalize(item.media_type)}</dd>
          </div>
          <div>
            <dt>Added</dt>
            <dd>{formatDate(item.date_added)}</dd>
          </div>
          <div>
            <dt>Availability</dt>
            <dd>
              <Availability item={item} />
            </dd>
          </div>
        </dl>
      )}
      <Editor key={id ?? "new"} item={item} isNew={isNew} onSaved={existing.reload} />
      {!isNew && <ItemManagers mediaId={item.media_id} initial={item.managers ?? []} />}
    </>
  );
}

function Editor({ item, isNew, onSaved }) {
  const navigate = useNavigate();
  const [form, setForm] = useState(() => {
    const start = { ...BLANK };
    for (const key of Object.keys(BLANK)) if (item?.[key] != null) start[key] = String(item[key]);
    if (start.publication_date.length > 10) start.publication_date = start.publication_date.slice(0, 10);
    return start;
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target ? e.target.value : e }));

  const run = async (action) => {
    setBusy(true);
    setError(null);
    setNotice("");
    try {
      await action();
    } catch (err) {
      setErrors(err.fields ?? {});
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  const save = (overrides = {}) => {
    const data = cleanItem({ ...form, ...overrides });
    const found = validateItem(data, { isNew });
    setErrors(found);
    if (hasErrors(found)) return;
    run(async () => {
      if (isNew) {
        const { item: created } = await api.post("/admin/items", data);
        navigate(`/admin/items/${created.media_id}`, { replace: true });
      } else {
        await api.patch(`/admin/items/${item.media_id}`, data);
        setForm((f) => ({ ...f, ...overrides }));
        setNotice("Saved.");
        onSaved();
      }
    });
  };

  const withdraw = () => {
    if (window.confirm("Withdraw this item? It stays in the records but leaves the catalog.")) {
      save({ status: "withdrawn" });
    }
  };

  const remove = () => {
    if (!window.confirm("Delete this item permanently? Items with any loan or reservation history can't be deleted."))
      return;
    run(async () => {
      try {
        await api.del(`/admin/items/${item.media_id}`);
      } catch (err) {
        if (err.status === 409) err.message = "This item has loan or reservation history, so it can't be deleted. Withdraw it instead.";
        throw err;
      }
      navigate("/admin/items", { replace: true });
    });
  };

  return (
    <form
      className="form"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      {isNew && (
        <Field label="Type" error={errors.media_type}>
          <Choice value={form.media_type} onChange={set("media_type")} options={MEDIA_TYPES} />
        </Field>
      )}
      <Field label="Title" error={errors.title}>
        <input value={form.title} onChange={set("title")} />
      </Field>
      <div className="row">
        <Field label="Author / editor" error={errors.author} hint="Optional. One primary credit.">
          <input value={form.author} onChange={set("author")} />
        </Field>
        <Field label="Publisher" error={errors.publisher} hint="Optional">
          <input value={form.publisher} onChange={set("publisher")} />
        </Field>
      </div>
      <div className="row">
        <Field
          label={form.media_type === "magazine" ? "Issue date" : "Publication date"}
          error={errors.publication_date}
          hint="Optional"
        >
          <input type="date" value={form.publication_date} onChange={set("publication_date")} />
        </Field>
        <Field label="Condition" error={errors.status} hint="Loan status is tracked separately">
          <Choice value={form.status} onChange={set("status")} options={ITEM_STATUSES} />
        </Field>
      </div>

      {form.media_type === "book" &&
        (isNew ? (
          <Field label="ISBN-13" error={errors.isbn} hint="13 digits starting with 978 or 979; hyphens are ignored">
            <input value={form.isbn} onChange={set("isbn")} inputMode="numeric" />
          </Field>
        ) : (
          <p>
            ISBN <code>{form.isbn}</code> <span className="muted">(can't be changed)</span>
          </p>
        ))}

      {form.media_type === "magazine" && (
        <div className="row">
          <Field label="Volume" error={errors.volume}>
            <input type="number" min="1" value={form.volume} onChange={set("volume")} />
          </Field>
          <Field label="Issue number" error={errors.issue_number}>
            <input type="number" min="1" value={form.issue_number} onChange={set("issue_number")} />
          </Field>
          <Field label="Frequency" error={errors.frequency}>
            <Choice value={form.frequency} onChange={set("frequency")} options={FREQUENCIES} />
          </Field>
        </div>
      )}

      <ErrorMessage error={error} />
      <Notice>{notice}</Notice>
      <div className="actions">
        <button type="submit" disabled={busy}>
          {isNew ? "Add item" : "Save changes"}
        </button>
        {!isNew && form.status !== "withdrawn" && (
          <button type="button" className="secondary" onClick={withdraw} disabled={busy}>
            Withdraw
          </button>
        )}
        {!isNew && (
          <button type="button" className="danger" onClick={remove} disabled={busy}>
            Delete
          </button>
        )}
      </div>
    </form>
  );
}
