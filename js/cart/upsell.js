// Akıllı sepet önerileri: tamamlayıcı ürün (bardak→karıştırıcı/kapak…) + ücretsiz kargo eşiğini dolduran ürün.
import { unitPrice } from '../../lib/pricing.js';
import { getCart, saveCart, getSettings, calculateCartTotal } from './store.js';

const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const RULES = [
    { has: /bardak|cup/i, want: [/karıştırıcı|kaşık|stirrer|spoon/i, 'Çay/kahve karıştırmak için lazım olur 🥄'], more: [[/kapak|lid/i, 'Sıcak servis için kapak şart ☕'], [/tutucu|sleeve|kılıf/i, 'Elin yanmasın diye tutucu 👌'], [/peçete|napkin/i, 'Peçete ile servis tamam 🧻']] },
    { has: /tabak|plate/i, want: [/çatal|bıçak|fork|knife|kaşık/i, 'Tabağın yanına çatal-bıçak 🍽️'], more: [[/peçete|napkin/i, 'Peçete de lazım olur 🧻']] },
    { has: /kutu|box|ambalaj/i, want: [/poşet|bag|etiket|sticker/i, 'Paketi tamamlayan poşet/etiket 🎁'], more: [] },
];
let products = null, campaigns = [];

async function ensureData() {
    if (products) return;
    const cat = window.moderraCatalog;
    if (cat && Array.isArray(cat.products)) { products = cat.products; campaigns = cat.campaigns || []; return; }
    try { const [p, c] = await Promise.all([fetch('/api/products'), fetch('/api/campaigns')]); products = p.ok ? await p.json() : []; campaigns = c.ok ? await c.json() : []; } catch { products = []; }
}
function suggestions(total, freeShipping) {
    const inCart = new Set(getCart().map((i) => String(i.id)));
    const names = getCart().map((i) => String(i.name || ''));
    const out = [], used = new Set();
    const push = (p, why) => { if (p && !inCart.has(String(p.id)) && !used.has(p.id) && p.status !== 'oos') { used.add(p.id); out.push({ p, why }); } };
    RULES.forEach((r) => { if (!names.some((n) => r.has.test(n))) return; [r.want, ...r.more].forEach(([re, why]) => push(products.find((p) => re.test(p.name_tr || '')), why)); });
    if (total < freeShipping) {
        const gap = freeShipping - total;
        const fit = products.filter((p) => !inCart.has(String(p.id)) && !used.has(p.id) && p.status !== 'oos').sort((a, b) => Math.abs(a.price - gap) - Math.abs(b.price - gap))[0];
        push(fit, `Kargo bedava için ₺${Math.ceil(gap).toLocaleString('tr-TR')} kaldı 🚚`);
    }
    products.filter((p) => parseFloat(p.rating) >= 4.8).forEach((p) => push(p, 'Çok beğenilen ⭐'));
    return out.slice(0, 4);
}
export async function renderUpsell() {
    const host = document.getElementById('cart-items-list');
    document.getElementById('cart-upsell')?.remove();
    if (!host || !getCart().length) return;
    await ensureData();
    const { total } = calculateCartTotal();
    const list = suggestions(total, getSettings().freeShipping || 1000);
    if (!list.length || document.getElementById('cart-upsell')) return;
    const box = document.createElement('div'); box.id = 'cart-upsell'; box.className = 'upsell';
    box.innerHTML = '<div class="upsell-title">Yanına eklemek ister misin?</div><div class="upsell-row">' + list.map(({ p, why }) => `
        <div class="upsell-card"><img src="${esc(p.image || 'images/bardak.png')}" alt="" loading="lazy"><b>${esc(p.name_tr)}</b><small>${esc(why)}</small>
        <button type="button" data-id="${esc(p.id)}">+ ₺${unitPrice(p, 1, campaigns).toLocaleString('tr-TR')}</button></div>`).join('') + '</div>';
    box.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-id]'); if (!b) return;
        const p = products.find((x) => String(x.id) === b.dataset.id); if (!p) return;
        const ex = getCart().find((i) => String(i.id) === String(p.id));
        if (ex) ex.quantity++; else getCart().push({ id: String(p.id), name: p.name_tr, image: p.image || 'images/bardak.png', price: unitPrice(p, 1, campaigns), quantity: 1 });
        saveCart(); window.updateCartDisplay && window.updateCartDisplay();
    });
    host.parentNode.insertBefore(box, host.nextSibling);
}
