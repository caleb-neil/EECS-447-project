// Required report queries from requirements section 3.1.
// TODO(team): write the SQL for each function.
// (#2 insert and #3 delete are createItem/deleteItem in catalog.js;
//  #4 is listPatronCheckouts(patronId, { active: true }) in circulation.js.)
//
// Each function returns an array of plain row objects. The column names
// listed are what the Reports page displays.

// import { pool } from "../db.js";
import { notImplemented } from "../errors.js";

/**
 * #1 All currently available copies of a given title (case-insensitive partial
 * match): status 'circulating' and no active checkout.
 * Columns: media_id, title, author, media_type, isbn
 */
export async function availableCopiesOfTitle(title) {
  throw notImplemented("availableCopiesOfTitle");
}

/**
 * #5 Overdue items and who holds them: return_date IS NULL AND due_date < now().
 * Columns: checkout_id, media_id, title, patron_id, patron_name, email,
 *          checkout_date, due_date, days_overdue
 * Order by due_date.
 */
export async function overdueItems() {
  throw notImplemented("overdueItems");
}

/**
 * #6 Checkout counts per item with checkout_date in [from, to] (inclusive days,
 * YYYY-MM-DD strings). Items with zero checkouts may be omitted.
 * Columns: media_id, title, media_type, checkout_count
 * Order by checkout_count DESC, title.
 */
export async function circulationReport(from, to) {
  throw notImplemented("circulationReport");
}

/**
 * #7 Items with an active ('pending') reservation, sorted by reservation_date.
 * Columns: reservation_id, media_id, title, patron_id, patron_name, reservation_date
 */
export async function activeReservations() {
  throw notImplemented("activeReservations");
}

/**
 * #8 Magazines for a given publication (title, case-insensitive partial match)
 * ordered by publication_date (the issue date).
 * Columns: media_id, title, publisher, publication_date, volume, issue_number, frequency
 */
export async function magazinesByPublication(title) {
  throw notImplemented("magazinesByPublication");
}

/**
 * #9 Total number of items by media type (GROUP BY media_type).
 * Columns: media_type, item_count
 */
export async function itemCountsByType() {
  throw notImplemented("itemCountsByType");
}

/**
 * #10 Patrons with no activity in the past N months: no checkout_date and no
 * reservation_date within now() - N months.
 * Columns: patron_id, patron_name, email, account_status, last_activity (null if never)
 */
export async function inactivePatrons(months) {
  throw notImplemented("inactivePatrons");
}
