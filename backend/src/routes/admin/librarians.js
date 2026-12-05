// /api/admin/librarians — any librarian can list staff (for assigning item
// managers); only administrators can create or edit librarian accounts.

import { Router } from "express";
import { cleanPerson, validatePerson } from "../../../../shared/validate.js";
import { notFound } from "../../errors.js";
import { requireAdministrator } from "../../middleware/auth.js";
import { assertValid, parseId } from "../../params.js";
import { hashPassword } from "../../passwords.js";
import { createLibrarian, listLibrarians, updateLibrarian } from "../../queries/accounts.js";

const router = Router();

async function withHash(person) {
  const { password, ...rest } = person;
  return password === undefined ? rest : { ...rest, password_hash: await hashPassword(password) };
}

// GET /api/admin/librarians → { librarians }
router.get("/", async (req, res) => {
  res.json({ librarians: await listLibrarians() });
});

// POST /api/admin/librarians { first_name, last_name, email, role, hire_date, password }
router.post("/", requireAdministrator, async (req, res) => {
  const person = cleanPerson(req.body, "librarian");
  assertValid(validatePerson(person, { kind: "librarian", isNew: true }));
  res.status(201).json({ librarian: await createLibrarian(await withHash(person)) });
});

// PATCH /api/admin/librarians/:id { first_name, last_name, email, role, hire_date, password? }
router.patch("/:id", requireAdministrator, async (req, res) => {
  const person = cleanPerson(req.body, "librarian");
  assertValid(validatePerson(person, { kind: "librarian", isNew: false }));
  const librarian = await updateLibrarian(parseId(req.params.id, "admin_id"), await withHash(person));
  if (!librarian) throw notFound("Librarian not found.");
  res.json({ librarian });
});

export default router;
