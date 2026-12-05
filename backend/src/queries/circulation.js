// CHECKOUT and RESERVATION queries. TODO(team): write the SQL for each function.
//
// Shapes the frontend expects:
//   checkout:    { checkout_id, media_id, title, media_type, patron_id,
//                  patron_name, checkout_date, due_date, return_date }
//   reservation: { reservation_id, media_id, title, media_type, patron_id,
//                  patron_name, reservation_date, status }
// patron_name = first_name || ' ' || last_name.
//
// Rules from schema section 7.2 (also add the partial unique indexes there):
// - One active loan per item:   UNIQUE (media_id) WHERE return_date IS NULL
// - One pending reservation per patron+item:
//                                UNIQUE (patron_id, media_id) WHERE status = 'pending'
// - Lock patron/item rows (SELECT ... FOR UPDATE) in a consistent order
//   (patron first, then item) inside the transaction.

// import { pool, withTransaction } from "../db.js";
import { notImplemented } from "../errors.js";

/**
 * A patron's checkouts, newest first. active: true → only return_date IS NULL
 * (required query #4); false → all, including history.
 */
export async function listPatronCheckouts(patronId, { active }) {
  throw notImplemented("listPatronCheckouts");
}

/** A patron's reservations, newest first, all statuses. */
export async function listPatronReservations(patronId) {
  throw notImplemented("listPatronReservations");
}

/**
 * Patron places a hold. One transaction:
 *   - patron must be 'active' and item 'circulating', else throw conflict(...)
 *   - INSERT reservation (status 'pending', reservation_date = now())
 * A second pending hold on the same item hits the partial unique index → 409.
 * Returns the new reservation.
 */
export async function createReservation(patronId, mediaId) {
  throw notImplemented("createReservation");
}

/**
 * Patron cancels their own hold: set status 'cancelled' only if the row
 * belongs to patronId and is 'pending'.
 * Returns the updated reservation, or null if no such pending reservation.
 */
export async function cancelReservation(patronId, reservationId) {
  throw notImplemented("cancelReservation");
}

/**
 * Librarian checks an item out. One transaction:
 *   1. lock patron, then item
 *   2. patron must be 'active'; item must be 'circulating' and have no active
 *      loan; otherwise throw conflict("...reason...")
 *   3. INSERT checkout (checkout_date = now(), due_date, return_date NULL)
 *   4. if this patron has a 'pending' reservation for the item, set it 'fulfilled'
 * dueDate is a JS Date (UTC) already checked to be in the future.
 * Returns { checkout, fulfilled_reservation_id } (id or null).
 */
export async function checkoutItem({ patronId, mediaId, dueDate }) {
  throw notImplemented("checkoutItem");
}

/**
 * Librarian checks an item in: set return_date = now() on the item's active
 * checkout. If there is none, throw conflict("This item is not on loan.").
 * Returns { checkout, next_reservation } where next_reservation is the oldest
 * 'pending' reservation for this item (reservation shape) or null, so the
 * librarian can notify that patron.
 */
export async function checkinItem(mediaId) {
  throw notImplemented("checkinItem");
}
