import { capitalize, formatDate, formatDateTime, isOverdue, shortDate } from "../format";
import { DataTable } from "./ui";

// Loans table. itemLink(row) returns a link for the title, or null.
export function CheckoutTable({ rows, itemLink, empty, showReturned = false }) {
  const columns = [
    { key: "title", label: "Title", className: "title", render: (c) => (itemLink ? itemLink(c) : c.title) },
    { key: "checkout_date", label: "Checked out", render: (c) => formatDate(c.checkout_date) },
  ];
  if (showReturned) {
    columns.push({ key: "return_date", label: "Returned", render: (c) => formatDate(c.return_date) });
  } else {
    columns.push({
      key: "due_date",
      label: "Due",
      render: (c) =>
        isOverdue(c) ? (
          <span className="status status-overdue">Overdue since {shortDate(c.due_date)}</span>
        ) : (
          shortDate(c.due_date)
        ),
    });
  }
  return <DataTable columns={columns} rows={rows} rowKey="checkout_id" empty={empty} />;
}

// Reservations table. action(row) can return a button for each row.
export function ReservationTable({ rows, itemLink, action, empty }) {
  const columns = [
    { key: "title", label: "Title", className: "title", render: (r) => (itemLink ? itemLink(r) : r.title) },
    { key: "reservation_date", label: "Placed", render: (r) => formatDateTime(r.reservation_date) },
    { key: "status", label: "Status", render: (r) => capitalize(r.status) },
  ];
  if (action) columns.push({ key: "action", label: "", render: action });
  return <DataTable columns={columns} rows={rows} rowKey="reservation_id" empty={empty} />;
}
