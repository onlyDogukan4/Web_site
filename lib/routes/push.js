import { corsHeaders } from '../db.js';
import { isAdmin } from '../auth.js';
import { pushKeys, validSub, listSubs, saveSub, dropSubs, sendPush } from '../push.js';

/** Yönetici cihazlarının bildirim kaydı. Yalnızca panele giriş yapan kullanır. */
export default async function handler(req, res) {
    corsHeaders(res); res.setHeader('Cache-Control', 'no-store');
    if (req.method === 'OPTIONS') return res.status(200).end();
    if (!isAdmin(req)) return res.status(401).json({ error: 'Yetkisiz' });
    try {
        if (req.method === 'GET') return res.status(200).json({ publicKey: (await pushKeys()).publicKey, devices: (await listSubs()).length });
        const b = (typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body) || {};
        if (req.method === 'DELETE') { await dropSubs([String(b.endpoint || '')]); return res.status(200).json({ success: true }); }
        if (req.method === 'POST') {
            if (!validSub(b.subscription)) return res.status(400).json({ error: 'Bu tarayıcı bildirimi desteklemiyor' });
            if (!(await saveSub(b.subscription, b.label))) return res.status(500).json({ error: 'Kaydedilemedi' });
            const sent = await sendPush({ title: 'Bildirimler açık', body: 'Yeni sipariş gelince bu cihaza haber vereceğiz.', tag: 'deneme' }, b.subscription.endpoint);
            return res.status(200).json({ success: true, sent });
        }
        return res.status(405).json({ error: 'Method not allowed' });
    } catch (e) { console.error('push route', e.message); return res.status(500).json({ error: 'Bildirim ayarı şu an yapılamadı' }); }
}
