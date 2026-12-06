// Required report queries from requirements section 3.1.
// TODO(team): write the SQL for each function.
// (#2 insert and #3 delete are createItem/deleteItem in catalog.js;
//  #4 is listPatronCheckouts(patronId, { active: true }) in circulation.js.)
//
// Each function returns an array of plain row objects. The column names
// listed are what the Reports page displays.

// import { pool } from "../db.js";
import { notImplemented } from "../errors.js";
import { pool } from "../db.js";

/**
 * #1 All currently available copies of a given title (case-insensitive partial
 * match): status 'circulating' and no active checkout.
 * Columns: media_id, title, author, media_type, isbn
 */
export async function availableCopiesOfTitle(title) {
  const { rows } = await pool.query(
    `SELECT m.media_id, m.title, m.author, m.media_type, b.isbn
       FROM media_item m
       LEFT JOIN book b ON b.media_id = m.media_id
      WHERE m.title ILIKE '%' || $1 || '%'
        AND m.status = 'circulating'
        AND NOT EXISTS (
          SELECT 1 FROM checkout c WHERE c.media_id = m.media_id AND c.return_date IS NULL
        )
      ORDER BY m.title, m.media_id`,
    [title],
  );
  return rows;
}

/**
 * #5 Overdue items and who holds them: return_date IS NULL AND due_date < now().
 * Columns: checkout_id, media_id, title, patron_id, patron_name, email,
 *          checkout_date, due_date, days_overdue
 * Order by due_date.
 */
export async function overdueItems() {
  const { rows } = await pool.query(
    `SELECT c.checkout_id, c.media_id, m.title, c.patron_id,
            p.first_name || ' ' || p.last_name AS patron_name, p.email,
            c.checkout_date AT TIME ZONE 'UTC' AS checkout_date,
            c.due_date AT TIME ZONE 'UTC' AS due_date,
            CEIL(EXTRACT(EPOCH FROM ((now() AT TIME ZONE 'UTC') - c.due_date)) / 86400)::integer AS days_overdue
       FROM checkout c
       JOIN media_item m ON m.media_id = c.media_id
       JOIN patron p ON p.patron_id = c.patron_id
      WHERE c.return_date IS NULL AND c.due_date < (now() AT TIME ZONE 'UTC')
      ORDER BY c.due_date, c.checkout_id`,
  );
  return rows;
}

/**
 * #6 Checkout counts per item with checkout_date in [from, to] (inclusive days,
 * YYYY-MM-DD strings). Items with zero checkouts may be omitted.
 * Columns: media_id, title, media_type, checkout_count
 * Order by checkout_count DESC, title.
 */
export async function circulationReport(from, to) {
  const { rows } = await pool.query(
    `SELECT m.media_id, m.title, m.media_type, COUNT(*) AS checkout_count
       FROM checkout c
       JOIN media_item m ON m.media_id = c.media_id
      WHERE c.checkout_date >= $1::date
        AND c.checkout_date < ($2::date + INTERVAL '1 day')
      GROUP BY m.media_id, m.title, m.media_type
      ORDER BY checkout_count DESC, m.title, m.media_id`,
    [from, to],
  );
  return rows;
}

/**
 * #7 Items with an active ('pending') reservation, sorted by reservation_date.
 * Columns: reservation_id, media_id, title, patron_id, patron_name, reservation_date
 */
export async function activeReservations() {
  const { rows } = await pool.query(
    `SELECT r.reservation_id, r.media_id, m.title, r.patron_id,
            p.first_name || ' ' || p.last_name AS patron_name,
            r.reservation_date AT TIME ZONE 'UTC' AS reservation_date
       FROM reservation r
       JOIN media_item m ON m.media_id = r.media_id
       JOIN patron p ON p.patron_id = r.patron_id
      WHERE r.status = 'pending'
      ORDER BY r.reservation_date, r.reservation_id`,
  );
  return rows;
}

/**
 * #8 Magazines for a given publication (title, case-insensitive partial match)
 * ordered by publication_date (the issue date).
 * Columns: media_id, title, publisher, publication_date, volume, issue_number, frequency
 */
export async function magazinesByPublication(title) {
  const { rows } = await pool.query(
    `SELECT m.media_id, m.title, m.publisher, m.publication_date::text AS publication_date,
            g.volume, g.issue_number, g.frequency
       FROM media_item m
       JOIN magazine g ON g.media_id = m.media_id
      WHERE m.media_type = 'magazine' AND m.title ILIKE '%' || $1 || '%'
      ORDER BY m.publication_date, g.volume, g.issue_number, m.media_id`,
    [title],
  );
  return rows;
}

/**
 * #9 Total number of items by media type (GROUP BY media_type).
 * Columns: media_type, item_count
 */
export async function itemCountsByType() {
  const { rows } = await pool.query(
    `SELECT media_type, COUNT(*) AS item_count
       FROM media_item
      GROUP BY media_type
      ORDER BY media_type`,
  );
  return rows;
}
/**
 * #10 Patrons with no activity in the past N months: no checkout_date and no
 * reservation_date within now() - N months.
 * Columns: patron_id, patron_name, email, account_status, last_activity (null if never)
 */
export async function inactivePatrons(months) {
  const { rows } = await pool.query(
    `WITH activity AS (
       SELECT patron_id, checkout_date AS activity_date FROM checkout
       UNION ALL
       SELECT patron_id, reservation_date AS activity_date FROM reservation
     ), latest AS (
       SELECT patron_id, MAX(activity_date) AS last_activity FROM activity GROUP BY patron_id
     )
     SELECT p.patron_id, p.first_name || ' ' || p.last_name AS patron_name,
            p.email, p.account_status, l.last_activity AT TIME ZONE 'UTC' AS last_activity
       FROM patron p
       LEFT JOIN latest l ON l.patron_id = p.patron_id
      WHERE l.last_activity IS NULL
         OR l.last_activity < (now() AT TIME ZONE 'UTC') - make_interval(months => LEAST($1::integer, 120000))
      ORDER BY l.last_activity NULLS FIRST, p.patron_id`,
    [months],
  );
  return rows;
}