import crypto from 'node:crypto';
import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3';

export function context(req, res) {
  const config = JSON.parse(process.env.UPLOADER_CONFIG || '{}');
  const token = (req.headers.authorization || '').replace(/^Bearer /, '');
  const hash = crypto.createHash('sha256').update(token).digest('hex');
  if (!token || hash !== config.linkHash) {
    res.status(403).json({ error: 'This link is invalid.' });
    return null;
  }
  const client = new S3Client({
    region: 'auto',
    endpoint: `https://${config.account}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: config.id, secretAccessKey: config.secret }
  });
  return { client, bucket: config.bucket };
}

export async function readJson(storage, key, fallback) {
  try {
    const object = await storage.client.send(new GetObjectCommand({ Bucket: storage.bucket, Key: key }));
    return JSON.parse(await object.Body.transformToString());
  } catch (error) {
    if (error.$metadata?.httpStatusCode === 404 || error.name === 'NoSuchKey') return fallback;
    throw error;
  }
}

export async function writeJson(storage, key, value) {
  await storage.client.send(new PutObjectCommand({
    Bucket: storage.bucket, Key: key, Body: JSON.stringify(value),
    ContentType: 'application/json'
  }));
}
