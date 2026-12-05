import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../../api";
import ItemFacts from "../../components/ItemFacts";
import { ErrorMessage, Notice } from "../../components/ui";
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
      setNotice("Reserved. You'll see it under My account.");
      holds.reload();
    } catch (err) {
      setReserveError(err);
    } finally {
      setBusy(false);
    }
  };

  let action;
  if (it.status === "repair") action = <p className="muted">This item is being repaired.</p>;
  else if (!it.on_loan) action = <p>Available now: ask at the desk to check it out.</p>;
  else if (pendingHold) action = <p>You have a pending reservation for this item.</p>;
  else
    action = (
      <button type="button" onClick={reserve} disabled={busy || holds.loading}>
        {busy ? "Reserving…" : "Reserve this item"}
      </button>
    );

  return (
    <>
      <p>
        <Link to="/catalog">← Back to catalog</Link>
      </p>
      <h1>{it.title}</h1>
      <ItemFacts item={it} />
      <section className="panel">
        {action}
        <Notice>{notice}</Notice>
        <ErrorMessage error={reserveError ?? holds.error} />
      </section>
    </>
  );
}
