import { describe, it, expect } from 'vitest';
import { conceptVariant } from '../../lib/cups.js';
import { priceCart } from '../../lib/pricing.js';

const concepts = [{ id: 'dugun', name: 'Düğün', price: 18, published: true, variations: { '7oz-nolid': { price: 22, stock: 150 }, '12oz-lid': { price: 30, stock: 0 } } }];
const item = (o) => ({ id: 'concept-dugun-1', conceptId: 'dugun', isConcept: true, quantity: 1000, ...o });

describe('özel tasarım bardak fiyatı', () => {
    it('6.5 oz fiyatı girilmemişse 7 oz fiyatını kullanır', () => expect(conceptVariant(concepts[0], '6.5oz', 'nolid').price).toBe(22));
    it('panelde girilen 6.5 oz fiyatı öncelikli', () => expect(conceptVariant({ ...concepts[0], variations: { '6.5oz-nolid': { price: 20 } } }, '6.5oz', 'nolid').price).toBe(20));
    it('istemcinin gönderdiği düşük fiyat yok sayılır', () => expect(priceCart([item({ variantKey: '7oz-nolid', price: 1 })], { concepts }).productTotal).toBe(22000));
    it('stokta olmayan boy reddedilir', () => expect(() => priceCart([item({ variantKey: '12oz-lid' })], { concepts })).toThrow(/stokta yok/));
    it('bilinmeyen boy reddedilir', () => expect(() => priceCart([item({ variantKey: '99oz-lid' })], { concepts })).toThrow());
    it('kapaklı fiyat bardak fiyatının 1,7 katıdır', () => expect(conceptVariant(concepts[0], '7oz', 'lid').price).toBe(37.4));
    it("1.000'in katı olmayan ve 100.000 adet reddedilir", () => {
        for (const quantity of [100, 1500, 100000]) expect(() => priceCart([item({ variantKey: '7oz-nolid', quantity })], { concepts })).toThrow();
        expect(priceCart([item({ variantKey: '7oz-nolid', quantity: 20000 })], { concepts }).productTotal).toBe(440000);
    });
});
