import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../../api";
import CatalogCard from "../../components/CatalogCard";
import { Availability, ErrorMessage, Notice } from "../../components/ui";
import { useApi } from "../../useApi";

export default function ItemDetail() {
  const { id } = useParams();
  const item = useApi(() => api.get(`/catalog/items/${id}`), [id]);
  const holds = useApi(() => api.get("/account/reservations"), []);
  const [reserveError, setReserveError] = useState(null);
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);

  if (item.loading) return <p className="muted">Loading…</p>;
  if (item.error) return <ErrorMessage error={item.error} />;
  const it = item.data.item;

  const pendingHold = holds.data?.reservations.find(
    (r) => r.media_id === it.media_id && r.status === "pending",
  );

  const reserve = async () => {
    setBusy(true);
    setReserveError(null);
    try {
      await api.post("/account/reservations", { media_id: it.media_id });
      setNotice("Reserved. We'll hold it for you when it comes back.");
      holds.reload();
    } catch (err) {
      setReserveError(err);
    } finally {
      setBusy(false);
    }
  };

  let action;
  if (it.status === "repair") action = <p>This item is being repaired and can't be borrowed yet.</p>;
  else if (!it.on_loan) action = <p>Bring it to the front desk to check it out.</p>;
  else if (pendingHold) action = <p>You're on the hold list for this item.</p>;
  else
    action = (
      <>
        <p>Reserve it and it will be held for you when it's returned.</p>
        <div className="actions">
          <button type="button" onClick={reserve} disabled={busy || holds.loading}>
            {busy ? "Reserving…" : "Reserve"}
          </button>
        </div>
      </>
    );

  return (
    <>
      <Link className="back" to="/catalog">
        Back to the catalog
      </Link>
      <h1>{it.title}</h1>
      <div className="item-layout">
        <CatalogCard item={it} />
        <aside className="item-side">
          <h2>Availability</h2>
          <Availability item={it} />
          {action}
          <Notice>{notice}</Notice>
          <ErrorMessage error={reserveError ?? holds.error} />
        </aside>
      </div>
    </>
  );
}
