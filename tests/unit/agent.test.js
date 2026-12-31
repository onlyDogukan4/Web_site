import { describe, it, expect } from 'vitest';
import { parseAgentCommands } from '../../lib/agent-commands.js';

describe('Mr. Karton komutları', () => {
    it('bardak bilgisini doğrular ve metinden temizler', () => {
        const r = parseAgentCommands('Hazırlayalım. [START_CUP:{"conceptId":"dugun","size":"6.5oz","lid":"lid","quantity":200,"price":1}]');
        expect(r.cleanText).toBe('Hazırlayalım.');
        expect(r.actions).toEqual([{ type: 'start_cup', data: { conceptId: 'dugun', size: '6.5oz', lid: 'lid', quantity: 200 } }]);
    });
    it('adet, çıkarma ve ödeme adımı', () => expect(parseAgentCommands('[SET_QTY: Plastik Kapak (1000 adet) | 3][REMOVE_CART: Karıştırıcı][CHECKOUT]').actions).toEqual([{ type: 'set_qty', name: 'Plastik Kapak (1000 adet)', quantity: 3 }, { type: 'remove_cart', name: 'Karıştırıcı' }, { type: 'checkout' }]));
    it('bilinmeyen sayfaya yönlendirmez', () => expect(parseAgentCommands('[OPEN_PAGE: https://kotu.site]').actions).toEqual([]));
});
