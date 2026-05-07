#!/usr/bin/env node
// Usage: node scripts/hash-password.mjs '<your password>'
// Prints the sha256 hex digest. Set as ADMIN_PASSWORD_HASH.
import { createHash } from "node:crypto";

const pw = process.argv[2];
if (!pw) {
  console.error("Usage: node scripts/hash-password.mjs '<password>'");
  process.exit(1);
}
console.log(createHash("sha256").update(pw, "utf8").digest("hex"));
