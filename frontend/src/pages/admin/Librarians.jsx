import { useState } from "react";
import { api } from "../../api";
import { isAdministrator, useAuth } from "../../auth/context";
import PersonForm from "../../components/PersonForm";
import { DataTable, ErrorMessage } from "../../components/ui";
import { capitalize, formatDate, fullName } from "../../format";
import { useApi } from "../../useApi";

// Every librarian can see the staff list; only administrators can add or edit.
export default function Librarians() {
  const { user } = useAuth();
  const canEdit = isAdministrator(user);
  const { data, error, loading, reload } = useApi(() => api.get("/admin/librarians"), []);
  const [editing, setEditing] = useState(null); // "new" | admin_id | null

  const save = async (person) => {
    if (editing === "new") await api.post("/admin/librarians", person);
    else await api.patch(`/admin/librarians/${editing}`, person);
    setEditing(null);
    reload();
  };

  const columns = [
    { key: "admin_id", label: "ID" },
    { key: "name", label: "Name", render: fullName },
    { key: "email", label: "Email" },
    { key: "role", label: "Role", render: (l) => capitalize(l.role) },
    { key: "hire_date", label: "Hired", render: (l) => formatDate(l.hire_date) },
  ];
  if (canEdit) {
    columns.push({
      key: "edit",
      label: "",
      render: (l) => (
        <button type="button" className="secondary small" onClick={() => setEditing(l.admin_id)}>
          Edit
        </button>
      ),
    });
  }

  const current = data?.librarians.find((l) => l.admin_id === editing);

  return (
    <>
      <div className="title-row">
        <h1>Librarians</h1>
        {canEdit && editing === null && (
          <button type="button" onClick={() => setEditing("new")}>
            Add librarian
          </button>
        )}
      </div>

      {editing !== null && (
        <section className="panel">
          <h2>{editing === "new" ? "New librarian" : `Edit ${fullName(current)}`}</h2>
          <PersonForm
            key={editing}
            kind="librarian"
            isNew={editing === "new"}
            initial={current}
            onSave={save}
            onCancel={() => setEditing(null)}
            submitLabel={editing === "new" ? "Create" : "Save"}
          />
        </section>
      )}

      <ErrorMessage error={error} />
      {loading ? (
        <p className="muted">Loading…</p>
      ) : (
        data && <DataTable columns={columns} rows={data.librarians} rowKey="admin_id" empty="No librarians yet." />
      )}
    </>
  );
}
