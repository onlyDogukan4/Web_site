import { readData, readDataStrict, writeData, withLock, corsHeaders } from '../db.js';
import { storeLogos, orderExtras } from '../order-extras.js';
import { normalizeOrders, upsertOrder } from '../orders.js';
import { isAdmin, rateLimit, notify } from '../auth.js';
import { cargoInfo } from '../cargo.js';
import { sizeLabel, CUP_SIZES, QTY_QUOTE } from '../cups.js';
import { priceCart } from '../pricing.js';
import { FALLBACK as DEFAULT_PRODUCTS } from './products.js';

const clean = (s, n) => String(s ?? '').replace(/[<>]/g, '').trim().slice(0, n);
const newId = () => 'ASM-' + Date.now().toString(36).toUpperCase().slice(-5) + Math.random().toString(36).slice(2, 5).toUpperCase();
const PAY = ['havale', 'kapida'];
const STATUSES = ['teklif', 'onay-bekliyor', 'alindi', 'hazirlaniyor', 'kargoda', 'teslim', 'odeme-alindi'];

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
                status: o.status, lastUpdate: o.lastUpdate, items: o.items, estimatedDelivery: o.estimatedDelivery, totalPrice: o.totalPrice, cargo: cargoInfo(o.cargo),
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
        const { orderId, status, paid, estimatedDelivery, cargo } = req.body || {};
        const out = await withLock('orders', async () => {
        const orders = await readDataStrict('orders', []);
        const o = orders.find((x) => x.orderId === orderId);
        if (!o) return null;
        if (STATUSES.includes(status)) o.status = status;
        if (typeof paid === 'boolean') { o.paid = paid; o.paymentReceivedAt = paid ? new Date().toISOString() : undefined; }
        if (typeof estimatedDelivery === 'string') o.estimatedDelivery = clean(estimatedDelivery, 30);
        if (cargo && typeof cargo === 'object') {
            const c = cargoInfo(cargo); o.cargo = c ? { company: c.company, no: c.no } : null;
            if (c && o.status !== 'teslim') o.status = 'kargoda';   // numara girildiyse kargoya verilmiştir
        }
        o.lastUpdate = new Date().toISOString();
        return writeData('orders', orders);
        });
        if (out === null) return res.status(404).json({ error: 'Sipariş yok' });
        return res.status(out ? 200 : 500).json({ success: out });
    }

    if ((req.method === 'PUT' || req.method === 'POST') && admin) {   // admin: tam liste ya da tek manuel sipariş
        const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
        if (Array.isArray(body?.orders) && Array.isArray(body.known)) {   // panel: açıkken gelen yeni siparişler silinmesin
            const known = new Set(body.known.map(String));
            const n = await withLock('orders', async () => {
                const fresh = (await readDataStrict('orders', [])).filter((o) => !known.has(String(o.orderId)));
                const merged = normalizeOrders([...body.orders, ...fresh], { includeRejected: false });
                return (await writeData('orders', merged)) ? merged.length : -1;
            });
            return res.status(n >= 0 ? 200 : 500).json({ success: n >= 0, count: n });
        }
        if (Array.isArray(body)) {
            const cleaned = normalizeOrders(body, { includeRejected: false });
            const ok = await writeData('orders', cleaned);
            return res.status(ok ? 200 : 500).json({ success: ok, count: cleaned.length });
        }
        if (body && body.orderId) {
            const merged = await withLock('orders', async () => { const m = upsertOrder(await readDataStrict('orders', []), body); return (await writeData('orders', m)) ? m : null; });
            return res.status(merged ? 200 : 500).json({ success: !!merged, count: merged?.length || 0 });
        }
        return res.status(400).json({ error: 'Geçersiz sipariş verisi' });
    }

    // Müşteri: havale / kapıda ödeme / WhatsApp siparişi — fiyatlar sunucuda yeniden hesaplanır
    if (req.method === 'POST') {
        if (!rateLimit(req, 'order', 5, 60000)) return res.status(429).json({ error: 'Çok fazla sipariş denemesi' });
        const b = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
        if (b.quote === true) return createQuote(b, res);
        const name = clean(b.customer?.name, 80), phone = clean(b.customer?.phone, 20), address = clean(b.customer?.address, 300);
        if (!name || !/^[0-9+\s()-]{10,20}$/.test(phone) || address.length < 10) return res.status(400).json({ error: 'Müşteri bilgileri eksik/geçersiz' });
        let priced;
        try { priced = priceCart(b.items, await loadPricingData()); } catch (e) { return res.status(400).json({ error: e.message }); }
        await storeLogos(priced.priced);
        const order = {
            orderId: newId(), customerName: name, customerPhone: phone, customerAddress: address,
            items: priced.lines.map((l) => `${l.quantity}× ${l.name}`).join(', '),
            totalPrice: priced.grandTotal.toFixed(2), shipping: priced.shipping, cartData: priced.priced,
            ...orderExtras(priced.priced),
            status: 'alindi', paid: false, paymentMethod: PAY.includes(b.payment) ? b.payment : 'havale',
            lastUpdate: new Date().toISOString(), estimatedDelivery: 'Bilgi Bekleniyor',
        };
        const ok = await withLock('orders', async () => writeData('orders', upsertOrder(await readDataStrict('orders', []), order))).catch((e) => { console.error('sipariş yazılamadı', e.message); return false; });
        if (!ok) return res.status(500).json({ error: 'Sipariş kaydedilemedi, lütfen tekrar deneyin' });
        await notify('🛒 Yeni sipariş ' + order.orderId, `₺${Number(order.totalPrice).toLocaleString('tr-TR')} · ${order.items}`.slice(0, 180));
        return res.status(200).json({ success: true, orderId: order.orderId, total: priced.grandTotal, items: order.items });
    }
    return res.status(405).json({ error: 'Method not allowed' });
}

/** 100.000 adet ve üstü için teklif isteği: sipariş listesine "teklif" durumuyla düşer, tutar içermez. */
async function createQuote(b, res) {
    const phone = clean(b.customer?.phone, 20), it = b.item || {};
    if (!/^[0-9+\s()-]{10,20}$/.test(phone)) return res.status(400).json({ error: 'Cep telefonunuzu yazın' });
    const con = (await readData('concepts', [])).find((c) => String(c.id) === String(it.conceptId)), [, size, lid] = String(it.variantKey || '').match(/^(.+)-(lid|nolid)$/) || [];
    if (!con || !CUP_SIZES.some((z) => z.id === size)) return res.status(400).json({ error: 'Bardak seçimi okunamadı, sayfayı yenileyin' });
    const [item] = await storeLogos([{
        id: `concept-${con.id}-teklif`, isConcept: true, conceptId: con.id, variantKey: `${size}-${lid}`, quantity: QTY_QUOTE, price: 0,
        name: `${clean(con.name, 60)} (${sizeLabel(size)}, ${lid === 'lid' ? 'kapaklı' : 'kapaksız'})`, note: clean(it.note, 500), logo: it.logo, logoName: clean(it.logoName, 80),
        sides: Number(it.sides) === 2 ? 2 : 1, logoSize: ['s', 'm', 'l'].includes(it.logoSize) ? it.logoSize : 'm',
    }]);
    const order = {
        orderId: newId(), customerName: clean(b.customer?.name, 80) || 'Teklif isteyen müşteri', customerPhone: phone, customerAddress: '', items: `100.000+ adet ${item.name}`,
        totalPrice: '0', shipping: 0, cartData: [item], ...orderExtras([item]), status: 'teklif', paid: false, paymentMethod: 'teklif', lastUpdate: new Date().toISOString(), estimatedDelivery: 'Teklif hazırlanıyor',
    };
    const ok = await withLock('orders', async () => writeData('orders', upsertOrder(await readDataStrict('orders', []), order))).catch(() => false);
    if (!ok) return res.status(500).json({ error: 'Gönderilemedi, lütfen tekrar deneyin' });
    await notify('📋 Özel teklif isteği ' + order.orderId, order.items);
    return res.status(200).json({ success: true, orderId: order.orderId });
}
