// Connection pool for the Neon database. Connection settings come from the
// PG* variables in backend/postgres.env (see env.js). Creating the pool does
// not connect; it connects on the first query.
//
// Always pass values as parameters, never by building SQL strings:
//   pool.query("SELECT ... WHERE email = $1", [email])
// That is the protection against SQL injection.

import pg from "pg";

export const pool = new pg.Pool({ max: 10 });

// Runs fn(client) inside BEGIN/COMMIT, rolling back if it throws.
// Use the given client (not pool) for every query inside fn.
// Schema section 7.2 needs this for: creating an item with its subtype row,
// checking out (eligibility checks + insert + fulfilling a reservation),
// and placing reservations.
export async function withTransaction(fn) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}
