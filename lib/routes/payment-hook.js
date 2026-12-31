import { readDataStrict as readData, writeData, corsHeaders } from '../db.js';
import { secretOk, rateLimit, notify } from '../auth.js';

// Banka SMS'i yönlendiren uygulama buraya POST eder. Header: x-webhook-secret. Body: {text} veya {orderId, amount}
export default async function handler(req, res) {
    corsHeaders(res);
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    if (!rateLimit(req, 'hook', 30, 60000)) return res.status(429).json({ error: 'Çok fazla istek' });
    if (!secretOk(req, 'WEBHOOK_SECRET', 'x-webhook-secret')) return res.status(401).json({ error: 'Yetkisiz' });
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    const text = String(body.text || '');
    const orderId = String(body.orderId || (text.match(/(?:ASM|MOD)-[A-Z0-9]{6,10}/i) || [''])[0]).toUpperCase();
    let amount = Number(body.amount);
    if (!amount && text) {
        const m = text.match(/(\d{1,3}(?:\.\d{3})*(?:,\d{1,2})?|\d+(?:[.,]\d{1,2})?)\s*(?:TL|₺|TRY)/i);
        if (m) amount = Number(m[1].replace(/\./g, '').replace(',', '.'));
    }
    const orders = await readData('orders', []);
    let o = orderId && orders.find((x) => String(x.orderId).toUpperCase() === orderId);
    if (!o && amount > 0) {
        const c = orders.filter((x) => !x.paid && !x.paymentReceivedAt && Math.abs(Number(x.totalPrice) - amount) < 0.01);
        if (c.length === 1) o = c[0];
    }
    if (!o) { await notify('⚠️ Eşleşmeyen para girişi', `Tutar: ₺${amount || '?'} — hangi siparişe ait olduğu bulunamadı, bankayı kontrol edin.`, 'high'); return res.status(202).json({ matched: false }); }
    if (o.paid || o.paymentReceivedAt) return res.status(200).json({ matched: true, already: true });
    if (amount > 0 && Math.abs(Number(o.totalPrice) - amount) > 0.01) {
        await notify('⚠️ Tutar uyuşmuyor ' + o.orderId, `Beklenen ₺${o.totalPrice}, gelen ₺${amount}. Kontrol edin.`, 'high');
        return res.status(202).json({ matched: false, reason: 'amount' });
    }
    o.paid = true; o.paymentReceivedAt = new Date().toISOString(); if (o.status === 'alindi') o.status = 'hazirlaniyor'; o.lastUpdate = o.paymentReceivedAt;
    await writeData('orders', orders);
    await notify('💰 Ödeme geldi ' + o.orderId, `₺${Number(o.totalPrice).toFixed(2)} hesaba geçti. Siparişi hazırlayabilirsiniz.`, 'high');
    return res.status(200).json({ matched: true });
}
