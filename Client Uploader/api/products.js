import crypto from 'node:crypto';
import { context, readJson, writeJson } from './shared.js';

export default async function handler(req, res) {
  const storage = context(req, res);
  if (!storage) return;
  try {
    if (req.method === 'GET') {
      const index = await readJson(storage, 'products/index.json', []);
      return res.status(200).json({ products: index });
    }
    if (req.method !== 'POST') return res.status(405).end();
    const { name, priceDzd, images } = req.body || {};
    if (typeof name !== 'string' || !name.trim() || name.length > 120 ||
        !Number.isInteger(priceDzd) || priceDzd < 0 ||
        !Array.isArray(images) || !images.length ||
        images.some(key => typeof key !== 'string' || !/^photos\/[0-9a-f-]{36}\.(jpeg|png|webp)$/.test(key))) {
      return res.status(400).json({ error: 'Enter a name, price, and uploaded photos.' });
    }
    const product = { id: crypto.randomUUID(), name: name.trim(), priceDzd, images, createdAt: new Date().toISOString() };
    await writeJson(storage, `products/${product.id}.json`, product);
    const index = await readJson(storage, 'products/index.json', []);
    index.unshift({ id: product.id, name: product.name, priceDzd, photoCount: images.length, createdAt: product.createdAt });
    await writeJson(storage, 'products/index.json', index);
    return res.status(201).json({ product });
  } catch {
    return res.status(502).json({ error: 'Could not save. Please try again.' });
  }
}
