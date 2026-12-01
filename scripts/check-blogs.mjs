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

const blogs = await db.collection('blogs').find({}).project({ title: 1, status: 1, slug: 1, publishedAt: 1, image: 1, createdAt: 1 }).toArray();
console.log('\n=== TOTAL BLOGS:', blogs.length, '===\n');
blogs.forEach(b => {
  console.log(`  title    : ${b.title}`);
  console.log(`  status   : ${b.status}`);
  console.log(`  slug     : ${b.slug}`);
  console.log(`  image    : ${b.image}`);
  console.log(`  publishedAt: ${b.publishedAt}`);
  console.log('  ---');
});

const published = blogs.filter(b => b.status === 'published');
console.log('\n=== PUBLISHED BLOGS:', published.length, '===');

await client.close();
