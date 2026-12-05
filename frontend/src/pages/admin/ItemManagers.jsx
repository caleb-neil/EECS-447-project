import { useState } from "react";
import { api } from "../../api";
import { ErrorMessage, Notice } from "../../components/ui";
import { fullName } from "../../format";
import { useApi } from "../../useApi";

// Which librarians manage this item (the MANAGES relationship, many-to-many).
export default function ItemManagers({ mediaId, initial }) {
  const librarians = useApi(() => api.get("/admin/librarians"), []);
  const [selected, setSelected] = useState(() => new Set(initial.map((m) => m.admin_id)));
  const [error, setError] = useState(null);
  const [saved, setSaved] = useState(false);

  const toggle = (adminId) => {
    setSaved(false);
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(adminId)) next.delete(adminId);
      else next.add(adminId);
      return next;
    });
  };

  const save = async () => {
    setError(null);
    try {
      await api.put(`/admin/items/${mediaId}/managers`, { admin_ids: [...selected] });
      setSaved(true);
    } catch (err) {
      setError(err);
    }
  };

  return (
    <section className="panel">
      <h2>Managed by</h2>
      <ErrorMessage error={librarians.error} />
      {librarians.data && (
        <>
          <div className="checks">
            {librarians.data.librarians.map((l) => (
              <label key={l.admin_id} className="check">
                <input type="checkbox" checked={selected.has(l.admin_id)} onChange={() => toggle(l.admin_id)} />
                {fullName(l)}
              </label>
            ))}
          </div>
          <ErrorMessage error={error} />
          <Notice>{saved && "Saved."}</Notice>
          <button type="button" className="secondary" onClick={save}>
            Save managers
          </button>
        </>
      )}
    </section>
  );
}
