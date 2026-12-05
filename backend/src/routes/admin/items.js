// /api/admin/items — add, edit, delete items and assign managing librarians.
// (Searching and reading items uses /api/catalog, which shows librarians everything.)

import { Router } from "express";
import { cleanItem, validateItem } from "../../../../shared/validate.js";
import { badRequest, notFound } from "../../errors.js";
import { assertValid, parseId } from "../../params.js";
import { createItem, deleteItem, setItemManagers, updateItem } from "../../queries/catalog.js";

const router = Router();

// POST /api/admin/items  (required query #2) → 201 { item }
router.post("/", async (req, res) => {
  const item = cleanItem(req.body);
  assertValid(validateItem(item, { isNew: true }));
  res.status(201).json({ item: await createItem(item) });
});

// PATCH /api/admin/items/:id → { item }
// Send all editable fields plus media_type. media_type and isbn never change.
// To withdraw an item, send status "withdrawn".
router.patch("/:id", async (req, res) => {
  const item = cleanItem(req.body);
  delete item.isbn;
  assertValid(validateItem(item, { isNew: false }));
  const updated = await updateItem(parseId(req.params.id, "media_id"), item);
  if (!updated) throw notFound("Item not found.");
  res.json({ item: updated });
});

// DELETE /api/admin/items/:id  (required query #3) → 204
// Refused with 409 if the item has checkouts or reservations; withdraw it instead.
router.delete("/:id", async (req, res) => {
  const deleted = await deleteItem(parseId(req.params.id, "media_id"));
  if (!deleted) throw notFound("Item not found.");
  res.status(204).end();
});

// PUT /api/admin/items/:id/managers { admin_ids: [..] } → { managers }
router.put("/:id/managers", async (req, res) => {
  const ids = req.body?.admin_ids;
  if (!Array.isArray(ids)) throw badRequest("admin_ids must be a list.");
  const adminIds = [...new Set(ids.map((id) => parseId(id, "admin_id")))];
  res.json({ managers: await setItemManagers(parseId(req.params.id, "media_id"), adminIds) });
});

export default router;
