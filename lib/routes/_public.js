import crypto from 'crypto';
import { readData, writeData, readDraft, writeDraft, saveImage, corsHeaders } from '../db.js';
import { isAdmin } from '../auth.js';

/** data:image/... metinlerini ayrı kaydedip /api/img?h=... adresine çevirir (sayfa hafifler). */
export async function externalizeImages(node) {
    if (typeof node === 'string') {
        if (/^data:image\/(jpeg|png|webp);base64,/.test(node) && node.length > 2000) {
            const h = crypto.createHash('sha256').update(node).digest('hex').slice(0, 24);
            if (!(await saveImage(h, node))) throw new Error('Görsel kaydedilemedi (veritabanı bağlantısını kontrol edin)');
            return '/api/img?h=' + h;
        }
        return node;
    }
    if (Array.isArray(node)) { for (let i = 0; i < node.length; i++) node[i] = await externalizeImages(node[i]); return node; }
    if (node && typeof node === 'object') { for (const k of Object.keys(node)) node[k] = await externalizeImages(node[k]); }
    return node;
}

const unwrap = (fallback, data) => Array.isArray(fallback) ? (Array.isArray(data) ? data : fallback) : (Array.isArray(data) ? (data[0] || fallback) : (data || fallback));

/** Herkes okur; sadece admin yazar. ?draft=1 → taslak (admin). */
export function publicReadAdminWrite(key, fallback) {
    return async function handler(req, res) {
        corsHeaders(res);
        if (req.method === 'OPTIONS') { res.status(200).end(); return; }
        const draft = req.query?.draft === '1';
        if (req.method === 'GET') {
            let data = null;
            if (draft) {
                if (!isAdmin(req)) return res.status(401).json({ error: 'Yetkisiz' });
                data = await readDraft(key);
            }
            if (data === null || data === undefined) data = unwrap(fallback, await readData(key, fallback));
            if (Array.isArray(fallback) && key === 'products' && data.length === 0) data = fallback;
            res.setHeader('Cache-Control', draft ? 'no-store' : 'public, s-maxage=30, stale-while-revalidate=300');
            return res.status(200).json(data);
        }
        if (req.method === 'POST' || req.method === 'PUT') {
            if (!isAdmin(req)) return res.status(401).json({ error: 'Yetkisiz' });
            let body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
            const okShape = Array.isArray(fallback) ? Array.isArray(body) : (body && typeof body === 'object' && !Array.isArray(body));
            if (!okShape) return res.status(400).json({ error: 'Geçersiz veri' });
            if (JSON.stringify(body).length > 4000000) return res.status(413).json({ error: 'Çok büyük (görselleri küçültün)' });
            try { body = await externalizeImages(body); } catch (e) { return res.status(500).json({ error: e.message }); }
            const ok = draft ? await writeDraft(key, body) : await writeData(key, body);
            return res.status(ok ? 200 : 500).json(ok ? { success: true, saved: true } : { error: 'Veritabanına yazılamadı (MONGODB_URI / Atlas erişim izni?)' });
        }
        return res.status(405).json({ error: 'Method not allowed' });
    };
}
