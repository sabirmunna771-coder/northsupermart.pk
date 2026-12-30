// Usage: npm run admin:hash -- "your-strong-password"
// Prints the ADMIN_PASSWORD_HASH value to paste into Vercel env vars.
import { randomBytes, scryptSync } from "node:crypto";
const password = process.argv[2];
if (!password || password.length < 8) {
  console.error('Usage: npm run admin:hash -- "your-strong-password" (min 8 characters)');
  process.exit(1);
}
const salt = randomBytes(16).toString("hex");
const hash = scryptSync(password, salt, 64).toString("hex");
console.log(`ADMIN_PASSWORD_HASH="${salt}:${hash}"`);
