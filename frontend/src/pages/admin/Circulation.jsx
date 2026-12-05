import { useState } from "react";
import { Link } from "react-router-dom";
import { LOAN_PERIOD_DAYS } from "../../../../shared/schema.js";
import { api } from "../../api";
import { ErrorMessage, Field } from "../../components/ui";
import { dateInDays, formatDateTime } from "../../format";

// Desk checkout and check-in. Eligibility rules (active patron, circulating
// item, not already on loan) are enforced by the backend in one transaction.
export default function Circulation() {
  return (
    <>
      <h1>Circulation</h1>
      <div className="columns">
        <CheckoutForm />
        <CheckinForm />
      </div>
    </>
  );
}

function CheckoutForm() {
  const [form, setForm] = useState({ patron_id: "", media_id: "", due_date: dateInDays(LOAN_PERIOD_DAYS) });
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      setResult(await api.post("/admin/circulation/checkouts", form));
      setForm((f) => ({ ...f, media_id: "" }));
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="panel form" onSubmit={handleSubmit}>
      <h2>Check out</h2>
      <Field label="Patron ID">
        <input type="number" min="1" value={form.patron_id} onChange={set("patron_id")} required />
      </Field>
      <Field label="Item ID (media_id)">
        <input type="number" min="1" value={form.media_id} onChange={set("media_id")} required />
      </Field>
      <Field label="Due date" hint={`Default is ${LOAN_PERIOD_DAYS} days`}>
        <input type="date" min={dateInDays(1)} value={form.due_date} onChange={set("due_date")} required />
      </Field>
      <ErrorMessage error={error} />
      {result && (
        <p className="alert alert-ok">
          Checked out “{result.checkout.title}” to {result.checkout.patron_name}, due{" "}
          {formatDateTime(result.checkout.due_date)}.
          {result.fulfilled_reservation_id && " Their reservation was marked fulfilled."}
        </p>
      )}
      <button type="submit" disabled={busy}>
        Check out
      </button>
    </form>
  );
}

function CheckinForm() {
  const [mediaId, setMediaId] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      setResult(await api.post("/admin/circulation/checkins", { media_id: mediaId }));
      setMediaId("");
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  const next = result?.next_reservation;
  return (
    <form className="panel form" onSubmit={handleSubmit}>
      <h2>Check in</h2>
      <Field label="Item ID (media_id)">
        <input type="number" min="1" value={mediaId} onChange={(e) => setMediaId(e.target.value)} required />
      </Field>
      <ErrorMessage error={error} />
      {result && (
        <div className="alert alert-ok">
          <p>Returned “{result.checkout.title}” from {result.checkout.patron_name}.</p>
          {next && (
            <p>
              <strong>On hold:</strong> reserved by{" "}
              <Link to={`/admin/patrons/${next.patron_id}`}>{next.patron_name}</Link> on{" "}
              {formatDateTime(next.reservation_date)}. Let them know it's available.
            </p>
          )}
        </div>
      )}
      <button type="submit" disabled={busy}>
        Check in
      </button>
    </form>
  );
}
