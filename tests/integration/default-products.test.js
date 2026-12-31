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
});
