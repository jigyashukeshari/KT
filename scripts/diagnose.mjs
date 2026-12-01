import { MongoClient } from 'mongodb';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const envLines = readFileSync(join(__dirname, '../.env'), 'utf8').split('\n');
for (const l of envLines) {
  const t = l.trim();
  if (!t || t.startsWith('#')) continue;
  const i = t.indexOf('=');
  if (i < 0) continue;
  const k = t.slice(0, i).trim();
  const v = t.slice(i + 1).trim().replace(/\s+\/\/.*$/, '');
  if (k && !process.env[k]) process.env[k] = v;
}

const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();
const db = client.db(process.env.MONGODB_DB_NAME || 'keshari-travels');

const cols = await db.listCollections().toArray();
console.log('\n=== COLLECTIONS ===');
console.log(cols.map(c => c.name).join(', '));

const mediaCount = await db.collection('media').countDocuments();
console.log('\n=== MEDIA COUNT:', mediaCount, '===');

if (mediaCount > 0) {
  const media = await db.collection('media').find({}).project({ _id: 1, fileType: 1, isActive: 1, secureUrl: 1 }).limit(3).toArray();
  console.log('Sample media:', JSON.stringify(media, null, 2));
}

const adminCount = await db.collection('admins').countDocuments();
console.log('\n=== ADMINS COUNT:', adminCount, '===');
const admin = await db.collection('admins').findOne({}, { projection: { email: 1, username: 1, role: 1, loginAttempts: 1, lockoutUntil: 1, isActive: 1 } });
console.log('Admin:', JSON.stringify(admin, null, 2));

await client.close();
