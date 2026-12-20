import { readData, writeData, readDraft, writeDraft, DRAFT_KEYS, corsHeaders } from '../db.js';
import { isAdmin } from '../auth.js';

const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
const live = async (k) => {
    const isArr = !['settings'].includes(k);
    const d = await readData(k, isArr ? [] : null);
    return isArr ? d : (Array.isArray(d) ? d[0] ?? null : d);
};

export default async function handler(req, res) {
    corsHeaders(res);
    res.setHeader('Cache-Control', 'no-store');
    if (req.method === 'OPTIONS') { res.status(200).end(); return; }
    if (!isAdmin(req)) return res.status(401).json({ error: 'Yetkisiz' });
    const pending = [];
    for (const k of DRAFT_KEYS) {
        const d = await readDraft(k);
        if (d !== null && !same(d, await live(k))) pending.push(k);
    }
    if (req.method === 'GET') return res.status(200).json({ pending });
    if (req.method === 'POST') {
        for (const k of pending) {
            if (!(await writeData(k, await readDraft(k)))) return res.status(500).json({ error: k + ' yayınlanamadı' });
        }
        await writeData('last-update', { time: new Date().toLocaleString('tr-TR', { timeZone: 'Europe/Istanbul' }) });
        return res.status(200).json({ success: true, published: pending });
    }
    return res.status(405).json({ error: 'Method not allowed' });
}
