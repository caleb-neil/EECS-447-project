// Session-based access control.
// After login, req.session.user is:
//   { role: "patron" | "librarian", id, first_name, last_name, email,
//     librarian_role?: "librarian" | "administrator" }
// id is patron_id for patrons and admin_id for librarians.

import { HttpError } from "../errors.js";

export function requireLogin(req, res, next) {
  if (!req.session.user) return next(new HttpError(401, "Please log in."));
  next();
}

export function requirePatron(req, res, next) {
  if (req.session.user?.role !== "patron") return next(new HttpError(403, "Patrons only."));
  next();
}

export function requireLibrarian(req, res, next) {
  if (req.session.user?.role !== "librarian") return next(new HttpError(403, "Librarians only."));
  next();
}

export function requireAdministrator(req, res, next) {
  const user = req.session.user;
  if (user?.role !== "librarian" || user.librarian_role !== "administrator") {
    return next(new HttpError(403, "Administrators only."));
  }
  next();
}
