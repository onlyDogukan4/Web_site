process.env.PAYTR_MERCHANT_ID ||= 'test';
process.env.PAYTR_MERCHANT_KEY ||= 'test-key';
process.env.PAYTR_MERCHANT_SALT ||= 'test-salt';
import { buildCallbackHash, getPaytrConfig } from '../../lib/paytr.js';

export const TEST_CART = [
    { id: 't1', name: 'Test Bardak', price: 1, quantity: 40 }  // istemci fiyatı (1) önemsiz: sunucu katalog fiyatını kullanır,
];

export const TEST_USER = {
    name: 'Test Müşteri',
    phone: '05551234567',
    email: 'test@example.com',
    address: 'Test Adres 1',
};

export const TEST_TOTAL = 1020.0; // 40 x 25.5 (>= ücretsiz kargo eşiği)

/** Sunucu fiyat doğrulaması için test kataloğu */
export function seedCatalog(memoryDb) {
    memoryDb.seed('products', [{ id: 't1', name_tr: 'Test Bardak', price: 25.5 }]);
}

/** Admin yetkisi */
export async function adminHeaders() {
    process.env.ADMIN_PASSWORD = 'test-pass';
    const { makeToken } = await import('../../lib/auth.js');
    return { authorization: 'Bearer ' + makeToken() };
}

/** Başarılı PayTR callback gövdesi (hash dahil) */
export function buildSuccessCallbackBody(merchantOid, totalPrice, totalAmountKurusOverride) {
    const config = getPaytrConfig();
    const total_amount =
        totalAmountKurusOverride !== undefined
            ? String(totalAmountKurusOverride)
            : String(Math.round(parseFloat(totalPrice) * 100));
    const status = 'success';

    const hash = buildCallbackHash({
        merchantOid,
        status,
        totalAmount: total_amount,
        merchantKey: config.merchantKey,
        merchantSalt: config.merchantSalt,
    });

    return { merchant_oid: merchantOid, status, total_amount, hash };
}

/** Başarısız ödeme callback */
export function buildFailedCallbackBody(merchantOid, totalPrice) {
    const config = getPaytrConfig();
    const total_amount = String(Math.round(parseFloat(totalPrice) * 100));
    const status = 'failed';

    const hash = buildCallbackHash({
        merchantOid,
        status,
        totalAmount: total_amount,
        merchantKey: config.merchantKey,
        merchantSalt: config.merchantSalt,
    });

    return {
        merchant_oid: merchantOid,
        status,
        total_amount,
        hash,
        failed_reason_code: '0',
        failed_reason_msg: 'Test iptal',
    };
}
