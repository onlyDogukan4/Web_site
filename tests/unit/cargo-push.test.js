import { describe, it, expect, vi } from 'vitest';
process.env.USE_MEMORY_DB = 'true';
const sent = vi.fn();
vi.mock('web-push', async (orig) => { const m = (await orig()).default; return { default: { generateVAPIDKeys: m.generateVAPIDKeys, sendNotification: (...a) => sent(...a) } }; });
import { resetMemoryDb } from '../../lib/db.js';
import { cargoInfo } from '../../lib/cargo.js';
import { validSub, saveSub, listSubs, sendPush } from '../../lib/push.js';
import { FALLBACK } from '../../lib/routes/products.js';
import { priceCart } from '../../lib/pricing.js';
const sub = (n) => ({ endpoint: `https://fcm.googleapis.com/fcm/send/${n}`, keys: { p256dh: 'a', auth: 'b' } });

describe('Kargo ve bildirim', () => {
    it('kargo bağlantısı üretir, eksik bilgide boş döner', () => {
        expect(cargoInfo({ company: 'yurtici', no: ' 123 456 ' })).toMatchObject({ no: '123456', label: 'Yurtiçi Kargo' });
        expect(cargoInfo({ company: 'x', no: '1' })).toBeNull(); expect(cargoInfo({ company: 'aras', no: '' })).toBeNull();
    });
    it('bilinmeyen bildirim adresini kabul etmez', () => { expect(validSub(sub(1))).toBe(true); expect(validSub({ ...sub(1), endpoint: 'https://evil.example/x' })).toBe(false); });
    it('bütün cihazlara gönderir, kapanan cihazı siler', async () => {
        resetMemoryDb(); await saveSub(sub(1)); await saveSub(sub(2)); await saveSub(sub(2));
        sent.mockImplementation(async (s) => { if (s.endpoint.endsWith('/1')) throw Object.assign(new Error('gone'), { statusCode: 410 }); });
        expect(await sendPush({ title: 't', body: 'b' })).toBe(1); expect((await listSubs()).map((x) => x.endpoint)).toEqual([sub(2).endpoint]);
    });
    it('istenen fiyatlar: 3000 bardak 1500 TL, karıştırıcı 50 TL, stokta olmayan satılmaz', () => {
        const d = { products: FALLBACK };
        expect(priceCart([{ id: '1', quantity: 3 }], d).productTotal).toBe(4500);
        expect(priceCart([{ id: '1', quantity: 1 }, { id: '3', quantity: 1 }], d).productTotal).toBe(1550);
        for (const id of ['2', '4', '5', '6']) expect(() => priceCart([{ id, quantity: 9 }], d)).toThrow(/stokta yok/);
    });
});
