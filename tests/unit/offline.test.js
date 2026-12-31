import { describe, it, expect } from 'vitest';
import { offlineAnswer, readCup } from '../../lib/offline-answers.js';
import { withExtraConcepts } from '../../lib/default-concepts.js';
import { FALLBACK } from '../../lib/default-products.js';
const four = ['dugun', 'yilbasi', 'dogum-gunu', 'ozel-tasarim'].map((id) => ({ id, name: { dugun: 'Düğün Konsept', yilbasi: 'Yılbaşı Konsept' }[id] || id, published: true, price: 20, base_image: id === 'ozel-tasarim' ? 'images/special.png' : 'images/x.png', variations: {} }));
const d = { products: FALLBACK, concepts: withExtraConcepts(four), settings: { minOrder: 500, freeShipping: 1000 } };
const ask = (t) => offlineAnswer(t, d);
describe('Yapay zekâ kapalıyken sohbet', () => {
    it('cümleden bardağı okur', () => {
        expect(readCup('5 bin adet 6.5 oz kapakli fuar bardagi', d.concepts)).toEqual({ size: '6.5oz', lid: 'lid', quantity: 5000, conceptId: 'fuar' });
        expect(readCup('2 koli', [])).toEqual({ quantity: 6000 }); expect(readCup('10.000 tane', [])).toEqual({ quantity: 10000 });
    });
    it('sık sorular yanıtsız kalmaz', () => { for (const t of ['Fiyatlar ne kadar?', 'kargo ücretli mi', 'nasıl ödeme yapacağım', 'iade var mı', 'en az kaç adet', 'hangi boylar var', 'logom yok', 'adresiniz nerede', 'kaç günde gelir', '8 oz stokta var mı', '150 bin adet istiyorum', 'Ürün fiyatlarınız ve kargo koşullarınız nedir?']) expect(ask(t), t).toBeTruthy(); });
    it('fiyatı mağaza verisiyle hesaplar', () => { const f = ask('6.5 oz kapaklı 3000 adet logolu bardak ne kadar').content; expect(f).toContain('₺102.000'); expect(f).toContain('1 koli'); });
    it('sipariş isteğinde bardağı başlatır', () => expect(ask('sanayi için 3000 bardak istiyorum').actions[0]).toEqual({ type: 'start_cup', data: { quantity: 3000, conceptId: 'sanayi' } }));
    it('konu dışını bilmediğini söyler', () => expect(ask('yarın hava nasıl')).toBeNull());
    it('panelde liste değiştiyse tema eklenmez', () => { expect(withExtraConcepts(four)).toHaveLength(10); expect(withExtraConcepts(four.slice(1))).toHaveLength(3); });
});
