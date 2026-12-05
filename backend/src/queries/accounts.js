// PATRON and LIBRARIAN queries. TODO(team): write the SQL for each function.
// Every function currently throws a 501 so the frontend shows what's missing.
//
// Rules from the schema doc:
// - Emails are stored trimmed + lowercased (routes already normalize them).
// - Never return password_hash except from the two find...ByEmail functions.
// - No hard deletes: close/suspend accounts instead (FKs are ON DELETE RESTRICT).

import { pool } from "../db.js";

// ---------- login ----------

/** Returns { patron_id, first_name, last_name, email, password_hash, account_status } or null. */
export async function findPatronByEmail(email) {
  const { rows } = await pool.query(
    `SELECT patron_id, first_name, last_name, email, password_hash, account_status
      FROM patron
      WHERE email = $1`,
    [email],
  );
  return rows[0] ?? null;
}

/** Returns { admin_id, first_name, last_name, email, password_hash, role } or null. */
export async function findLibrarianByEmail(email) {
  const { rows } = await pool.query(
    `SELECT admin_id, first_name, last_name, email, password_hash, role
      FROM librarian
      WHERE email = $1`,
    [email],
  );
  return rows[0] ?? null;
}

// ---------- patrons ----------

/** Returns { patron_id, first_name, last_name, email, phone, account_status, membership_date } or null. */
export async function getPatron(patronId) {
  const { rows } = await pool.query(
    `SELECT patron_id, first_name, last_name, email, phone, account_status,
            membership_date::text AS membership_date
       FROM patron
      WHERE patron_id = $1`,
    [patronId],
  );
  return rows[0] ?? null;
}

/**
 * Patron edits their own contact info. Only first_name, last_name, phone.
 * Returns the updated patron (same shape as getPatron).
 */
export async function updatePatronProfile(patronId, { first_name, last_name, phone }) {
  const { rows } = await pool.query(
    `UPDATE patron
        SET first_name = $2, last_name = $3, phone = $4
      WHERE patron_id = $1
  RETURNING patron_id, first_name, last_name, email, phone, account_status,
            membership_date::text AS membership_date`,
    [patronId, first_name, last_name, phone],
  );
  return rows[0] ?? null;
}

/**
 * Librarian search. q matches first name, last name or email (case-insensitive,
 * partial); null means all. status filters account_status; null means all.
 * Returns an array shaped like getPatron, ordered by last_name, first_name.
 */
export async function listPatrons({ q, status }) {
  const { rows } = await pool.query(
    `SELECT patron_id, first_name, last_name, email, phone, account_status,
            membership_date::text AS membership_date
            FROM patron
            WHERE ($1::text IS NULL
            OR first_name ILIKE '%' || $1 || '%'
            OR last_name ILIKE '%' || $1 || '%'
            or email ILIKE '%' || $1 || '%')
        AND ($2::text IS NULL OR account_status =$2)
        ORDER BY last_name, first_name`,
    [q, status],
  );
  return rows;
}

/**
 * Inserts a patron. data: { first_name, last_name, email, phone, password_hash }.
 * account_status defaults to 'active'; membership_date is today.
 * Returns the new patron (getPatron shape). A duplicate email raises 23505 → 409.
 */
export async function createPatron(data) {
  const { rows } = await pool.query(
    `INSERT INTO patron (first_name, last_name, email, phone, password_hash, membership_date)
      VALUES ($1, $2, $3, $4, $5, CURRENT_DATE)
      RETURNING patron_id, first_name, last_name, email, phone, account_status, membership_date::text AS membership_date`,
    [data.first_name, data.last_name, data.email, data.phone, data.password_hash],
  );
  return rows[0];
}

/**
 * Librarian edit. data: { first_name, last_name, email, phone, account_status,
 * password_hash? } (password_hash only when a new password was given).
 * Returns the updated patron or null if not found.
 */
export async function updatePatron(patronId, data) {
  const { rows } = await pool.query(
    `UPDATE patron
      SET first_name = $2,
          last_name = $3,
          email = $4,
          phone = $5,
          account_status = COALESCE($6, account_status),
          password_hash = COALESCE($7, password_hash)
      WHERE patron_id = $1
      RETURNING patron_id, first_name, last_name, email, phone, account_status,
                membership_date::text AS membership_date`,
    [patronId, data.first_name, data.last_name, data.email, data.phone, data.account_status ?? null, data.password_hash ?? null],
  );
  return rows[0] ?? null;
}

// ---------- librarians ----------

/** Returns [{ admin_id, first_name, last_name, email, role, hire_date }] ordered by last_name. */
export async function listLibrarians() {
  const { rows } = await pool.query(
    `SELECT admin_id, first_name, last_name, email, role, hire_date::text AS hire_date
    FROM librarian
    ORDER BY last_name, first_name`,
  );
  return rows;
}

/**
 * data: { first_name, last_name, email, role, hire_date, password_hash }.
 * Returns the new librarian (listLibrarians row shape).
 */
export async function createLibrarian(data) {
  const { rows } = await pool.query(
    `INSERT INTO librarian (first_name, last_name, email, role, hire_date, password_hash)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING admin_id, first_name, last_name, email, role, hire_date::text AS hire_date`,
    [data.first_name, data.last_name, data.email, data.role, data.hire_date, data.password_hash],
  );
  return rows[0];
}

/**
 * data: { first_name, last_name, email, role, hire_date, password_hash? }.
 * Returns the updated librarian or null if not found.
 */
export async function updateLibrarian(adminId, data) {
  const { rows } = await pool.query(
    `UPDATE librarian
      SET first_name = $2, last_name = $3, email = $4, role = $5, hire_date = $6,
          password_hash = COALESCE($7, password_hash)
          WHERE admin_id = $1
          RETURNING admin_id, first_name, last_name, email, role, hire_date::text AS hire_date`,
    [adminId, data.first_name, data.last_name, data.email, data.role, data.hire_date, data.password_hash ?? null],
  );
  return rows[0] ?? null;
}
