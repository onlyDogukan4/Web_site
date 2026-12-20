import { loadImage } from '../db.js';

export default async function handler(req, res) {
    const h = String(req.query?.h || '');
    if (!/^[a-f0-9]{24}$/.test(h)) return res.status(400).end();
    const d = await loadImage(h);
    const m = typeof d === 'string' && d.match(/^data:(image\/(?:jpeg|png|webp));base64,(.+)$/);
    if (!m) return res.status(404).end();
    res.setHeader('Content-Type', m[1]);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.status(200).end(Buffer.from(m[2], 'base64'));
}
