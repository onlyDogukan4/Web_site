/** Özel tasarım bardak boyları — sayfa, sohbet ve sunucu aynı listeyi kullanır. */
export const CUP_SIZES = [
    { id: '4oz', label: '4 oz', use: 'Espresso', scale: 0.72 },
    { id: '6.5oz', label: '6.5 oz', use: 'Çay', scale: 0.82 },
    { id: '7oz', label: '7 oz', use: 'Çay, kahve', scale: 0.86 },
    { id: '8oz', label: '8 oz', use: 'Filtre kahve', scale: 0.92 },
    { id: '12oz', label: '12 oz', use: 'Büyük boy', scale: 1 },
];
/** Logolu baskı 1.000'er adet satılır; 3.000 adet bir kolidir. 100.000 ve üstü özel tekliftir. */
export const QTY_PRESETS = [1000, 3000, 5000, 10000, 20000];
export const QTY_STEP = 1000, QTY_BOX = 3000, QTY_MAX = 99000, QTY_QUOTE = 100000;
export const LID_RATE = 1.7;   // kapaklı bardak = bardak fiyatı × 1,7
export const fixQty = (q) => Math.min(QTY_MAX, Math.max(QTY_STEP, Math.ceil((Number(q) || 0) / QTY_STEP) * QTY_STEP));
export const boxText = (q) => (q % QTY_BOX === 0 ? `${q / QTY_BOX} koli` : '');

/** Panelde fiyatı girilmemiş boy, bir büyük boyun fiyatıyla satılır (zararına satış olmasın). */
const PRICE_FROM = { '6.5oz': '7oz' };

export const sizeLabel = (id) => CUP_SIZES.find((s) => s.id === id)?.label || String(id || '').replace('oz', ' oz');

/** Üç boyutlu bardakta çizilen hazır tasarımlar (cup3d temaları). */
export const THEMES = ['ofis', 'fuar', 'sanayi', 'kafe', 'restoran', 'acilis'];
export const themeOf = (c) => { const m = String(c?.base_image || '').match(/^images\/konsept\/([a-z]+)\.webp$/); return m && THEMES.includes(m[1]) ? m[1] : ''; };
/** Müşterinin logosu bardakta canlı gösterilebilir mi? */
export const isLiveCup = (c) => !!themeOf(c) || /special/.test(c?.base_image || '');

/** @returns {{price:number, stock:number, img?:string}|null} */
export function conceptVariant(concept, size, lid) {
    if (!concept || !CUP_SIZES.some((s) => s.id === size) || !['lid', 'nolid'].includes(lid)) return null;
    const vars = concept.variations || {};
    const own = vars[`${size}-${lid}`] || {};
    const base = vars[`${PRICE_FROM[size]}-${lid}`] || {};
    const cup = [vars[`${size}-nolid`]?.price, vars[`${PRICE_FROM[size]}-nolid`]?.price, concept.price, concept.default_price].map(Number).find((p) => p > 0);
    if (!cup) return null;
    const price = lid === 'lid' ? Math.round(cup * LID_RATE * 100) / 100 : cup;
    const stock = own.stock ?? base.stock;
    return { price, stock: stock === undefined || stock === null || stock === '' ? 9999 : Number(stock), img: own.img || own.image || '' };
}

/** Seçime uyan görsel: paneldeki varyasyon görseli, yoksa kapaklı/kapaksız hazır görsel. */
const NO_LID = ['images/wedding.png', 'images/newyear.png', 'images/birthday.png', 'images/special.png'];
export function conceptImage(concept, size, lid) {
    const own = conceptVariant(concept, size, lid)?.img;
    if (own) return own;
    const base = concept?.base_image || 'images/special.png';
    if (themeOf(concept)) return lid === 'lid' ? base.replace('.webp', '-kapakli.webp') : base;
    return lid === 'nolid' && NO_LID.includes(base) ? base.replace('.png', '-acik.png') : base;
}
