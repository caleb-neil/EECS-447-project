// PATRON and LIBRARIAN queries. TODO(team): write the SQL for each function.
// Every function currently throws a 501 so the frontend shows what's missing.
//
// Rules from the schema doc:
// - Emails are stored trimmed + lowercased (routes already normalize them).
// - Never return password_hash except from the two find...ByEmail functions.
// - No hard deletes: close/suspend accounts instead (FKs are ON DELETE RESTRICT).

import { pool } from "../db.js";
import { notImplemented } from "../errors.js";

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
  throw notImplemented("getPatron");
}

/**
 * Patron edits their own contact info. Only first_name, last_name, phone.
 * Returns the updated patron (same shape as getPatron).
 */
export async function updatePatronProfile(patronId, { first_name, last_name, phone }) {
  throw notImplemented("updatePatronProfile");
}

/**
 * Librarian search. q matches first name, last name or email (case-insensitive,
 * partial); null means all. status filters account_status; null means all.
 * Returns an array shaped like getPatron, ordered by last_name, first_name.
 */
export async function listPatrons({ q, status }) {
  throw notImplemented("listPatrons");
}

/**
 * Inserts a patron. data: { first_name, last_name, email, phone, password_hash }.
 * account_status defaults to 'active'; membership_date is today.
 * Returns the new patron (getPatron shape). A duplicate email raises 23505 → 409.
 */
export async function createPatron(data) {
  throw notImplemented("createPatron");
}

/**
 * Librarian edit. data: { first_name, last_name, email, phone, account_status,
 * password_hash? } (password_hash only when a new password was given).
 * Returns the updated patron or null if not found.
 */
export async function updatePatron(patronId, data) {
  throw notImplemented("updatePatron");
}

// ---------- librarians ----------

/** Returns [{ admin_id, first_name, last_name, email, role, hire_date }] ordered by last_name. */
export async function listLibrarians() {
  throw notImplemented("listLibrarians");
}

/**
 * data: { first_name, last_name, email, role, hire_date, password_hash }.
 * Returns the new librarian (listLibrarians row shape).
 */
export async function createLibrarian(data) {
  throw notImplemented("createLibrarian");
}

/**
 * data: { first_name, last_name, email, role, hire_date, password_hash? }.
 * Returns the updated librarian or null if not found.
 */
export async function updateLibrarian(adminId, data) {
  throw notImplemented("updateLibrarian");
}
