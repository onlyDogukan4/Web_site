import { loadImage, getFile } from '../db.js';

export default async function handler(req, res) {
    const f = String(req.query?.f || '');
    if (/^[a-f0-9]{24}$/.test(f)) {
        const d = await getFile(f); if (!d) return res.status(404).end();
        res.setHeader('Content-Type', d.type); res.setHeader('Cache-Control', 'private, max-age=86400'); res.setHeader('X-Content-Type-Options', 'nosniff'); res.setHeader('X-Robots-Tag', 'noindex');
        if (d.type === 'application/pdf' || req.query?.dl) res.setHeader('Content-Disposition', `attachment; filename="tasarim-${f.slice(0, 6)}.${{ 'application/pdf': 'pdf', 'image/png': 'png', 'image/webp': 'webp' }[d.type] || 'jpg'}"`);
        return res.status(200).end(Buffer.from(d.b64, 'base64'));
    }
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
