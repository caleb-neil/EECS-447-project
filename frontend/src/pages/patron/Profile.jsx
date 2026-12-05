import { useState } from "react";
import { Link } from "react-router-dom";
import { cleanProfile, hasErrors, validateProfile } from "../../../../shared/validate.js";
import { api } from "../../api";
import { useAuth } from "../../auth/context";
import { ErrorMessage, Field, Notice } from "../../components/ui";
import { capitalize, formatDate } from "../../format";
import { useApi } from "../../useApi";

// Patrons may change their name and phone only (requirements 3.1).
export default function Profile() {
  const { data, error, loading } = useApi(() => api.get("/account/profile"), []);

  return (
    <>
      <Link className="back" to="/account">
        Back to my account
      </Link>
      <h1>Contact info</h1>
      <ErrorMessage error={error} />
      {loading ? <p className="muted">Loading…</p> : data && <ProfileForm patron={data.patron} />}
    </>
  );
}

function ProfileForm({ patron }) {
  const { updateUser } = useAuth();
  const [form, setForm] = useState({
    first_name: patron.first_name ?? "",
    last_name: patron.last_name ?? "",
    phone: patron.phone ?? "",
  });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const profile = cleanProfile(form);
    const found = validateProfile(profile);
    setErrors(found);
    setError(null);
    setSaved(false);
    if (hasErrors(found)) return;
    try {
      const { patron: updated } = await api.patch("/account/profile", profile);
      updateUser({ first_name: updated.first_name, last_name: updated.last_name });
      setSaved(true);
    } catch (err) {
      setErrors(err.fields);
      setError(err);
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
      <Field label="Phone" error={errors.phone} hint="Optional">
        <input type="tel" value={form.phone} onChange={set("phone")} />
      </Field>
      <dl className="facts">
        <div>
          <dt>Email</dt>
          <dd>{patron.email}</dd>
        </div>
        <div>
          <dt>Account</dt>
          <dd>{capitalize(patron.account_status)}</dd>
        </div>
        <div>
          <dt>Member since</dt>
          <dd>{formatDate(patron.membership_date)}</dd>
        </div>
      </dl>
      <p className="muted">To change your email, ask library staff.</p>
      <ErrorMessage error={error} />
      <Notice>{saved && "Saved."}</Notice>
      <div className="actions">
        <button type="submit">Save</button>
      </div>
    </form>
  );
}
