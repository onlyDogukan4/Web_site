import crypto from 'crypto';
import { putFile, corsHeaders } from '../db.js';
import { rateLimit } from '../auth.js';

const TYPES = { 'image/png': '89504e47', 'image/jpeg': 'ffd8ff', 'image/webp': '52494646', 'application/pdf': '25504446' };
const MAX = 3 * 1024 * 1024;

/** Müşterinin logosu / PDF tasarımı. Siparişe bağlanmayan dosya 45 gün sonra kendiliğinden silinir. */
export default async function handler(req, res) {
    corsHeaders(res); res.setHeader('Cache-Control', 'no-store');
    if (req.method === 'OPTIONS') { res.status(200).end(); return; }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    if (!rateLimit(req, 'upload', 12, 10 * 60000)) return res.status(429).json({ error: 'Çok fazla dosya yüklendi, biraz sonra tekrar deneyin.' });
    const m = String(req.body?.data || '').match(/^data:([a-z]+\/[a-z]+);base64,([A-Za-z0-9+/=]+)$/);
    if (!m || !TYPES[m[1]]) return res.status(400).json({ error: 'PNG, JPG veya PDF yükleyin.' });
    const buf = Buffer.from(m[2], 'base64');
    if (buf.length > MAX) return res.status(413).json({ error: 'Dosya en fazla 3 MB olabilir.' });
    if (!buf.subarray(0, 8).toString('hex').startsWith(TYPES[m[1]])) return res.status(400).json({ error: 'Dosya bozuk görünüyor, başka bir dosya deneyin.' });
    const id = crypto.randomBytes(12).toString('hex');
    if (!(await putFile(id, m[1], m[2]))) return res.status(500).json({ error: 'Dosya kaydedilemedi, lütfen tekrar deneyin.' });
    return res.status(200).json({ url: '/api/img?f=' + id, pdf: m[1] === 'application/pdf' });
}
