// Loads backend/postgres.env into process.env before anything else runs.
// It holds PGHOST, PGDATABASE, PGUSER, PGPASSWORD and PGSSLMODE, which the
// `pg` driver reads on its own. It may also set PORT and SESSION_SECRET.
// The file is git-ignored (backend/.gitignore); never commit it.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const envFile = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "postgres.env");

if (fs.existsSync(envFile)) {
  process.loadEnvFile(envFile);
} else {
  console.warn(`[env] ${envFile} not found: database calls will fail.`);
}
