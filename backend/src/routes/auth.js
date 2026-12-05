// /api/auth — log in, log out, and "who am I".

import { Router } from "express";
import { normalizeEmail } from "../../../shared/validate.js";
import { badRequest, HttpError } from "../errors.js";
import { checkPassword } from "../passwords.js";
import { findLibrarianByEmail, findPatronByEmail } from "../queries/accounts.js";

const router = Router();

// POST /api/auth/login  { email, password, role: "patron" | "librarian" }
// → { user }
// Patron and librarian emails are only unique within their own table, so the
// user says which kind of account they are logging in to.
router.post("/login", async (req, res) => {
  const { password, role } = req.body ?? {};
  const email = normalizeEmail(req.body?.email);
  if (role !== "patron" && role !== "librarian") throw badRequest("Choose Patron or Librarian.");
  if (!email || typeof password !== "string" || password === "") {
    throw badRequest("Enter your email and password.");
  }

  const account = role === "patron" ? await findPatronByEmail(email) : await findLibrarianByEmail(email);
  if (!account || !(await checkPassword(password, account.password_hash))) {
    throw new HttpError(401, "Incorrect email or password.");
  }
  if (role === "patron" && account.account_status !== "active") {
    throw new HttpError(403, `This account is ${account.account_status}. Please contact the library.`);
  }

  const user =
    role === "patron"
      ? {
          role,
          id: account.patron_id,
          first_name: account.first_name,
          last_name: account.last_name,
          email: account.email,
        }
      : {
          role,
          id: account.admin_id,
          first_name: account.first_name,
          last_name: account.last_name,
          email: account.email,
          librarian_role: account.role,
        };

  // New session id on login (prevents session fixation).
  await new Promise((resolve, reject) => req.session.regenerate((err) => (err ? reject(err) : resolve())));
  req.session.user = user;
  res.json({ user });
});

// POST /api/auth/logout → 204
router.post("/logout", (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie("sid");
    res.status(204).end();
  });
});

// GET /api/auth/me → { user } (user is null when logged out)
router.get("/me", (req, res) => {
  res.json({ user: req.session.user ?? null });
});

export default router;
