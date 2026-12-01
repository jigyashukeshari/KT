/**
 * Script to reset admin password to match the current .env ADMIN_PASSWORD.
 * Usage: node scripts/reset-admin-password.mjs
 */

import { MongoClient } from "mongodb";
import { createHash } from "crypto";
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
  const val = trimmed.slice(idx + 1).trim().replace(/\s+\/\/.*$/, "");
  if (key && !process.env[key]) process.env[key] = val;
}

// Import bcryptjs via dynamic require (CommonJS package)
import { createRequire } from "module";
const require = createRequire(import.meta.url);
const bcrypt = require("bcryptjs");

const uri = process.env.MONGODB_URI;
const adminEmail = process.env.ADMIN_EMAIL || "admin@kesharitravels.com";
const newPassword = process.env.ADMIN_PASSWORD || "Admin@123456";

if (!uri) {
  console.error("MONGODB_URI is not set in .env");
  process.exit(1);
}

async function resetPassword() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    console.log("Connected to MongoDB");

    const db = client.db(process.env.MONGODB_DB_NAME || "keshari-travels");
    const admins = db.collection("admins");

    // Check current admin state
    const admin = await admins.findOne({ email: adminEmail.toLowerCase() });
    if (!admin) {
      console.error(`No admin found with email: ${adminEmail}`);
      console.log("Tip: Call POST /api/auth/init to create first admin.");
      process.exit(1);
    }

    console.log("Admin found:", {
      username: admin.username,
      email: admin.email,
      isActive: admin.isActive,
      loginAttempts: admin.loginAttempts,
      lockoutUntil: admin.lockoutUntil ?? "none",
    });

    // Hash the new password
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    // Update password + reset any lockout
    const result = await admins.updateOne(
      { email: adminEmail.toLowerCase() },
      {
        $set: {
          passwordHash,
          loginAttempts: 0,
          isActive: true,
        },
        $unset: { lockoutUntil: "" },
      }
    );

    console.log(`\n✅ Password reset successfully!`);
    console.log(`   Email   : ${adminEmail}`);
    console.log(`   Password: ${newPassword}`);
    console.log(`   Modified: ${result.modifiedCount} document(s)`);
  } finally {
    await client.close();
  }
}

resetPassword().catch((err) => {
  console.error("Error:", err.message);
  process.exit(1);
});
