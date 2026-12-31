const MAP = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' };
/** Arama ve soru eşleştirme için: küçük harf, Türkçe karaktersiz, tek boşluklu. */
export const plain = (t) => String(t || '').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, (c) => MAP[c]).replace(/\s+/g, ' ').trim();
