import webpush from 'web-push';
import { readDataStrict, writeData, withLock } from './db.js';

// Telefona ve bilgisayara anlık bildirim (Web Push). Anahtar ilk kullanımda üretilir ve yalnızca veritabanında durur.
const SUBJECT = 'https://github.com/onlyDogukan4/Web_site';

export async function pushKeys() {
    const k = await readDataStrict('push_keys', null);
    if (k?.publicKey && k?.privateKey) return k;
    return withLock('push', async () => {
        const again = await readDataStrict('push_keys', null); if (again?.publicKey) return again;
        const fresh = webpush.generateVAPIDKeys();
        if (!(await writeData('push_keys', fresh))) throw new Error('Bildirim anahtarı kaydedilemedi');
        return fresh;
    });
}
const HOSTS = /(^|\.)(googleapis\.com|push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/;
export function validSub(s) {
    try { const u = new URL(s.endpoint); return u.protocol === 'https:' && HOSTS.test(u.hostname) && typeof s.keys?.p256dh === 'string' && typeof s.keys?.auth === 'string'; } catch { return false; }
}
export const listSubs = async () => { const l = await readDataStrict('push_subs', []); return Array.isArray(l) ? l : []; };
export const saveSub = (sub, label) => withLock('push', async () => {
    const l = (await listSubs()).filter((x) => x.endpoint !== sub.endpoint);
    l.push({ endpoint: sub.endpoint, keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth }, label: String(label || '').slice(0, 60), at: new Date().toISOString() });
    return writeData('push_subs', l.slice(-20));
});
export const dropSubs = (ends) => withLock('push', async () => writeData('push_subs', (await listSubs()).filter((x) => !ends.includes(x.endpoint))));

/** Kayıtlı bütün cihazlara gönderir. @returns ulaşan cihaz sayısı */
export async function sendPush({ title, body, url = '/app', tag }, only) {
    const subs = (await listSubs()).filter((x) => !only || x.endpoint === only); if (!subs.length) return 0;
    const k = await pushKeys(), dead = [];
    const res = await Promise.all(subs.map(async (s) => {
        try {
            await webpush.sendNotification({ endpoint: s.endpoint, keys: s.keys }, JSON.stringify({ title, body, url, tag }), { vapidDetails: { subject: SUBJECT, publicKey: k.publicKey, privateKey: k.privateKey }, TTL: 86400, urgency: 'high', timeout: 6000 });
            return 1;
        } catch (e) { if (e.statusCode === 404 || e.statusCode === 410) dead.push(s.endpoint); else console.error('push', e.statusCode || e.message); return 0; }
    }));
    if (dead.length) await dropSubs(dead).catch(() => {});
    return res.reduce((a, b) => a + b, 0);
}
