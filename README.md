# EECS 447 Library Database

A library management system built for the EECS 447 database course project. It has three parts:

- **Database**: PostgreSQL, hosted on Neon. The schema has 9 relations: `PATRON`, `LIBRARIAN`,
  `MEDIA_ITEM`, `BOOK`, `MAGAZINE`, `MOVIE`, `CHECKOUT`, `RESERVATION` and `MANAGES`.
- **Backend**: an Express API (`backend/`) that handles logins, permissions and input checks, then
  runs the SQL.
- **Frontend**: a React app (`frontend/`) with one view for patrons and one for librarians.

The design documents (requirements, ER diagram, relational schema) are in `Documents/`.

## What you can do with it

**Patrons** can:
- search the catalog by title, author, ISBN or media type, and see whether each item is on the
  shelf or checked out (and when it is due back)
- reserve an item, and see or cancel their reservations
- see their current and past checkouts
- update their name and phone number

**Librarians** can:
- add, edit and remove books, magazines and movies, and choose which librarians manage each item
- check items out to patrons and check them back in
- look up patrons, open accounts, and suspend or close them
- run the reports (available copies of a title, overdue items, circulation counts for a date
  range, active reservations, magazine issues by publication, item counts by type, inactive
  patrons)

**Administrators** (librarians with the administrator role) can also add and edit librarian
accounts.

Items and accounts are never deleted once they have history. Instead, items are marked
withdrawn and accounts are closed.

## Setup

You need [Node.js](https://nodejs.org/) 22 or newer and access to the team's Neon database.

1. Install dependencies:

   ```
   cd backend  && npm install
   cd ../frontend && npm install
   ```

2. Create `backend/postgres.env` with the database connection settings. Ask a teammate for the
   values.

   ```
   PGHOST=...
   PGDATABASE=...
   PGUSER=...
   PGPASSWORD=...
   PGSSLMODE=require
   PGCHANNELBINDING=require
   ```

   You can also add `SESSION_SECRET=<a long random string>` so logins survive a server restart.
   It is optional in development and required when `NODE_ENV=production`.

## Running

Start the API and the app in two terminals:

```
cd backend  && npm run dev    # API on http://localhost:3001
cd frontend && npm run dev    # app on http://localhost:5173
```

Open http://localhost:5173. The frontend forwards `/api` requests to the backend, so you only
need the one URL. To check the API is up without touching the database, visit
http://localhost:3001/api/health.

## Logging in

On the login page, choose whether you are a patron or a librarian, then enter your email and
password. The two kinds of accounts are stored in separate tables, so the same email can exist
in both.

There is no self sign-up. Librarians create patron accounts, and administrators create
librarian accounts, so the first administrator has to be added directly to the database.

Passwords are hashed with bcrypt on the server before they are stored.


## Project layout

```
backend/     Express API
  src/routes/    URL handlers: login, permissions, input checks
  src/queries/   SQL, one file per area (accounts, catalog, circulation, reports)
frontend/    React + Vite app
  src/pages/patron/  catalog, item details, account, profile
  src/pages/admin/   items, circulation, patrons, librarians, reports
shared/      allowed values and validation rules used by both the backend and the frontend
Documents/   requirements, ER diagram and relational schema
```

To lint the frontend, run `npx oxlint src` from `frontend/`.
