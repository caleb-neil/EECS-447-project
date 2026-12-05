// Display helpers for values that come back from the API.

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

// DATE columns (e.g. publication_date) — shown as-is to avoid time-zone shifts.
export function formatDate(value) {
  if (!value) return "—";
  if (DATE_ONLY.test(value)) return value;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleDateString();
}

// TIMESTAMP columns (checkout_date, due_date, return_date, reservation_date).
export function formatDateTime(value) {
  if (!value) return "—";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleString();
}

export const capitalize = (s) => (s ? s[0].toUpperCase() + s.slice(1) : "");

export const fullName = (p) => (p ? `${p.first_name} ${p.last_name}` : "");

export function isOverdue(checkout) {
  return !checkout.return_date && new Date(checkout.due_date) < new Date();
}

// YYYY-MM-DD for `days` days from today (local time), for date inputs.
export function dateInDays(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
