// /api/admin — everything here requires a logged-in librarian.

import { Router } from "express";
import { requireLibrarian, requireLogin } from "../../middleware/auth.js";
import circulation from "./circulation.js";
import items from "./items.js";
import librarians from "./librarians.js";
import patrons from "./patrons.js";
import reports from "./reports.js";

const router = Router();
router.use(requireLogin, requireLibrarian);

router.use("/items", items);
router.use("/circulation", circulation);
router.use("/patrons", patrons);
router.use("/librarians", librarians);
router.use("/reports", reports);

export default router;
