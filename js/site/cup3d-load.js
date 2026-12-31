// Üç boyutlu bardak modülü yalnızca gerektiğinde indirilir (tarayıcı desteklemiyorsa hata verir, fotoğraf görünümü kalır).
let mod = null;
export function loadCup3d() {
    const url = '/js/site/cup3d.js';
    return (mod ||= import(url).catch((e) => { mod = null; throw e; }));
}
