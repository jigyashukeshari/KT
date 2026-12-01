/**
 * Script to unlock a locked admin account.
 * Usage: node scripts/unlock-admin.mjs
 */

import { MongoClient } from "mongodb";
import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));

// Manually parse .env
const envPath = join(__dirname, "../.env");
const envLines = readFileSync(envPath, "utf8").split("\n");
for (const line of envLines) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const idx = trimmed.indexOf("=");
  if (idx === -1) continue;
  const key = trimmed.slice(0, idx).trim();
  const val = trimmed.slice(idx + 1).trim().replace(/\s+\/\/.*$/, ""); // strip trailing inline comments only
  if (key && !process.env[key]) process.env[key] = val;
}

const uri = process.env.MONGODB_URI;
if (!uri) {
  console.error("MONGODB_URI is not set in .env");
  process.exit(1);
}

const email = process.env.ADMIN_EMAIL || "admin@kesharitravels.com";

async function unlockAdmin() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    console.log("Connected to MongoDB");

    const db = client.db(process.env.MONGODB_DB_NAME || "keshari-travels");
    const admins = db.collection("admins");

    const result = await admins.updateOne(
      { email: email.toLowerCase() },
      {
        $set: { loginAttempts: 0 },
        $unset: { lockoutUntil: "" },
      }
    );

    if (result.matchedCount === 0) {
      console.error(`No admin found with email: ${email}`);
    } else {
      console.log(`✅ Admin account unlocked successfully: ${email}`);
      console.log(`   Modified: ${result.modifiedCount} document(s)`);
    }
  } finally {
    await client.close();
  }
}

unlockAdmin().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
