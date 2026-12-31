/** Kurulumdaki 4 tasarıma eklenen hazır temalar. Panelde liste değiştirildiği anda paneldeki liste geçerli olur. */
const FIRST = ['dogum-gunu', 'dugun', 'ozel-tasarim', 'yilbasi'];
const EXTRA = [
    ['ofis', 'Ofis', 'Toplantı ve ofis ikramları için sade, kurumsal çizgi.', '#1f3a5f'],
    ['fuar', 'Fuar', 'Standınıza gelen herkesin elinde sizin adınız dolaşsın.', '#b3261e'],
    ['sanayi', 'Sanayi', 'Atölye, fabrika ve servisler için güçlü görünüm.', '#e0a100'],
    ['kafe', 'Kafe', 'Sıcak tonlu, kahve çekirdekli tasarım.', '#5b3a24'],
    ['restoran', 'Restoran', 'Yemek sonrası çay ve kahve servisi için.', '#3f7330'],
    ['acilis', 'Açılış', 'Açılış ve davetler için konfetili tasarım.', '#b3261e'],
];
export function withExtraConcepts(list) {
    if (!Array.isArray(list) || list.map((c) => c?.id).sort().join() !== FIRST.join()) return list;
    const base = list.find((c) => c.id === 'ozel-tasarim');
    return [...list, ...EXTRA.map(([id, name, desc_tr, theme_color]) => ({ id, name, desc_tr, theme_color, published: base.published !== false, price: base.price, base_image: `images/konsept/${id}.webp`,
        variations: Object.fromEntries(Object.entries(base.variations || {}).map(([k, v]) => [k, { price: v.price, stock: v.stock }])) }))];
}
