# Backend (Express API)

## Run it

```
cd backend && npm install && npm run dev      # API on http://localhost:3001
cd frontend && npm install && npm run dev     # app on http://localhost:5173, /api is proxied to 3001
```

Database settings come from `backend/postgres.env` (`PGHOST`, `PGDATABASE`, `PGUSER`,
`PGPASSWORD`, `PGSSLMODE`). It is git-ignored. Ask Caleb for the values. Optionally add
`SESSION_SECRET=<long random string>` so logins survive a server restart.

## Where the SQL goes

Only the files in `src/queries/` need SQL. Every function there currently throws a
**501 Not Implemented**, and the frontend shows a "Not built yet" message naming the
function. Each function's comment says what it must do and the exact shape it must
return. Routes already handle login, roles, and input validation before calling them.

| File | Covers |
|---|---|
| `queries/accounts.js` | login lookups, patrons, librarians |
| `queries/catalog.js` | search, item details, add/edit/delete items (queries 1–3), MANAGES |
| `queries/circulation.js` | checkouts, check-ins, reservations (query 4) |
| `queries/reports.js` | report queries 1, 5–10 |

Rules:
- Use parameters (`pool.query("... WHERE id = $1", [id])`), never string-built SQL.
- Use `withTransaction` from `src/db.js` where a comment says "one transaction".
- Throw `conflict("reason")` from `src/errors.js` for broken business rules.
  Unique, foreign-key and check violations are turned into 409/400 responses automatically.
- Return DATE columns as `YYYY-MM-DD` text (e.g. `publication_date::text`) to avoid time-zone shifts.
- Passwords reach the query layer already bcrypt-hashed as `password_hash`.
  Never log passwords or hashes.

## Routes

| Path | Who |
|---|---|
| `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` | anyone |
| `GET /api/catalog/items`, `GET /api/catalog/items/:id` | logged in |
| `/api/account/*` (checkouts, reservations, profile) | patrons (own records only) |
| `/api/admin/items`, `/circulation`, `/patrons`, `/reports` | librarians |
| `GET /api/admin/librarians` | librarians; create/edit: administrators |
