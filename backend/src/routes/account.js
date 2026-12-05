// /api/account — the logged-in patron's own loans, holds and profile.
// The patron id always comes from the session, never from the request,
// so patrons can only see and change their own records.

import { Router } from "express";
import { cleanProfile, validateProfile } from "../../../shared/validate.js";
import { notFound } from "../errors.js";
import { requireLogin, requirePatron } from "../middleware/auth.js";
import { assertValid, parseId } from "../params.js";
import { getPatron, updatePatronProfile } from "../queries/accounts.js";
import {
  cancelReservation,
  createReservation,
  listPatronCheckouts,
  listPatronReservations,
} from "../queries/circulation.js";

const router = Router();
router.use(requireLogin, requirePatron);

// GET /api/account/checkouts?active=true → { checkouts }
router.get("/checkouts", async (req, res) => {
  const checkouts = await listPatronCheckouts(req.session.user.id, { active: req.query.active === "true" });
  res.json({ checkouts });
});

// GET /api/account/reservations → { reservations }
router.get("/reservations", async (req, res) => {
  res.json({ reservations: await listPatronReservations(req.session.user.id) });
});

// POST /api/account/reservations { media_id } → 201 { reservation }
router.post("/reservations", async (req, res) => {
  const mediaId = parseId(req.body?.media_id, "media_id");
  const reservation = await createReservation(req.session.user.id, mediaId);
  res.status(201).json({ reservation });
});

// POST /api/account/reservations/:id/cancel → { reservation }
router.post("/reservations/:id/cancel", async (req, res) => {
  const reservation = await cancelReservation(req.session.user.id, parseId(req.params.id, "reservation_id"));
  if (!reservation) throw notFound("No pending reservation with that id.");
  res.json({ reservation });
});

// GET /api/account/profile → { patron }
router.get("/profile", async (req, res) => {
  const patron = await getPatron(req.session.user.id);
  if (!patron) throw notFound("Account not found.");
  res.json({ patron });
});

// PATCH /api/account/profile { first_name, last_name, phone } → { patron }
// Email, account status and role cannot be changed here.
router.patch("/profile", async (req, res) => {
  const profile = cleanProfile(req.body);
  assertValid(validateProfile(profile));
  const patron = await updatePatronProfile(req.session.user.id, profile);
  req.session.user.first_name = patron.first_name;
  req.session.user.last_name = patron.last_name;
  res.json({ patron });
});

export default router;
