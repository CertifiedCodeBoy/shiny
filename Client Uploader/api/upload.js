import crypto from 'node:crypto';
import { PutObjectCommand } from '@aws-sdk/client-s3';
import { context } from './shared.js';

export const config = { api: { bodyParser: false } };

export default async function handler(req, res) {
  const storage = context(req, res);
  if (!storage) return;
  if (req.method !== 'POST') return res.status(405).end();
  const type = req.headers['content-type'];
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(type)) return res.status(400).json({ error: 'Choose a JPEG, PNG, or WebP photo.' });
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 4 * 1024 * 1024) return res.status(413).json({ error: 'Photo exceeds 4 MB.' });
    chunks.push(chunk);
  }
  const bytes = Buffer.concat(chunks);
  const valid = type === 'image/jpeg' ? bytes.subarray(0, 3).equals(Buffer.from([255,216,255])) :
    type === 'image/png' ? bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a','hex')) :
    bytes.toString('ascii',0,4) === 'RIFF' && bytes.toString('ascii',8,12) === 'WEBP';
  if (!valid) return res.status(400).json({ error: 'Invalid photo file.' });
  const ext = type.split('/')[1];
  const key = `photos/${crypto.randomUUID()}.${ext}`;
  try {
    await storage.client.send(new PutObjectCommand({ Bucket: storage.bucket, Key: key, Body: bytes, ContentType: type }));
    return res.status(200).json({ key });
  } catch {
    return res.status(502).json({ error: 'Photo upload failed. Please try again.' });
  }
}
