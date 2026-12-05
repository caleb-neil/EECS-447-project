import "./env.js"; // must be first: loads postgres.env before anything reads process.env

import crypto from "node:crypto";
import express from "express";
import session from "express-session";
import { errorHandler, notFound } from "./errors.js";
import account from "./routes/account.js";
import admin from "./routes/admin/index.js";
import auth from "./routes/auth.js";
import catalog from "./routes/catalog.js";

const PORT = Number(process.env.PORT) || 3001;
const isProduction = process.env.NODE_ENV === "production";

let sessionSecret = process.env.SESSION_SECRET;
if (!sessionSecret) {
  if (isProduction) throw new Error("SESSION_SECRET must be set in production.");
  sessionSecret = crypto.randomBytes(32).toString("hex");
  console.warn("[session] SESSION_SECRET not set: using a random one (everyone is logged out on restart).");
}

const app = express();
if (isProduction) app.set("trust proxy", 1);

app.use(express.json());
app.use(
  session({
    name: "sid",
    secret: sessionSecret,
    resave: false,
    saveUninitialized: false,
    // The default in-memory store is fine for development only.
    cookie: { httpOnly: true, sameSite: "lax", secure: isProduction, maxAge: 8 * 60 * 60 * 1000 },
  }),
);

// Does not touch the database.
app.get("/api/health", (req, res) => res.json({ ok: true }));

app.use("/api/auth", auth);
app.use("/api/catalog", catalog);
app.use("/api/account", account);
app.use("/api/admin", admin);

app.use("/api", () => {
  throw notFound("No such API route.");
});
app.use(errorHandler);

app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));
