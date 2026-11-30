#!/usr/bin/env node
/**
 * scripts/hash-password.mjs
 * ----------------------------------------------------------
 * Utility to generate a bcrypt hash of an admin password.
 * Usage:
 *   node scripts/hash-password.mjs YourStrongPassword
 *
 * Then paste the output into CMS_ADMIN_PASSWORD_HASH in server/.env
 */
// bcryptjs lives in server/node_modules — resolve from there
import { createRequire } from "module";
import { fileURLToPath } from "url";
import { join, dirname } from "path";
const __dirname = dirname(fileURLToPath(import.meta.url));
const require = createRequire(join(__dirname, "../server/package.json"));
const bcrypt = require("bcryptjs");

const password = process.argv[2];
if (!password) {
  console.error("Usage: node scripts/hash-password.mjs <password>");
  process.exit(1);
}
if (password.length < 12) {
  console.warn(
    "Warning: password is shorter than 12 characters. Use a stronger password in production.",
  );
}

const hash = bcrypt.hashSync(password, 12);
console.log("\nBcrypt hash (copy this into CMS_ADMIN_PASSWORD_HASH):\n");
console.log(hash);
console.log();
