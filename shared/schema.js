// Allowed values and limits from the Part 4 data dictionary (section 6).
// Imported by both the frontend and the backend so they always agree.

export const MEDIA_TYPES = ["book", "magazine", "movie"];

// MEDIA_ITEM.status is physical/administrative condition, NOT loan status.
// Whether an item is on loan comes from CHECKOUT rows with return_date IS NULL.
export const ITEM_STATUSES = ["circulating", "repair", "lost", "withdrawn"];

// Statuses patrons can see in the catalog (lost/withdrawn items are hidden).
export const PATRON_VISIBLE_STATUSES = ["circulating", "repair"];

export const ACCOUNT_STATUSES = ["active", "suspended", "closed"];

export const RESERVATION_STATUSES = ["pending", "fulfilled", "cancelled", "expired"];

export const FREQUENCIES = [
  "daily",
  "weekly",
  "biweekly",
  "monthly",
  "bimonthly",
  "quarterly",
  "semiannual",
  "annual",
  "irregular",
];

export const LIBRARIAN_ROLES = ["librarian", "administrator"];

export const LIMITS = {
  name: 80, // first_name, last_name
  email: 254,
  phone: 25,
  title: 255,
  author: 160,
  publisher: 160,
};

export const MAX_INT = 2147483647;

// App choices (not in the data dictionary).
export const MIN_PASSWORD_LENGTH = 8;
export const LOAN_PERIOD_DAYS = 14;
