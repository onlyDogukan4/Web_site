import { unitPrice } from '../../lib/pricing.js';
import { isEnglish } from './lang.js';
import { state, PER_PAGE } from './state.js';

const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Üründen sepette varsa düğme yerine adet kontrolü görünür. */
function buyHtml(id, oos = false, en = isEnglish()) {
    const q = (window.asmaliCart || []).find((i) => String(i.id) === String(id))?.quantity || 0;
    if (q && !oos) return `<div class="qty qty--card"><button type="button" onclick="updateItemQuantity('${esc(id)}',-1)" aria-label="Azalt">${q === 1 ? '<i class="fas fa-trash-can" aria-hidden="true"></i>' : '−'}</button><b aria-live="polite">${q}</b><button type="button" onclick="updateItemQuantity('${esc(id)}',1)" aria-label="Artır">+</button></div>`;
    return `<button class="add-to-cart" ${oos ? 'disabled' : ''} onclick="addToCart('${esc(id)}')">${oos ? '' : '<i class="fas fa-shopping-cart" aria-hidden="true"></i> '}${oos ? (en ? 'Out of stock' : 'Stokta yok') : en ? 'Add to cart' : 'Sepete ekle'}</button>`;
}
export function syncCardSteppers() {
    document.querySelectorAll('.card-buy').forEach((el) => { const p = state.products.find((x) => String(x.id) === el.dataset.pid); const h = buyHtml(el.dataset.pid, p?.status === 'oos'); if (el.innerHTML !== h) el.innerHTML = h; });
}

const money = (n) => '₺' + Number(n).toLocaleString('tr-TR', { minimumFractionDigits: Number(n) % 1 ? 2 : 0, maximumFractionDigits: 2 });

/** Stokta olmayan ürün listede kalır: görseli renksiz, fiyatı çizili. */
export function renderProducts() {
    const container = document.getElementById('products-container');
    if (!container) return;
    const en = isEnglish(), nameOf = (p) => (en ? p.name_en || p.name_tr : p.name_tr);
    const live = [...state.products].sort((a, b) => (a.status === 'oos') - (b.status === 'oos'));   // stoktakiler önce
    if ('home' in container.dataset) {   // ana sayfa: yalnızca stoktakiler, yatay kısa kart
        container.innerHTML = live.filter((p) => p.status !== 'oos').slice(0, 3).map((p) => `<article class="mini"><img src="${esc(p.image || 'images/bardak.png')}" alt="" width="400" height="400"><div><h3>${esc(nameOf(p))}</h3><b>${money(unitPrice(p, 1, state.campaigns))}</b><div class="card-buy" data-pid="${esc(p.id)}">${buyHtml(p.id, false, en)}</div></div></article>`).join('');
        container.closest('section').hidden = !container.innerHTML; return;
    }
    const pages = Math.max(1, Math.ceil(live.length / PER_PAGE)); if (state.page > pages) state.page = 1;

    container.innerHTML = live.slice((state.page - 1) * PER_PAGE, state.page * PER_PAGE).map((p) => {
        const eff = unitPrice(p, 1, state.campaigns), base = parseFloat(p.price), was = Math.max(parseFloat(p.old_price) || 0, eff < base ? base : 0);
        const oos = p.status === 'oos';
        return `<article class="product-card ${oos ? 'is-oos' : ''}" id="p-${esc(p.id)}"><img src="${esc(p.image || 'images/bardak.png')}" alt="" class="product-img" loading="lazy" width="400" height="400" onclick="openProductDetail('${esc(p.id)}')">
            <div class="product-info"><h3 class="product-title"><button type="button" onclick="openProductDetail('${esc(p.id)}')">${esc(nameOf(p))}</button></h3>
            ${p.description_tr ? `<p class="product-desc">${esc((en && p.description_en) || p.description_tr)}</p>` : ''}
            <div class="product-price">${was > eff ? `<s>${money(was)}</s> ` : ''}<span class="${oos ? 'price-struck' : ''}">${money(eff)}</span></div>
            <div class="card-buy" data-pid="${esc(p.id)}">${buyHtml(p.id, oos, en)}</div></div></article>`;
    }).join('') || `<p class="products-none">${en ? 'No products in stock right now.' : 'Şu an stokta hazır ürün yok.'}</p>`;

    const pg = document.getElementById('product-pagination');
    if (pg) pg.innerHTML = pages > 1 ? Array.from({ length: pages }, (_, i) => `<button type="button" class="${i + 1 === state.page ? 'on' : ''}" onclick="_page=${i + 1};renderProducts()">${i + 1}</button>`).join('') : '';
}
