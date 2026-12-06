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

import { pool, withTransaction } from "../db.js";
import { conflict } from "../errors.js";

const CHECKOUT_FIELDS = `c.checkout_id, c.media_id, m.title, m.media_type,
  c.patron_id, p.first_name || ' ' || p.last_name AS patron_name,
  c.checkout_date AT TIME ZONE 'UTC' AS checkout_date,
  c.due_date AT TIME ZONE 'UTC' AS due_date,
  c.return_date AT TIME ZONE 'UTC' AS return_date`;

const RESERVATION_FIELDS = `r.reservation_id, r.media_id, m.title, m.media_type,
  r.patron_id, p.first_name || ' ' || p.last_name AS patron_name,
  r.reservation_date AT TIME ZONE 'UTC' AS reservation_date, r.status`;

const CHECKOUT_JOINS = `JOIN media_item m ON m.media_id = c.media_id
  JOIN patron p ON p.patron_id = c.patron_id`;
const RESERVATION_JOINS = `JOIN media_item m ON m.media_id = r.media_id
  JOIN patron p ON p.patron_id = r.patron_id`;

/**
 * A patron's checkouts, newest first. active: true → only return_date IS NULL
 * (required query #4); false → all, including history.
 */
export async function listPatronCheckouts(patronId, { active }) {
  const { rows } = await pool.query(
    `SELECT ${CHECKOUT_FIELDS}
       FROM checkout c ${CHECKOUT_JOINS}
      WHERE c.patron_id = $1 AND (NOT $2::boolean OR c.return_date IS NULL)
      ORDER BY c.checkout_date DESC, c.checkout_id DESC`,
    [patronId, active],
  );
  return rows;
}

/** A patron's reservations, newest first, all statuses. */
export async function listPatronReservations(patronId) {
  const { rows } = await pool.query(
    `SELECT ${RESERVATION_FIELDS}
       FROM reservation r ${RESERVATION_JOINS}
      WHERE r.patron_id = $1
      ORDER BY r.reservation_date DESC, r.reservation_id DESC`,
    [patronId],
  );
  return rows;
}

/**
 * Patron places a hold. One transaction:
 *   - patron must be 'active' and item 'circulating', else throw conflict(...)
 *   - INSERT reservation (status 'pending', reservation_date = now())
 * A second pending hold on the same item hits the partial unique index → 409.
 * Returns the new reservation.
 */
export async function createReservation(patronId, mediaId) {
  return withTransaction(async (client) => {
    await lockEligible(client, patronId, mediaId);
    const { rows: existing } = await client.query(
      `SELECT reservation_id FROM reservation
        WHERE patron_id = $1 AND media_id = $2 AND status = 'pending'`,
      [patronId, mediaId],
    );
    if (existing.length) throw conflict("You already have a pending reservation for this item.");

    const { rows } = await client.query(
      `WITH created AS (
         INSERT INTO reservation (patron_id, media_id, reservation_date, status)
         VALUES ($1, $2, clock_timestamp() AT TIME ZONE 'UTC', 'pending')
         RETURNING *
       )
       SELECT ${RESERVATION_FIELDS} FROM created r ${RESERVATION_JOINS}`,
      [patronId, mediaId],
    );
    return rows[0];
  });
}

/**
 * Patron cancels their own hold: set status 'cancelled' only if the row
 * belongs to patronId and is 'pending'.
 * Returns the updated reservation, or null if no such pending reservation.
 */
export async function cancelReservation(patronId, reservationId) {
  const { rows } = await pool.query(
    `WITH cancelled AS (
       UPDATE reservation SET status = 'cancelled'
        WHERE patron_id = $1 AND reservation_id = $2 AND status = 'pending'
        RETURNING *
     )
     SELECT ${RESERVATION_FIELDS} FROM cancelled r ${RESERVATION_JOINS}`,
    [patronId, reservationId],
  );
  return rows[0] ?? null;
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
  return withTransaction(async (client) => {
    await lockEligible(client, patronId, mediaId);
    const { rows: existing } = await client.query(
      `SELECT checkout_id FROM checkout WHERE media_id = $1 AND return_date IS NULL`,
      [mediaId],
    );
    if (existing.length) throw conflict("This item is already on loan.");

    const { rows } = await client.query(
      `WITH created AS (
         INSERT INTO checkout (patron_id, media_id, checkout_date, due_date, return_date)
         VALUES ($1, $2, clock_timestamp() AT TIME ZONE 'UTC', $3::timestamptz AT TIME ZONE 'UTC', NULL)
         RETURNING *
       )
       SELECT ${CHECKOUT_FIELDS} FROM created c ${CHECKOUT_JOINS}`,
      [patronId, mediaId, dueDate],
    );
    const checkout = rows[0];

    const { rows: fulfilled } = await client.query(
      `UPDATE reservation SET status = 'fulfilled'
        WHERE patron_id = $1 AND media_id = $2 AND status = 'pending'
        RETURNING reservation_id`,
      [patronId, mediaId],
    );
    return { checkout, fulfilled_reservation_id: fulfilled[0]?.reservation_id ?? null };
  });
}

/**
 * Librarian checks an item in: set return_date = now() on the item's active
 * checkout. If there is none, throw conflict("This item is not on loan.").
 * Returns { checkout, next_reservation } where next_reservation is the oldest
 * 'pending' reservation for this item (reservation shape) or null, so the
 * librarian can notify that patron.
 */
export async function checkinItem(mediaId) {
  return withTransaction(async (client) => {
    // Serialize with new loans and reservations for this item.
    await client.query(`SELECT media_id FROM media_item WHERE media_id = $1 FOR UPDATE`, [mediaId]);
    const { rows } = await client.query(
      `WITH returned AS (
         UPDATE checkout SET return_date = clock_timestamp() AT TIME ZONE 'UTC'
          WHERE media_id = $1 AND return_date IS NULL
          RETURNING *
       )
       SELECT ${CHECKOUT_FIELDS} FROM returned c ${CHECKOUT_JOINS}`,
      [mediaId],
    );
    if (!rows.length) throw conflict("This item is not on loan.");
    const checkout = rows[0];

    const { rows: reservations } = await client.query(
      `SELECT ${RESERVATION_FIELDS} FROM reservation r ${RESERVATION_JOINS}
        WHERE r.media_id = $1 AND r.status = 'pending'
        ORDER BY r.reservation_date, r.reservation_id LIMIT 1`,
      [mediaId],
    );
    return { checkout, next_reservation: reservations[0] ?? null };
  });
}