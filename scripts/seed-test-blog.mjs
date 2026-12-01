/**
 * Deep diagnostic + create a test blog directly in MongoDB
 * Usage: node scripts/seed-test-blog.mjs
 */
import { MongoClient, ObjectId } from 'mongodb';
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

console.log('MONGODB_URI starts with:', process.env.MONGODB_URI?.slice(0, 30));
console.log('MONGODB_DB_NAME:', process.env.MONGODB_DB_NAME);

const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();
const db = client.db(process.env.MONGODB_DB_NAME || 'keshari-travels');

// --- Direct find on all key collections ---
const adminDocs  = await db.collection('admins').find({}).project({email:1,username:1,loginAttempts:1,lockoutUntil:1,isActive:1}).toArray();
const mediaDocs  = await db.collection('media').find({}).project({_id:1,fileType:1,isActive:1,secureUrl:1}).limit(5).toArray();
const blogDocs   = await db.collection('blogs').find({}).project({title:1,status:1,slug:1}).toArray();

console.log('\n=== ADMINS ===', adminDocs.length);
adminDocs.forEach(a => console.log(' ', JSON.stringify(a)));

console.log('\n=== MEDIA ===', mediaDocs.length);
mediaDocs.forEach(m => console.log(' ', JSON.stringify(m)));

console.log('\n=== BLOGS ===', blogDocs.length);
blogDocs.forEach(b => console.log(' ', JSON.stringify(b)));

// --- Insert a fake media + published blog for testing ---
console.log('\n--- Creating test media + blog for display testing ---');

// Fake media doc
const fakeMediaId = new ObjectId();
await db.collection('media').insertOne({
  _id: fakeMediaId,
  fileType: 'image',
  isActive: true,
  secureUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
  publicId: 'test-placeholder',
  originalName: 'test.jpg',
  mimeType: 'image/jpeg',
  size: 100000,
  width: 800,
  height: 600,
  createdAt: new Date(),
  updatedAt: new Date(),
});
console.log('✅ Test media created:', fakeMediaId.toString());

// Test blog doc
const now = new Date();
const blogResult = await db.collection('blogs').insertOne({
  title: 'Explore the Himalayas',
  slug: 'explore-the-himalayas',
  excerpt: 'Discover the breathtaking landscapes of the Himalayas and plan your perfect mountain getaway with our complete travel guide to this iconic region.',
  content: '<p>The Himalayas stretch across five countries and contain nine of the ten highest peaks on Earth. This is your guide to exploring them.</p>',
  image: fakeMediaId.toString(),
  category: 'Mountain Travel',
  tags: ['himalayas', 'trekking', 'india'],
  author: 'Admin',
  status: 'published',
  publishedAt: now,
  readingTime: '2 min read',
  viewCount: 0,
  isActive: true,
  metaTitle: 'Explore the Himalayas',
  metaDescription: 'Plan your Himalayan adventure with our complete guide.',
  metaKeywords: ['himalayas', 'travel'],
  createdAt: now,
  updatedAt: now,
});

console.log('✅ Test blog created:', blogResult.insertedId.toString());
console.log('\nRefresh /blogs to see the test blog.');

await client.close();
