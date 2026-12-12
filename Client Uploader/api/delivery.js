import { context, readJson, writeJson } from './shared.js';

export default async function handler(req, res) {
  const storage = context(req, res);
  if (!storage) return;
  try {
    if (req.method === 'GET') return res.status(200).json({ fees: await readJson(storage, 'delivery/fees.json', {}) });
    if (req.method !== 'PUT') return res.status(405).end();
    const fees = req.body?.fees;
    if (!fees || typeof fees !== 'object' || Object.values(fees).some(v => !Number.isInteger(v) || v < 0)) {
      return res.status(400).json({ error: 'Enter a valid DZD amount for every wilaya.' });
    }
    await writeJson(storage, 'delivery/fees.json', fees);
    return res.status(200).json({ saved: true });
  } catch {
    return res.status(502).json({ error: 'Could not save delivery prices.' });
  }
}
