// MEDIA_ITEM, BOOK, MAGAZINE, MOVIE and MANAGES queries.
// TODO(team): write the SQL for each function.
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

// import { pool, withTransaction } from "../db.js";
import { notImplemented } from "../errors.js";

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
  throw notImplemented("searchItems");
}

/**
 * One item (shape above) plus
 *   managers: [{ admin_id, first_name, last_name }]   (from MANAGES ⋈ LIBRARIAN)
 * Returns null if not found.
 */
export async function getItem(mediaId) {
  throw notImplemented("getItem");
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
  throw notImplemented("createItem");
}

/**
 * Updates shared MEDIA_ITEM fields (title, author, publisher, publication_date,
 * status) and, for magazines, the MAGAZINE row (issue_number, volume, frequency).
 * media_type and isbn never change. Check that item.media_type matches the
 * stored media_type; if not, throw conflict(...) from ../errors.js.
 * Returns getItem(mediaId), or null if not found.
 */
export async function updateItem(mediaId, item) {
  throw notImplemented("updateItem");
}

/**
 * Required query #3. Delete the subtype row, MANAGES rows, then MEDIA_ITEM in
 * one transaction. If CHECKOUT or RESERVATION rows reference it, the FK
 * (ON DELETE RESTRICT) raises 23503 → 409 and the librarian is told to
 * withdraw it instead.
 * Returns true if deleted, false if not found.
 */
export async function deleteItem(mediaId) {
  throw notImplemented("deleteItem");
}

/**
 * Replaces the MANAGES rows for this item with exactly adminIds (an array).
 * One transaction: DELETE FROM manages WHERE media_id = $1, then INSERT each pair.
 * Returns the new managers list [{ admin_id, first_name, last_name }].
 */
export async function setItemManagers(mediaId, adminIds) {
  throw notImplemented("setItemManagers");
}
