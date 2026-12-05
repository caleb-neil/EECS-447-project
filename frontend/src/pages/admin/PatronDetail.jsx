import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../../api";
import { CheckoutTable, ReservationTable } from "../../components/CirculationTables";
import PersonForm from "../../components/PersonForm";
import { ErrorMessage, Notice } from "../../components/ui";
import { formatDate, fullName } from "../../format";
import { useApi } from "../../useApi";

// Edit one patron and see their full history (admins can view any member's history).
export default function PatronDetail() {
  const { id } = useParams();
  const patron = useApi(() => api.get(`/admin/patrons/${id}`), [id]);
  const loans = useApi(() => api.get(`/admin/patrons/${id}/checkouts`), [id]);
  const holds = useApi(() => api.get(`/admin/patrons/${id}/reservations`), [id]);
  const [saved, setSaved] = useState(false);

  if (patron.loading && !patron.data) return <p className="muted">Loading…</p>;
  if (patron.error) return <ErrorMessage error={patron.error} />;
  const p = patron.data.patron;

  const save = async (person) => {
    setSaved(false);
    await api.patch(`/admin/patrons/${id}`, person);
    setSaved(true);
    patron.reload();
  };

  const itemLink = (row) => <Link to={`/admin/items/${row.media_id}`}>{row.title}</Link>;
  const checkouts = loans.data?.checkouts ?? [];

  return (
    <>
      <Link className="back" to="/admin/patrons">
        Back to patrons
      </Link>
      <h1>{fullName(p)}</h1>
      <p className="lede">
        Patron no. {p.patron_id}, a member since {formatDate(p.membership_date)}.
      </p>

      <section className="panel">
        <h2>Account</h2>
        <PersonForm key={p.patron_id} kind="patron" initial={p} onSave={save} />
        <Notice>{saved && "Saved."}</Notice>
      </section>

      <section>
        <h2>Checked out now</h2>
        <ErrorMessage error={loans.error} />
        {loans.data && (
          <CheckoutTable rows={checkouts.filter((c) => !c.return_date)} itemLink={itemLink} empty="Nothing checked out." />
        )}
      </section>

      <section>
        <h2>Reservations</h2>
        <ErrorMessage error={holds.error} />
        {holds.data && (
          <ReservationTable rows={holds.data.reservations} itemLink={itemLink} empty="No reservations." />
        )}
      </section>

      <section>
        <h2>Loan history</h2>
        {loans.data && (
          <CheckoutTable
            rows={checkouts.filter((c) => c.return_date)}
            itemLink={itemLink}
            showReturned
            empty="No past loans."
          />
        )}
      </section>
    </>
  );
}
