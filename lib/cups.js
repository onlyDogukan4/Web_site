/** Özel tasarım bardak boyları — sayfa, sohbet ve sunucu aynı listeyi kullanır. */
export const CUP_SIZES = [
    { id: '4oz', label: '4 oz', use: 'Espresso', scale: 0.72 },
    { id: '6.5oz', label: '6.5 oz', use: 'Çay', scale: 0.82 },
    { id: '7oz', label: '7 oz', use: 'Çay, kahve', scale: 0.86 },
    { id: '8oz', label: '8 oz', use: 'Filtre kahve', scale: 0.92 },
    { id: '12oz', label: '12 oz', use: 'Büyük boy', scale: 1 },
];
export const QTY_PRESETS = [50, 100, 250, 500, 1000];

/** Panelde fiyatı girilmemiş boy, bir büyük boyun fiyatıyla satılır (zararına satış olmasın). */
const PRICE_FROM = { '6.5oz': '7oz' };

export const sizeLabel = (id) => CUP_SIZES.find((s) => s.id === id)?.label || String(id || '').replace('oz', ' oz');

/** @returns {{price:number, stock:number, img?:string}|null} */
export function conceptVariant(concept, size, lid) {
    if (!concept || !CUP_SIZES.some((s) => s.id === size) || !['lid', 'nolid'].includes(lid)) return null;
    const vars = concept.variations || {};
    const own = vars[`${size}-${lid}`] || {};
    const base = vars[`${PRICE_FROM[size]}-${lid}`] || {};
    const price = [own.price, base.price, concept.price, concept.default_price].map(Number).find((p) => p > 0);
    if (!price) return null;
    const stock = own.stock ?? base.stock;
    return { price, stock: stock === undefined || stock === null || stock === '' ? 9999 : Number(stock), img: own.img || own.image || '' };
}

/** Seçime uyan görsel: paneldeki varyasyon görseli, yoksa kapaklı/kapaksız hazır görsel. */
const NO_LID = ['images/wedding.png', 'images/newyear.png', 'images/birthday.png', 'images/special.png'];
export function conceptImage(concept, size, lid) {
    const own = conceptVariant(concept, size, lid)?.img;
    if (own) return own;
    const base = concept?.base_image || 'images/special.png';
    return lid === 'nolid' && NO_LID.includes(base) ? base.replace('.png', '-acik.png') : base;
}
