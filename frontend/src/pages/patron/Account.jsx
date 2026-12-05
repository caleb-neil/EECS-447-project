import { useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../api";
import { CheckoutTable, ReservationTable } from "../../components/CirculationTables";
import { ErrorMessage } from "../../components/ui";
import { useApi } from "../../useApi";

// The patron's own loans, history and reservations.
export default function Account() {
  const loans = useApi(() => api.get("/account/checkouts"), []);
  const holds = useApi(() => api.get("/account/reservations"), []);
  const [cancelError, setCancelError] = useState(null);

  const checkouts = loans.data?.checkouts ?? [];
  const current = checkouts.filter((c) => !c.return_date);
  const history = checkouts.filter((c) => c.return_date);
  const itemLink = (row) => <Link to={`/catalog/${row.media_id}`}>{row.title}</Link>;

  const cancel = async (reservation) => {
    if (!window.confirm(`Cancel your reservation for "${reservation.title}"?`)) return;
    setCancelError(null);
    try {
      await api.post(`/account/reservations/${reservation.reservation_id}/cancel`);
      holds.reload();
    } catch (err) {
      setCancelError(err);
    }
  };

  return (
    <>
      <div className="title-row">
        <h1>My account</h1>
        <Link to="/account/profile">Edit contact info</Link>
      </div>

      <section>
        <h2>Checked out</h2>
        <ErrorMessage error={loans.error} />
        {!loans.loading && !loans.error && (
          <CheckoutTable rows={current} itemLink={itemLink} empty="You have nothing checked out." />
        )}
      </section>

      <section>
        <h2>Reservations</h2>
        <ErrorMessage error={holds.error ?? cancelError} />
        {!holds.loading && !holds.error && (
          <ReservationTable
            rows={holds.data.reservations}
            itemLink={itemLink}
            empty="You have no reservations."
            action={(r) =>
              r.status === "pending" && (
                <button type="button" className="secondary small" onClick={() => cancel(r)}>
                  Cancel
                </button>
              )
            }
          />
        )}
      </section>

      <section>
        <h2>History</h2>
        {!loans.loading && !loans.error && (
          <CheckoutTable rows={history} itemLink={itemLink} showReturned empty="No past loans yet." />
        )}
      </section>
    </>
  );
}
