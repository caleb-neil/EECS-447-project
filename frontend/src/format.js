// Display helpers for values that come back from the API.

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

// DATE strings ("2026-11-28") are read as local dates so they never shift a day.
function toDate(value) {
  const d = DATE_ONLY.test(value) ? new Date(`${value}T12:00:00`) : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

// "Nov 28, 2026"
export function formatDate(value) {
  if (!value) return "—";
  const d = toDate(value);
  return d ? d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : String(value);
}

// "Nov 28", or "Nov 28, 2025" when it isn't this year. For due dates.
export function shortDate(value) {
  if (!value) return "—";
  const d = toDate(value);
  if (!d) return String(value);
  const sameYear = d.getFullYear() === new Date().getFullYear();
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric", ...(sameYear ? {} : { year: "numeric" }) });
}

// TIMESTAMP columns (checkout_date, reservation_date, ...): "Nov 28, 2026, 5:02 PM"
export function formatDateTime(value) {
  if (!value) return "—";
  const d = toDate(value);
  return d
    ? d.toLocaleString(undefined, { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" })
    : String(value);
}

export const year = (value) => (value ? String(value).slice(0, 4) : "—");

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
