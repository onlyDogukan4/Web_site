import { keepFile } from './db.js';

/** Sitede yüklenen dosyayı siparişe bağlar (süresi kalkar); geçersiz adresi temizler. */
export async function storeLogos(items) {
    for (const it of items) {
        const m = String(it.logo || '').match(/^\/api\/img\?f=([a-f0-9]{24})$/);
        it.logo = m && (await keepFile(m[1])) ? it.logo : '';
    }
    return items;
}

/** Yönetim panelinde gösterilecek not ve dosya özeti */
export function orderExtras(items) {
    const c = items.filter((i) => i.isConcept);
    return {
        customerNote: c.filter((i) => i.note).map((i) => `${i.name}: ${i.note}`).join(' | '),
        logos: c.map((i) => i.logo).filter(Boolean),
    };
}
