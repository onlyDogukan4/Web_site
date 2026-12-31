import { readData, writeData, corsHeaders } from '../db.js';
import { normalizeOrders, upsertOrder } from '../orders.js';
import { isAdmin, rateLimit, notify } from '../auth.js';
import { priceCart } from '../pricing.js';
import { FALLBACK as DEFAULT_PRODUCTS } from './products.js';

const clean = (s, n) => String(s ?? '').replace(/[<>]/g, '').trim().slice(0, n);
const newId = () => 'ASM-' + Date.now().toString(36).toUpperCase().slice(-5) + Math.random().toString(36).slice(2, 5).toUpperCase();
const PAY = ['havale', 'kapida'];
const STATUSES = ['onay-bekliyor', 'alindi', 'hazirlaniyor', 'kargoda', 'teslim', 'odeme-alindi'];

export async function loadPricingData() {
    const [products, packages, concepts, campaigns, st] = await Promise.all(
        ['products', 'packages', 'concepts', 'campaigns', 'settings'].map((k) => readData(k, k === 'products' ? DEFAULT_PRODUCTS : []))
    );
    const settings = Array.isArray(st) ? st[0] || {} : st || {};
    return { products, packages, concepts, campaigns, settings };
}

export default async function handler(req, res) {
    corsHeaders(res);
    res.setHeader('Cache-Control', 'no-store');
    if (req.method === 'OPTIONS') { res.status(200).end(); return; }
    const admin = isAdmin(req);

    if (req.method === 'GET') {
        const id = clean(req.query?.id, 40).toUpperCase();
        if (id) {   // herkese açık takip: tek sipariş, kısıtlı alanlar, maskeli isim
            if (!rateLimit(req, 'track', 30, 60000)) return res.status(429).json({ error: 'Çok fazla sorgu' });
            const o = normalizeOrders(await readData('orders', []), { includeRejected: true }).find((x) => String(x.orderId).toUpperCase() === id);
            if (!o) return res.status(404).json({ error: 'Bulunamadı' });
            const nm = String(o.customerName || '').trim().split(/\s+/).filter(Boolean);
            return res.status(200).json({
                orderId: o.orderId, customerName: nm.map((w, i) => (i === 0 ? w : w[0] + '***')).join(' '),
                status: o.status, lastUpdate: o.lastUpdate, items: o.items, estimatedDelivery: o.estimatedDelivery, totalPrice: o.totalPrice,
            });
        }
        if (!admin) return res.status(401).json({ error: 'Yetkisiz' });
        const raw = await readData('orders', []);
        const cleaned = normalizeOrders(raw);
        if (cleaned.length !== raw.length) await writeData('orders', cleaned);
        return res.status(200).json(cleaned);
    }

    if (req.method === 'PATCH') {   // admin / mobil uygulama: tek sipariş güncelle
        if (!admin) return res.status(401).json({ error: 'Yetkisiz' });
        const { orderId, status, paid, estimatedDelivery } = req.body || {};
        const orders = await readData('orders', []);
        const o = orders.find((x) => x.orderId === orderId);
        if (!o) return res.status(404).json({ error: 'Sipariş yok' });
        if (STATUSES.includes(status)) o.status = status;
        if (typeof paid === 'boolean') { o.paid = paid; o.paymentReceivedAt = paid ? new Date().toISOString() : undefined; }
        if (typeof estimatedDelivery === 'string') o.estimatedDelivery = clean(estimatedDelivery, 30);
        o.lastUpdate = new Date().toISOString();
        const ok = await writeData('orders', orders);
        return res.status(ok ? 200 : 500).json({ success: ok });
    }

    if ((req.method === 'PUT' || req.method === 'POST') && admin) {   // admin: tam liste ya da tek manuel sipariş
        const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
        if (Array.isArray(body)) {
            const cleaned = normalizeOrders(body, { includeRejected: false });
            const ok = await writeData('orders', cleaned);
            return res.status(ok ? 200 : 500).json({ success: ok, count: cleaned.length });
        }
        if (body && body.orderId) {
            const merged = upsertOrder(await readData('orders', []), body);
            const ok = await writeData('orders', merged);
            return res.status(ok ? 200 : 500).json({ success: ok, count: merged.length });
        }
        return res.status(400).json({ error: 'Geçersiz sipariş verisi' });
    }

    // Müşteri: havale / kapıda ödeme / WhatsApp siparişi — fiyatlar sunucuda yeniden hesaplanır
    if (req.method === 'POST') {
        if (!rateLimit(req, 'order', 5, 60000)) return res.status(429).json({ error: 'Çok fazla sipariş denemesi' });
        const b = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
        const name = clean(b.customer?.name, 80), phone = clean(b.customer?.phone, 20), address = clean(b.customer?.address, 300);
        if (!name || !/^[0-9+\s()-]{10,20}$/.test(phone) || address.length < 10) return res.status(400).json({ error: 'Müşteri bilgileri eksik/geçersiz' });
        let priced;
        try { priced = priceCart(b.items, await loadPricingData()); } catch (e) { return res.status(400).json({ error: e.message }); }
        const order = {
            orderId: newId(), customerName: name, customerPhone: phone, customerAddress: address,
            items: priced.lines.map((l) => `${l.quantity}× ${l.name}`).join(', '),
            totalPrice: priced.grandTotal.toFixed(2), shipping: priced.shipping, cartData: priced.priced,
            status: 'alindi', paid: false, paymentMethod: PAY.includes(b.payment) ? b.payment : 'havale',
            lastUpdate: new Date().toISOString(), estimatedDelivery: 'Bilgi Bekleniyor',
        };
        const ok = await writeData('orders', upsertOrder(await readData('orders', []), order));
        if (!ok) return res.status(500).json({ error: 'Sipariş kaydedilemedi' });
        await notify('🛒 Yeni sipariş ' + order.orderId, `Tutar: ₺${order.totalPrice} | Ödeme: ${order.paymentMethod}`);
        return res.status(200).json({ success: true, orderId: order.orderId, total: priced.grandTotal });
    }
    return res.status(405).json({ error: 'Method not allowed' });
}
