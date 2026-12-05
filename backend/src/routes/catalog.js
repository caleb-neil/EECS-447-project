// /api/catalog — search and item details, for any logged-in user.
// Patrons only see circulating and in-repair items; librarians see everything.

import { Router } from "express";
import { ITEM_STATUSES, MEDIA_TYPES, PATRON_VISIBLE_STATUSES } from "../../../shared/schema.js";
import { cleanText, normalizeIsbn } from "../../../shared/validate.js";
import { badRequest, notFound } from "../errors.js";
import { requireLogin } from "../middleware/auth.js";
import { parseId } from "../params.js";
import { getItem, searchItems } from "../queries/catalog.js";

const router = Router();
router.use(requireLogin);

// GET /api/catalog/items?title=&author=&isbn=&media_type=&available=true&status=
// → { items: [...] }   (status filter is for librarians only)
router.get("/items", async (req, res) => {
  const isPatron = req.session.user.role === "patron";
  const mediaType = cleanText(req.query.media_type);
  const status = cleanText(req.query.status);
  if (mediaType && !MEDIA_TYPES.includes(mediaType)) throw badRequest("Unknown media type.");
  if (status && !ITEM_STATUSES.includes(status)) throw badRequest("Unknown status.");

  let statuses = null;
  if (isPatron) statuses = PATRON_VISIBLE_STATUSES;
  else if (status) statuses = [status];

  const items = await searchItems({
    title: cleanText(req.query.title),
    author: cleanText(req.query.author),
    isbn: cleanText(req.query.isbn) ? normalizeIsbn(req.query.isbn) : null,
    media_type: mediaType,
    available: req.query.available === "true",
    statuses,
  });
  res.json({ items });
});

// GET /api/catalog/items/:id → { item }
router.get("/items/:id", async (req, res) => {
  const item = await getItem(parseId(req.params.id, "media_id"));
  if (!item) throw notFound("Item not found.");
  if (req.session.user.role === "patron") {
    if (!PATRON_VISIBLE_STATUSES.includes(item.status)) throw notFound("Item not found.");
    delete item.managers; // staff assignments are internal
  }
  res.json({ item });
});

export default router;
