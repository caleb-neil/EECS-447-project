// /api/admin/circulation — desk checkout and check-in.

import { Router } from "express";
import { badRequest } from "../../errors.js";
import { parseDate, parseId } from "../../params.js";
import { checkinItem, checkoutItem } from "../../queries/circulation.js";

const router = Router();

// POST /api/admin/circulation/checkouts { patron_id, media_id, due_date: "YYYY-MM-DD" }
// → 201 { checkout, fulfilled_reservation_id }
// The item is due at the end of due_date (23:59:59 UTC).
router.post("/checkouts", async (req, res) => {
  const patronId = parseId(req.body?.patron_id, "patron_id");
  const mediaId = parseId(req.body?.media_id, "media_id");
  const dueDate = new Date(`${parseDate(req.body?.due_date, "Due date")}T23:59:59Z`);
  if (dueDate <= new Date()) throw badRequest("Due date must be in the future.");
  res.status(201).json(await checkoutItem({ patronId, mediaId, dueDate }));
});

// POST /api/admin/circulation/checkins { media_id } → { checkout, next_reservation }
router.post("/checkins", async (req, res) => {
  res.json(await checkinItem(parseId(req.body?.media_id, "media_id")));
});

export default router;
