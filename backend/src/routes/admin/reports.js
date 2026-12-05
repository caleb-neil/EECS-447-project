// /api/admin/reports — the required report queries (requirements 3.1).
// Every response is { rows: [...] }.

import { Router } from "express";
import { cleanText } from "../../../../shared/validate.js";
import { badRequest } from "../../errors.js";
import { parseDate, parseId } from "../../params.js";
import {
  activeReservations,
  availableCopiesOfTitle,
  circulationReport,
  inactivePatrons,
  itemCountsByType,
  magazinesByPublication,
  overdueItems,
} from "../../queries/reports.js";

const router = Router();

function requireText(value, label) {
  const v = cleanText(value);
  if (!v) throw badRequest(`${label} is required.`);
  return v;
}

// #1 ?title=
router.get("/available-copies", async (req, res) => {
  res.json({ rows: await availableCopiesOfTitle(requireText(req.query.title, "Title")) });
});

// #5
router.get("/overdue", async (req, res) => {
  res.json({ rows: await overdueItems() });
});

// #6 ?from=YYYY-MM-DD&to=YYYY-MM-DD
router.get("/circulation", async (req, res) => {
  const from = parseDate(req.query.from, "From date");
  const to = parseDate(req.query.to, "To date");
  if (from > to) throw badRequest("From date must be on or before To date.");
  res.json({ rows: await circulationReport(from, to) });
});

// #7
router.get("/reservations", async (req, res) => {
  res.json({ rows: await activeReservations() });
});

// #8 ?title=
router.get("/magazines", async (req, res) => {
  res.json({ rows: await magazinesByPublication(requireText(req.query.title, "Publication")) });
});

// #9
router.get("/counts", async (req, res) => {
  res.json({ rows: await itemCountsByType() });
});

// #10 ?months=N
router.get("/inactive-patrons", async (req, res) => {
  res.json({ rows: await inactivePatrons(parseId(req.query.months, "Months")) });
});

export default router;
