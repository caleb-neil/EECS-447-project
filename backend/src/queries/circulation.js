import { pool, withTransaction } from "../db.js";
import { conflict, notFound } from "../errors.js";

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


async function lockEligible(client, patronId, mediaId) {
  const { rows: patrons } = await client.query(
    `SELECT account_status FROM patron WHERE patron_id = $1 FOR UPDATE`,
    [patronId],
  );
  if (!patrons.length) throw notFound("Patron not found.");

  const { rows: items } = await client.query(
    `SELECT status FROM media_item WHERE media_id = $1 FOR UPDATE`,
    [mediaId],
  );
  if (!items.length) throw notFound("Item not found.");

  const accountStatus = patrons[0].account_status;
  if (accountStatus !== "active") throw conflict(`This patron's account is ${accountStatus}.`);

  const itemStatus = items[0].status;
  if (itemStatus !== "circulating") {
    throw conflict(itemStatus === "repair" ? "This item is being repaired." : `This item is ${itemStatus}.`);
  }
}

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