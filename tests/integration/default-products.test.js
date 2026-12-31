import { describe, it, expect } from 'vitest';

process.env.USE_MEMORY_DB = 'true';

describe('Varsayılan ürünler', () => {
    it('veritabanında ürün yokken sitede görünen ürün sipariş edilebilir', async () => {
        const { resetMemoryDb } = await import('../../lib/db.js');
        resetMemoryDb();
        const { loadPricingData } = await import('../../lib/routes/orders.js');
        const { priceCart } = await import('../../lib/pricing.js');
        const r = priceCart([{ id: '1', quantity: 1 }], await loadPricingData());
        expect(r.grandTotal).toBeGreaterThan(0);
    });

    it('dokunulmamış eski liste yenilenir, panelden değiştirilen liste korunur', async () => {
        const { resetMemoryDb, writeData, readData } = await import('../../lib/db.js');
        resetMemoryDb(); const old = [{ id: '1', price: 1453 }, { id: '2', price: 320 }, { id: '3', price: 189.9 }];
        await writeData('products', old); expect((await readData('products'))[0].price).toBe(1500);
        old[2].price = 60; await writeData('products', old); expect((await readData('products'))[2].price).toBe(60);
    });
});
