import { readData, writeData, withLock, corsHeaders } from '../db.js';
import { storeLogos, orderExtras } from '../order-extras.js';
import { priceCart } from '../pricing.js';
import { loadPricingData } from './orders.js';
import { rateLimit } from '../auth.js';
import {
    getPaytrConfig,
    getSiteUrl,
    isCardPaymentReady,
    amountToKurus,
    buildUserBasket,
    buildPaytrTokenHash,
    extractClientIp,
    isPaytrMockEnabled,
    createMockPaytrToken,
} from '../paytr.js';

export default async function handler(req, res) {
    corsHeaders(res);
    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    try {
        if (!rateLimit(req, 'paytr', 10, 60000)) return res.status(429).json({ error: 'Çok fazla deneme' });
        if (!isCardPaymentReady()) return res.status(503).json({ error: 'Kartla ödeme şu an kapalı, havale/EFT ile sipariş verebilirsiniz' });
        const { cart: clientCart, user } = req.body || {};

        if (!clientCart || !user) {
            return res.status(400).json({ error: 'Eksik parametre: cart, user gerekli' });
        }
        // GÜVENLİK: tutar ve fiyatlar istemciden alınmaz; sunucuda yeniden hesaplanır.
        let priced;
        try { priced = priceCart(clientCart, await loadPricingData()); } catch (e) { return res.status(400).json({ error: e.message }); }
        const cart = await storeLogos(priced.priced);
        const totalAmount = priced.grandTotal;

        const config = getPaytrConfig();
        const SITE_URL = getSiteUrl();

        const merchant_oid = 'ASM' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();

        const user_basket = buildUserBasket(cart);
        const payment_amount = amountToKurus(totalAmount);
        const user_ip = extractClientIp(req);

        const email = String(user.email || '').trim();
        if (!/^\S+@\S+\.\S+$/.test(email)) return res.status(400).json({ error: 'Kartla ödeme için geçerli bir e-posta gerekli' });
        const no_installment = '0';
        const max_installment = '12';
        const currency = 'TL';
        const test_mode = config.testMode;

        const paytr_token = buildPaytrTokenHash({
            merchantId: config.merchantId,
            userIp: user_ip,
            merchantOid: merchant_oid,
            email,
            paymentAmountKurus: payment_amount,
            userBasket: user_basket,
            noInstallment: no_installment,
            maxInstallment: max_installment,
            currency,
            testMode: test_mode,
            merchantKey: config.merchantKey,
            merchantSalt: config.merchantSalt,
        });

        const attemptData = {
            orderId: merchant_oid,
            customerName: String(user.name || 'Bilinmiyor').slice(0, 80),
            customerPhone: String(user.phone || '').slice(0, 20),
            customerAddress: String(user.address || '').slice(0, 300),
            customerEmail: email,
            items: cart.map((i) => `${i.quantity}× ${i.name}`).join(', '),
            totalPrice: totalAmount,
            paymentMethod: 'paytr',
            cartData: cart,
            ...orderExtras(cart),
            createdAt: new Date().toISOString(),
        };

        const dayAgo = Date.now() - 2 * 864e5;
        const okSaved = await withLock('attempts', async () => {
            const old = (await readData('payment_attempts', [])).filter((a) => a.orderId !== merchant_oid && !(new Date(a.createdAt).getTime() < dayAgo));
            return writeData('payment_attempts', [...old, attemptData]);
        });
        if (!okSaved) return res.status(500).json({ error: 'Ödeme başlatılamadı, lütfen tekrar deneyin' });

        if (isPaytrMockEnabled()) {
            return res.status(200).json({
                token: createMockPaytrToken(merchant_oid),
                orderId: merchant_oid,
                merchantId: config.merchantId,
                paymentAmount: parseFloat(totalAmount),
                mock: true,
            });
        }

        const params = new URLSearchParams({
            merchant_id: config.merchantId,
            user_ip,
            merchant_oid,
            email,
            payment_amount: String(payment_amount),
            paytr_token,
            user_basket,
            debug_on: test_mode === '1' ? '1' : '0',
            no_installment,
            max_installment,
            user_name: user.name || '',
            user_address: user.address || '',
            user_phone: user.phone || '',
            merchant_ok_url: `${SITE_URL}/odeme-basarili.html`,
            merchant_fail_url: `${SITE_URL}/odeme-hatasi.html`,
            timeout_limit: '30',
            currency,
            test_mode,
            lang: 'tr',
        });

        const paytrRes = await fetch('https://www.paytr.com/odeme/api/get-token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: params.toString(),
        });

        const data = await paytrRes.json();

        if (data.status === 'success') {
            return res.status(200).json({
                token: data.token,
                orderId: merchant_oid,
                merchantId: config.merchantId,
                paymentAmount: parseFloat(totalAmount),
            });
        }

        console.error('PayTR token hatası:', data);
        return res.status(400).json({ error: data.reason || 'PayTR token alınamadı', detail: data });
    } catch (e) {
        console.error('paytr-token handler hatası:', e);
        return res.status(500).json({ error: 'Sunucu hatası: ' + e.message });
    }
}
