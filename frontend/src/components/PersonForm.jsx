import { useState } from "react";
import { ACCOUNT_STATUSES, LIBRARIAN_ROLES, MIN_PASSWORD_LENGTH } from "../../../shared/schema.js";
import { cleanPerson, hasErrors, todayIso, validatePerson } from "../../../shared/validate.js";
import { ErrorMessage, Field, Choice } from "./ui";

const BLANK = {
  first_name: "",
  last_name: "",
  email: "",
  phone: "",
  account_status: "active",
  role: "librarian",
  hire_date: "",
  password: "",
};

// Create/edit form for a PATRON or LIBRARIAN account.
// kind: "patron" | "librarian". onSave(person) should return a promise.
export default function PersonForm({ kind, initial, isNew, onSave, onCancel, submitLabel = "Save" }) {
  const [form, setForm] = useState(() => {
    const start = { ...BLANK, hire_date: todayIso() };
    for (const key of Object.keys(BLANK)) if (initial?.[key] != null) start[key] = initial[key];
    if (start.hire_date?.length > 10) start.hire_date = start.hire_date.slice(0, 10);
    return { ...start, password: "" };
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target ? e.target.value : e }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const body = { ...form };
    if (kind === "patron" && isNew) delete body.account_status; // new patrons start active
    const person = cleanPerson(body, kind);
    const found = validatePerson(person, { kind, isNew });
    setErrors(found);
    setError(null);
    if (hasErrors(found)) return;

    setSaving(true);
    try {
      await onSave(person);
      setForm((f) => ({ ...f, password: "" }));
    } catch (err) {
      setErrors(err.fields ?? {});
      setError(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <div className="row">
        <Field label="First name" error={errors.first_name}>
          <input value={form.first_name} onChange={set("first_name")} />
        </Field>
        <Field label="Last name" error={errors.last_name}>
          <input value={form.last_name} onChange={set("last_name")} />
        </Field>
      </div>
      <Field label="Email" error={errors.email}>
        <input type="email" value={form.email} onChange={set("email")} />
      </Field>

      {kind === "patron" ? (
        <div className="row">
          <Field label="Phone" error={errors.phone} hint="Optional">
            <input type="tel" value={form.phone} onChange={set("phone")} />
          </Field>
          {!isNew && (
            <Field label="Account status" error={errors.account_status}>
              <Choice value={form.account_status} onChange={set("account_status")} options={ACCOUNT_STATUSES} />
            </Field>
          )}
        </div>
      ) : (
        <div className="row">
          <Field label="Role" error={errors.role}>
            <Choice value={form.role} onChange={set("role")} options={LIBRARIAN_ROLES} />
          </Field>
          <Field label="Hire date" error={errors.hire_date}>
            <input type="date" value={form.hire_date} max={todayIso()} onChange={set("hire_date")} />
          </Field>
        </div>
      )}

      <Field
        label={isNew ? "Password" : "New password"}
        error={errors.password}
        hint={isNew ? `At least ${MIN_PASSWORD_LENGTH} characters` : "Leave blank to keep the current password"}
      >
        <input type="password" autoComplete="new-password" value={form.password} onChange={set("password")} />
      </Field>

      <ErrorMessage error={error} />
      <div className="actions">
        <button type="submit" disabled={saving}>
          {saving ? "Saving…" : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
