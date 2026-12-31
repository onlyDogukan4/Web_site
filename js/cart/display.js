import { getCart, getSettings, calculatePaymentBreakdown, formatMoney } from './store.js';
import { loadCatalog } from './catalog.js';
import { unitPrice } from '../../lib/pricing.js';
import { QTY_PRESETS, QTY_STEP, QTY_MAX, sizeLabel, boxText } from '../../lib/cups.js';
import { renderInfo, renderConfirm, renderDone, hasCustomerInfo } from './checkout.js';

export const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (id) => document.getElementById(id);
const TITLES = { cart: 'Sepetim', info: 'Teslimat bilgileri', confirm: 'Son kontrol', done: 'Siparişiniz alındı' };
let step = 'cart', undoTimer = null, lastFocus = null;

export const isOpen = () => document.body.classList.contains('cart-open');
export function openCart() {
    if (!isOpen()) { lastFocus = document.activeElement; if (step !== 'done') step = 'cart'; }
    document.body.classList.add('cart-open'); updateCartDisplay();
    setTimeout(() => $('cart-close-btn')?.focus({ preventScroll: true }), 60);
}
export function closeCart() {
    document.body.classList.remove('cart-open');
    if (step === 'done') step = 'cart';
    lastFocus?.focus?.({ preventScroll: true });
}
export function goStep(next) { step = next; updateCartDisplay(); $('cart-items-list').scrollTop = 0; }
export const goBack = () => goStep(step === 'confirm' ? 'info' : 'cart');
export function bump() { const c = $('open-cart-modal'); c?.classList.remove('is-bumped'); void c?.offsetWidth; c?.classList.add('is-bumped'); }

/** Sepetin tamamı (ve kart üstündeki adet düğmeleri) buradan çizilir. */
export function updateCartDisplay({ undo } = {}) {
    const list = $('cart-items-list'), foot = $('cart-foot');
    if (!list || !foot) return;
    const cart = getCart(), b = calculatePaymentBreakdown();
    if (!cart.length && (step === 'info' || step === 'confirm')) step = 'cart';

    const badge = $('cart-count');
    if (badge) { badge.textContent = cart.length; badge.style.display = cart.length ? 'flex' : 'none'; }
    const bar = $('cart-bar');
    if (bar) {
        bar.hidden = !cart.length; document.body.classList.toggle('has-cart-bar', !!cart.length);
        $('cart-bar-count').textContent = `${cart.length} ürün`; $('cart-bar-total').textContent = formatMoney(b.productTotal);
    }
    window.dispatchEvent(new CustomEvent('asmali:cart'));
    if (!isOpen()) return;

    $('cart-title').textContent = TITLES[step];
    $('cart-back').hidden = !['info', 'confirm'].includes(step);
    $('cart-steps').hidden = step === 'done' || !cart.length;
    [...$('cart-steps').children].forEach((el, i) => el.classList.toggle('on', i <= ['cart', 'info', 'confirm'].indexOf(step)));
    if (step === 'info') return renderInfo(list, foot, b);
    if (step === 'confirm') return renderConfirm(list, foot, b);
    if (step === 'done') return renderDone(list, foot);
    const y = list.scrollTop;
    renderCart(list, foot, cart, b, undo);
    list.scrollTop = y;
}

function progress(b) {
    const { minOrder } = getSettings(), free = b.freeShippingLimit;
    const bar = (v, m, t, c = '') => `<div class="cart-progress ${c}"><span>${t}</span><div><i style="width:${Math.min(100, (v / m) * 100)}%"></i></div></div>`;
    if (b.productTotal < minOrder) return bar(b.productTotal, minOrder, `Sipariş için <b>${formatMoney(minOrder - b.productTotal)}</b> daha ekleyin (en az ${formatMoney(minOrder)})`, 'is-min');
    if (free > 0 && b.productTotal < free) return bar(b.productTotal, free, `<b>${formatMoney(free - b.productTotal)}</b> daha ekleyin, kargo ücretsiz olsun`);
    return `<div class="cart-progress is-free"><span><i class="fas fa-truck" aria-hidden="true"></i> Kargonuz ücretsiz</span></div>`;
}

const stepper = (id, q, step = 1, max = 10000) => `<div class="qty" role="group" aria-label="Adet">
    <button type="button" data-act="dec" data-id="${esc(id)}" aria-label="Azalt">${q <= step ? '<i class="fas fa-trash-can" aria-hidden="true"></i>' : '−'}</button>
    <input type="number" inputmode="numeric" min="${step}" step="${step}" max="${max}" value="${q}" data-qty="${esc(id)}" aria-label="Adet">
    <button type="button" data-act="inc" data-id="${esc(id)}" aria-label="Artır">+</button></div>`;

function lineTotal(i) {
    if (i.isPackage) return i.packageItems.reduce((a, s) => a + s.price * s.quantity, 0) * (1 - (i.discount || 0) / 100) * i.quantity;
    return (parseFloat(i.price) || 0) * i.quantity;
}
function row(i) {
    const total = formatMoney(lineTotal(i)), del = `<button type="button" class="line-del" data-act="del" data-id="${esc(i.id)}" aria-label="${esc(i.name)} ürününü sepetten çıkar">Çıkar</button>`;
    if (i.isConcept) {
        const [size, lid] = String(i.variantKey || '').split('-');
        return `<article class="line line--custom" data-cart-item-id="${esc(i.id)}">
            <div class="line-ribbon"><i class="fas fa-pen-nib" aria-hidden="true"></i> Size özel üretilecek</div>
            <div class="line-main"><div class="line-cup"><img src="${esc(i.preview || i.image || 'images/special.png')}" alt=""></div>
            <div class="line-info"><h3>${esc(i.conceptName || i.name)}</h3>
                <p class="line-specs"><span>${esc(sizeLabel(size))}</span><span>${lid === 'lid' ? 'Kapaklı' : 'Kapaksız'}</span><span>${formatMoney(i.price)} / adet</span></p>
                ${i.note ? `<p class="line-note">“${esc(i.note)}”</p>` : ''}
                ${i.logoName ? `<p class="line-logo">${i.logo && !i.logoPdf ? `<img src="${esc(i.logo)}" alt="">` : '<i class="fas fa-file" aria-hidden="true"></i>'}${esc(i.logoName)}</p>` : ''}
            </div></div>
            <div class="line-presets" role="group" aria-label="Hazır adetler">${QTY_PRESETS.map((q) => `<button type="button" data-act="set" data-id="${esc(i.id)}" data-v="${q}" class="${q === i.quantity ? 'on' : ''}">${q / 1000} bin</button>`).join('')}</div>
            <div class="line-bottom">${stepper(i.id, i.quantity, QTY_STEP, QTY_MAX)}${del}<b>${total}</b></div>${boxText(i.quantity) ? `<p class="line-box">${i.quantity.toLocaleString('tr-TR')} adet = ${boxText(i.quantity)}</p>` : ''}</article>`;
    }
    const nudge = !i.isPackage && /karton bardak/i.test(i.name) ? '<a class="line-nudge" href="konsept-bardaklar.html"><i class="fas fa-pen-nib" aria-hidden="true"></i><span>Bu bardakları kendi logonuzla ister misiniz?</span><b>Tasarla</b></a>' : '';
    return `<article class="line" data-cart-item-id="${esc(i.id)}"><div class="line-main"><img class="line-img" src="${esc(i.image || 'images/bardak.png')}" alt="" loading="lazy">
        <div class="line-info"><h3>${esc(i.name)}</h3><p class="line-unit">${i.isPackage ? `${i.packageItems.length} ürünlük paket, %${Number(i.discount) || 0} indirim` : `${formatMoney(i.price)} / paket`}</p></div></div>
        <div class="line-bottom">${stepper(i.id, i.quantity)}${del}<b>${total}</b></div>${nudge}</article>`;
}

function renderCart(list, foot, cart, b, undo) {
    const undoHtml = undo ? `<div class="cart-undo" role="status"><span>${esc(undo.item.conceptName || undo.item.name)} çıkarıldı</span><button type="button" id="cart-undo">Geri al</button></div>` : '';
    if (!cart.length) {
        list.innerHTML = `${undoHtml}<div class="cart-empty"><img src="images/special.png" alt="" width="140" height="141"><h3>Sepetiniz boş</h3><p>Hazır ürünlere bakın ya da logonuzla kendi bardağınızı tasarlayın.</p>
            <a class="btn" href="konsept-bardaklar.html">Bardağımı tasarla</a><a class="btn btn--ghost" href="index.html#urunler" data-act="close">Ürünlere bak</a></div>`;
        foot.innerHTML = ''; foot.hidden = true;
    } else {
        list.innerHTML = undoHtml + progress(b) + cart.map(row).join('') + '<div id="cart-upsell"></div>';
        foot.hidden = false;
        const short = b.productTotal < getSettings().minOrder;
        foot.innerHTML = `${summary(b)}<button type="button" class="btn cart-cta" data-act="checkout" ${short ? 'disabled' : ''}>${short ? 'Alt limite ulaşılmadı' : 'Siparişi tamamla'} <i class="fas fa-arrow-right" aria-hidden="true"></i></button>`;
        upsell(b);
    }
    if (undo) {
        $('cart-undo').onclick = () => { clearTimeout(undoTimer); window.asmaliUndo(undo); };
        clearTimeout(undoTimer); undoTimer = setTimeout(() => document.querySelector('.cart-undo')?.remove(), 7000);
    }
}

export function summary(b) {
    return `<dl class="cart-sum"><div><dt>Ürünler</dt><dd>${formatMoney(b.subTotal)}</dd></div>
        ${b.discountTotal > 0 ? `<div class="good"><dt>İndirim</dt><dd>−${formatMoney(b.discountTotal)}</dd></div>` : ''}
        <div class="${b.shipping ? '' : 'good'}"><dt>Kargo</dt><dd>${b.shipping ? formatMoney(b.shipping) : 'Ücretsiz'}</dd></div>
        <div class="total"><dt>Toplam</dt><dd>${formatMoney(b.grandTotal)}</dd></div></dl>`;
}

// Tamamlayıcı ürün: bardağa karıştırıcı/kapak gibi, sepette olmayan en fazla iki ürün
async function upsell(b) {
    const { products, campaigns } = await loadCatalog(), host = $('cart-upsell'), cart = getCart();
    if (!host || !cart.length) return;
    const has = new Set(cart.map((i) => String(i.id))), free = b.freeShippingLimit;
    const want = [/karıştırıcı/i, /kapak/i, /peçete/i, /şeker/i];
    const pick = products.filter((p) => !has.has(String(p.id)) && p.status !== 'oos').map((p) => ({ p, r: want.findIndex((w) => w.test(p.name_tr || '')) })).filter((x) => x.r >= 0).sort((a, c) => a.r - c.r).slice(0, 2);
    if (!pick.length) { host.innerHTML = ''; return; }
    host.innerHTML = `<h3 class="upsell-title">Yanına gerekebilir</h3>${pick.map(({ p }) => { const u = unitPrice(p, 1, campaigns); return `<div class="upsell-row"><img src="${esc(p.image || 'images/bardak.png')}" alt="" loading="lazy"><div><b>${esc(p.name_tr)}</b><span>${formatMoney(u)}${b.productTotal < free && b.productTotal + u >= free ? ', kargoyu ücretsiz yapar' : ''}</span></div><button type="button" data-act="add" data-id="${esc(p.id)}">Ekle</button></div>`; }).join('')}`;
}

export const nextFromCart = () => goStep(hasCustomerInfo() ? 'confirm' : 'info');
