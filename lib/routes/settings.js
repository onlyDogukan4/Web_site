import { readData, writeData, corsHeaders } from '../db.js';
import { isAdmin } from '../auth.js';
import { publicReadAdminWrite } from './_public.js';

const settingsRoute = publicReadAdminWrite('settings', { minOrder: 500, freeShipping: 1000 });

const isCardPaymentReady = () =>
    process.env.PAYTR_MOCK === 'true' || !!(process.env.PAYTR_MERCHANT_ID && process.env.PAYTR_MERCHANT_KEY && process.env.PAYTR_MERCHANT_SALT);

export default async function handler(req, res) {
    // ?type=last-update → son güncelleme zamanı (okuma herkese açık, yazma admin)
    if (req.query?.type === 'last-update') {
        corsHeaders(res);
        const fallback = { time: 'Henüz güncellenmedi' };
        if (req.method === 'GET') {
            const d = await readData('last-update', fallback);
            return res.status(200).json(Array.isArray(d) ? d[0] || fallback : d || fallback);
        }
        if (req.method === 'POST') {
            if (!isAdmin(req)) return res.status(401).json({ error: 'Yetkisiz' });
            const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
            return res.status(200).json({ success: true, saved: await writeData('last-update', body) });
        }
        return res.status(405).json({ error: 'Method not allowed' });
    }
    if (req.method === 'GET') {   // sepet, kart düğmesini yalnızca PayTR kuruluysa gösterir
        const json = res.json.bind(res);
        res.json = (d) => json(d && !d.error ? { ...d, cardPayment: isCardPaymentReady() } : d);
    } else if (req.body && typeof req.body === 'object') delete req.body.cardPayment;
    return settingsRoute(req, res);
}
