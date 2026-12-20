import crypto from 'crypto';

// Admin şifresi ortam değişkeninde (ADMIN_PASSWORD) tutulur; istemciye gitmez.
export function makeToken() {
    const pw = process.env.ADMIN_PASSWORD;
    if (!pw) return null;
    return crypto.createHmac('sha256', pw).update('moderra-admin-v1').digest('hex');
}
function safeEq(a, b) {
    const x = Buffer.from(String(a)), y = Buffer.from(String(b));
    return x.length === y.length && crypto.timingSafeEqual(x, y);
}
export function checkPassword(pw) {
    const real = process.env.ADMIN_PASSWORD;
    return !!real && typeof pw === 'string' && safeEq(pw, real);
}
export function isAdmin(req) {
    const t = makeToken();
    const h = String(req.headers?.authorization || '').replace(/^Bearer\s+/i, '');
    return !!t && !!h && safeEq(h, t);
}
export function secretOk(req, envName, header) {
    const s = process.env[envName], got = String(req.headers?.[header] || '');
    return !!s && safeEq(got, s);
}
const hits = new Map();
export function rateLimit(req, key, max, windowMs) {
    const ip = String(req.headers?.['x-forwarded-for'] || req.socket?.remoteAddress || '?').split(',')[0].trim();
    const k = key + ':' + ip, now = Date.now();
    const arr = (hits.get(k) || []).filter((t) => now - t < windowMs);
    arr.push(now); hits.set(k, arr);
    if (hits.size > 5000) hits.clear();
    return arr.length <= max;
}
// Telefon + bilgisayar bildirimi (ntfy.sh). Sadece sipariş no/tutar gider; kişisel veri gönderilmez.
export async function notify(title, message, priority = 'default') {
    const topic = process.env.NTFY_TOPIC;
    if (!topic) return false;
    try {
        const r = await fetch(`https://ntfy.sh/${encodeURIComponent(topic)}`, {
            method: 'POST',
            headers: { Title: encodeURIComponent(title).replace(/%20/g, ' ').slice(0, 200), Priority: priority, Tags: 'moneybag' },
            body: message,
        });
        return r.ok;
    } catch { return false; }
}
