// /api/admin/patrons — manage patron accounts and view any patron's history.
// There is no delete: set account_status to "closed" instead.

import { Router } from "express";
import { ACCOUNT_STATUSES } from "../../../../shared/schema.js";
import { cleanPerson, cleanText, validatePerson } from "../../../../shared/validate.js";
import { badRequest, notFound } from "../../errors.js";
import { assertValid, parseId } from "../../params.js";
import { hashPassword } from "../../passwords.js";
import { createPatron, getPatron, listPatrons, updatePatron } from "../../queries/accounts.js";
import { listPatronCheckouts, listPatronReservations } from "../../queries/circulation.js";

const router = Router();

// Turns { password } into { password_hash } for the query layer.
async function withHash(person) {
  const { password, ...rest } = person;
  return password === undefined ? rest : { ...rest, password_hash: await hashPassword(password) };
}

// GET /api/admin/patrons?q=&status= → { patrons }
router.get("/", async (req, res) => {
  const status = cleanText(req.query.status);
  if (status && !ACCOUNT_STATUSES.includes(status)) throw badRequest("Unknown account status.");
  res.json({ patrons: await listPatrons({ q: cleanText(req.query.q), status }) });
});

// POST /api/admin/patrons { first_name, last_name, email, phone, password } → 201 { patron }
router.post("/", async (req, res) => {
  const person = cleanPerson(req.body, "patron");
  delete person.account_status; // new accounts start active
  assertValid(validatePerson(person, { kind: "patron", isNew: true }));
  res.status(201).json({ patron: await createPatron(await withHash(person)) });
});

// GET /api/admin/patrons/:id → { patron }
router.get("/:id", async (req, res) => {
  const patron = await getPatron(parseId(req.params.id, "patron_id"));
  if (!patron) throw notFound("Patron not found.");
  res.json({ patron });
});

// PATCH /api/admin/patrons/:id { first_name, last_name, email, phone, account_status, password? }
router.patch("/:id", async (req, res) => {
  const person = cleanPerson(req.body, "patron");
  assertValid(validatePerson(person, { kind: "patron", isNew: false }));
  const patron = await updatePatron(parseId(req.params.id, "patron_id"), await withHash(person));
  if (!patron) throw notFound("Patron not found.");
  res.json({ patron });
});

// GET /api/admin/patrons/:id/checkouts?active=true → { checkouts }  (required query #4)
router.get("/:id/checkouts", async (req, res) => {
  const checkouts = await listPatronCheckouts(parseId(req.params.id, "patron_id"), {
    active: req.query.active === "true",
  });
  res.json({ checkouts });
});

// GET /api/admin/patrons/:id/reservations → { reservations }
router.get("/:id/reservations", async (req, res) => {
  res.json({ reservations: await listPatronReservations(parseId(req.params.id, "patron_id")) });
});

export default router;
