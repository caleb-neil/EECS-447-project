// MEDIA_ITEM, BOOK, MAGAZINE, MOVIE and MANAGES queries.
//
// The frontend expects every item in this shape:
// {
//   media_id, title, author, publisher, publication_date, media_type,
//   status, date_added,
//   isbn,                              // books only (BOOK.isbn), else null
//   issue_number, volume, frequency,   // magazines only, else null
//   on_loan,                           // true if a CHECKOUT row has return_date IS NULL
//   due_date                           // that active checkout's due_date, else null
// }
// Tip: LEFT JOIN book, magazine, and the active checkout
// (checkout.return_date IS NULL) onto media_item.

import { pool, withTransaction } from "../db.js";
import { conflict } from "../errors.js";

const ITEM_SELECT =
  `SELECT m.media_id, m.title, m.author, m.publisher,
          m.publication_date::text AS publication_date,
          m.media_type, m.status,
          m.date_added::text AS date_added,
          b.isbn,
          mg.issue_number, mg.volume, mg.frequency,
          (c.media_id IS NOT NULL) AS on_loan,
          c.due_date::text AS due_date
      FROM media_item m
      LEFT JOIN book b ON b.media_id = m.media_id
      LEFT JOIN magazine mg ON mg.media_id = m.media_id
      LEFT JOIN checkout c ON c.media_id = m.media_id AND c.return_date IS NULL`;


async function fetchManagers(db, mediaId) {
  const { rows } = await db.query(
    `SELECT l.admin_id, l.first_name, l.last_name
       FROM manages m
       JOIN librarian l ON l.admin_id = m.admin_id
       WHERE m.media_id = $1
       ORDER BY l.last_name, l.first_name`,
       [mediaId]
  );
  return rows;
}

/**
 * Catalog search. Every filter is optional (null = ignore):
 *   title, author  — case-insensitive partial match (ILIKE '%' || $1 || '%')
 *   isbn           — exact match on BOOK.isbn
 *   media_type     — 'book' | 'magazine' | 'movie'
 *   available      — true: only items with status 'circulating' and no active loan
 *   statuses       — array of allowed MEDIA_ITEM.status values; null = all.
 *                    Patron searches pass ['circulating', 'repair'].
 * Returns an array of items (shape above), ordered by title. Limit to ~200 rows.
 */
export async function searchItems({ title, author, isbn, media_type, available, statuses }) {
  const { rows } = await pool.query(
    `${ITEM_SELECT}
      WHERE ($1::text IS NULL OR m.title ILIKE '%' || $1 || '%')
      AND ($2::text IS NULL OR m.author ILIKE '%' || $2 || '%')
      AND ($3::text IS NULL OR b.isbn = $3)
      AND ($4::text IS NULL OR m.media_type = $4)
      AND ($5::boolean IS NOT TRUE OR (m.status = 'circulating' AND c.media_id IS NULL))
      AND ($6::text[] IS NULL OR m.status = ANY($6))
      ORDER BY m.title, m.media_id
      LIMIT 200`,
    [title ?? null, author ?? null, isbn ?? null, media_type ?? null, !!available, statuses ?? null],
  );
  return rows;
}

/**
 * One item (shape above) plus
 *   managers: [{ admin_id, first_name, last_name }]   (from MANAGES ⋈ LIBRARIAN)
 * Returns null if not found.
 */
export async function getItem(mediaId) {
  const { rows } = await pool.query(
    `${ITEM_SELECT} WHERE m.media_id = $1`, [mediaId]
  );
  if (!rows[0]) return null;
  return {...rows[0], managers: await fetchManagers(pool, mediaId) };
}

/**
 * Required query #2. One transaction (schema 7.2, total + disjoint specialization):
 *   1. INSERT INTO media_item (... date_added = today) RETURNING media_id
 *   2. INSERT the matching subtype row:
 *        book     → book (isbn, media_id)
 *        magazine → magazine (media_id, issue_number, volume, frequency)
 *        movie    → movie (media_id)
 * item: { title, author, publisher, publication_date, media_type, status,
 *         isbn?, issue_number?, volume?, frequency? }
 * Returns getItem(newId). A duplicate ISBN raises 23505 → 409.
 */
export async function createItem(item) {
  const newId = await withTransaction(async (client) => {
    const { rows } = await client.query(
      `INSERT INTO media_item
              (title, author, publisher, publication_date, media_type, status, date_added)
       VALUES ($1, $2, $3, $4, $5, $6, CURRENT_DATE)
    RETURNING media_id`,
      [item.title, item.author, item.publisher, item.publication_date, item.media_type, item.status],
    );
    const id = rows[0].media_id;

    if (item.media_type === "book") {
      await client.query(`INSERT INTO book (isbn, media_id) VALUES ($1, $2)`, [item.isbn, id]);
    } else if (item.media_type === "magazine") {
      await client.query(
        `INSERT INTO magazine (media_id, issue_number, volume, frequency)
         VALUES ($1, $2, $3, $4)`,
        [id, item.issue_number, item.volume, item.frequency],
      );
    } else if (item.media_type === "movie") {
      await client.query(`INSERT INTO movie (media_id) VALUES ($1)`, [id]);
    }
    return id;
  });
  return getItem(newId);
}

/**
 * Updates shared MEDIA_ITEM fields (title, author, publisher, publication_date,
 * status) and, for magazines, the MAGAZINE row (issue_number, volume, frequency).
 * media_type and isbn never change. Check that item.media_type matches the
 * stored media_type; if not, throw conflict(...) from ../errors.js.
 * Returns getItem(mediaId), or null if not found.
 */
export async function updateItem(mediaId, item) {
  const found = await withTransaction(async (client) => {
    const { rows } = await client.query(
      `SELECT media_type FROM media_item WHERE media_id = $1 FOR UPDATE`,
      [mediaId],
    );
    if (!rows[0]) return false;
    if (rows[0].media_type !== item.media_type) {
      throw conflict("An item's media type cannot be changed.");
    }

    await client.query(
      `UPDATE media_item
          SET title = $2, author = $3, publisher = $4,
              publication_date = $5, status = $6
        WHERE media_id = $1`,
      [mediaId, item.title, item.author, item.publisher, item.publication_date, item.status],
    );

    if (item.media_type === "magazine") {
      await client.query(
        `UPDATE magazine
            SET issue_number = $2, volume = $3, frequency = $4
          WHERE media_id = $1`,
        [mediaId, item.issue_number, item.volume, item.frequency],
      );
    }
    return true;
  });
  return found ? getItem(mediaId) : null;
}

/**
 * Required query #3. Delete the subtype row, MANAGES rows, then MEDIA_ITEM in
 * one transaction. If CHECKOUT or RESERVATION rows reference it, the FK
 * (ON DELETE RESTRICT) raises 23503 → 409 and the librarian is told to
 * withdraw it instead.
 * Returns true if deleted, false if not found.
 */
export async function deleteItem(mediaId) {
  return withTransaction(async (client) => {
    await client.query(`DELETE FROM book WHERE media_id = $1`, [mediaId]);
    await client.query(`DELETE FROM magazine WHERE media_id = $1`, [mediaId]);
    await client.query(`DELETE FROM movie WHERE media_id = $1`, [mediaId]);
    await client.query(`DELETE FROM manages WHERE media_id = $1`, [mediaId]);
    const { rowCount } = await client.query(
      `DELETE FROM media_item WHERE media_id = $1`, [mediaId]
    );
    return rowCount > 0;
  });
}

/**
 * Replaces the MANAGES rows for this item with exactly adminIds (an array).
 * One transaction: DELETE FROM manages WHERE media_id = $1, then INSERT each pair.
 * Returns the new managers list [{ admin_id, first_name, last_name }].
 */
export async function setItemManagers(mediaId, adminIds) {
  return withTransaction(async (client) => {
    await client.query(`DELETE FROM manages WHERE media_id = $1`, [mediaId]);
    if (adminIds.length > 0) {
      await client.query(
        `INSERT INTO manages (admin_id, media_id)
        SELECT DISTINCT unnest($1::int[]), $2`,
        [adminIds, mediaId]
      );
    }
    return fetchManagers(client, mediaId);
  });
}
