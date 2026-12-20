import { corsHeaders } from '../db.js';
import { checkPassword, makeToken, rateLimit } from '../auth.js';

export default async function handler(req, res) {
    corsHeaders(res);
    res.setHeader('Cache-Control', 'no-store');
    if (req.method === 'OPTIONS') { res.status(200).end(); return; }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    if (!process.env.ADMIN_PASSWORD) return res.status(500).json({ error: 'ADMIN_PASSWORD ayarlanmamış (Vercel ortam değişkeni)' });
    if (!rateLimit(req, 'login', 5, 60000)) return res.status(429).json({ error: 'Çok fazla deneme, 1 dk bekleyin' });
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body;
    if (!checkPassword(body?.password)) return res.status(401).json({ error: 'Hatalı şifre' });
    return res.status(200).json({ token: makeToken() });
}
