// Sipariş adımları: teslimat bilgisi → son kontrol → sipariş alındı. Hiçbir adım tarayıcı uyarısı (alert) kullanmaz.
import { getCart, setCart, getSettings, formatMoney, calculatePaymentBreakdown } from './store.js';
import { esc, summary, goStep, closeCart, updateCartDisplay } from './display.js';
import { getCustomer, saveCustomer, customerForm, bindCustomerForm, isComplete } from '../site/customer.js';

const WA = '905304640120';
const $ = (id) => document.getElementById(id);
let method = 'havale', consent = false, busy = false, done = null, error = '';

export const hasCustomerInfo = () => isComplete(getCustomer());

export function renderInfo(list, foot) {
    list.innerHTML = `<form id="ck-form" class="cform" novalidate>${customerForm(getCustomer(), 'ck')}</form>`;
    foot.hidden = false;
    foot.innerHTML = '<button type="submit" form="ck-form" class="btn cart-cta">Devam et <i class="fas fa-arrow-right" aria-hidden="true"></i></button>';
    bindCustomerForm($('ck-form'), 'ck', (c) => { saveCustomer(c); goStep('confirm'); });
}

export function renderConfirm(list, foot, b) {
    const c = getCustomer(), card = !!getSettings().cardPayment;
    if (!card) method = 'havale';
    list.innerHTML = `
        <section class="ck-box"><div class="ck-head"><h3>Teslimat</h3><button type="button" data-act="edit-info">Düzenle</button></div>
            <p><b>${esc(c.name)}</b>, ${esc(c.phone)}<br>${esc(c.address)}</p></section>
        <section class="ck-box"><div class="ck-head"><h3>Ürünler</h3><button type="button" data-act="edit-cart">Düzenle</button></div>
            <ul class="ck-lines">${getCart().map((i) => `<li><span>${i.quantity} × ${esc(i.name)}</span></li>`).join('')}</ul></section>
        <fieldset class="ck-box ck-pay"><legend>Ödeme</legend>
            ${card ? `<label><input type="radio" name="ck-pay" value="kart" ${method === 'kart' ? 'checked' : ''}><span><b>Kredi / banka kartı</b><small>PayTR güvenli ödeme ekranı</small></span><i class="fas fa-credit-card" aria-hidden="true"></i></label>` : ''}
            <label><input type="radio" name="ck-pay" value="havale" ${method === 'havale' ? 'checked' : ''}><span><b>Havale / EFT</b><small>${getSettings().bank?.iban ? 'IBAN bir sonraki ekranda gösterilir' : 'Ödeme bilgisi WhatsApp üzerinden iletilir'}</small></span><i class="fas fa-building-columns" aria-hidden="true"></i></label>
            <div id="ck-email-wrap" ${method === 'kart' ? '' : 'hidden'}><label class="cf-label" for="ck-email">E-posta (ödeme makbuzu için)</label><input class="cf-input" type="email" id="ck-email" autocomplete="email" value="${esc(c.email || '')}"></div>
        </fieldset>
        <label class="checkout-consent" id="ck-consent-box"><input type="checkbox" id="checkout-consent" ${consent ? 'checked' : ''}>
            <span><a href="mesafeli-satis.html" target="_blank">Ön bilgilendirmeyi ve mesafeli satış sözleşmesini</a> okudum, kabul ediyorum. <a href="kvkk.html" target="_blank">KVKK aydınlatma metni</a></span></label>`;
    foot.hidden = false;
    foot.innerHTML = `${summary(b)}<p class="ck-error" id="ck-error" role="alert" ${error ? '' : 'hidden'}>${esc(error)}</p>
        <button type="button" class="btn cart-cta" id="ck-submit" ${busy ? 'disabled' : ''}>${busy ? '<span class="spin"></span> Gönderiliyor' : method === 'kart' ? 'Ödemeye geç' : 'Siparişi onayla'}</button>
        <p class="ck-small">Onayladığınızda ödeme yükümlülüğü doğar.</p>`;
    list.querySelectorAll('[name="ck-pay"]').forEach((r) => r.addEventListener('change', () => { method = r.value; $('ck-email-wrap').hidden = method !== 'kart'; $('ck-submit').textContent = method === 'kart' ? 'Ödemeye geç' : 'Siparişi onayla'; }));
    $('checkout-consent').addEventListener('change', (e) => { consent = e.target.checked; $('ck-consent-box').classList.remove('is-missing'); fail(''); });
    $('ck-submit').addEventListener('click', submit);
}
function fail(m) { error = m; const el = $('ck-error'); if (el) { el.textContent = m; el.hidden = !m; } }

async function post(url, body) {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 25000);
    try {
        const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctl.signal });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.error || 'Sunucuya ulaşılamadı, lütfen tekrar deneyin');
        return d;
    } catch (e) {
        if (e.name === 'AbortError' || e instanceof TypeError) throw new Error('Bağlantı kurulamadı. İnternetinizi kontrol edin; sepetiniz duruyor. Tekrar denemeden önce Sipariş Takibi sayfasına bakabilir veya bize yazabilirsiniz.');
        throw e;
    } finally { clearTimeout(t); }
}
const lines = () => getCart().map((i) => ({ id: i.id, quantity: i.quantity, isConcept: !!i.isConcept, isPackage: !!i.isPackage,
    ...(i.isConcept ? { conceptId: i.conceptId, variantKey: i.variantKey, note: i.note || '', logo: i.logo || '', logoName: i.logoName || '', sides: i.sides, logoSize: i.logoSize } : {}),
    ...(i.isPackage ? { packageItems: (i.packageItems || []).map((p) => ({ id: p.id, quantity: p.quantity })) } : {}) }));

function remember(id) {
    try { const l = JSON.parse(localStorage.getItem('asmali_my_orders') || '[]').filter((x) => x !== id); l.unshift(id); localStorage.setItem('asmali_my_orders', JSON.stringify(l.slice(0, 20))); } catch { /* yok say */ }
}

async function submit() {
    if (busy) return;
    if (!consent) { const box = $('ck-consent-box'); box.classList.add('is-missing'); box.scrollIntoView({ block: 'center', behavior: 'smooth' }); $('checkout-consent').focus({ preventScroll: true }); fail('Devam etmek için sözleşme onayını işaretleyin.'); return; }
    const c = getCustomer();
    if (method === 'kart') {
        c.email = $('ck-email').value.trim();
        if (!/^\S+@\S+\.\S+$/.test(c.email)) { fail('Kartla ödeme için geçerli bir e-posta yazın.'); $('ck-email').focus(); return; }
        saveCustomer(c);
    }
    busy = true; error = ''; updateCartDisplay();
    try {
        if (method === 'kart') {
            const d = await post('/api/paytr-token', { cart: lines(), user: c });
            busy = false; updateCartDisplay();
            remember(d.orderId); localStorage.setItem('last_order_id', d.orderId);
            openCardFrame(d);
            return;
        }
        const names = getCart().map((i) => `${i.quantity} × ${i.name}`);
        const d = await post('/api/orders', { payment: 'havale', customer: { name: c.name, phone: c.phone, address: c.address }, items: lines() });
        remember(d.orderId);
        done = { id: d.orderId, total: d.total, names, name: c.name };
        consent = false; busy = false; setCart([]); goStep('done');
    } catch (e) { busy = false; error = e.message; updateCartDisplay(); }
}

export function renderDone(list, foot) {
    if (!done) return;
    const bank = getSettings().bank || {}, iban = String(bank.iban || '').replace(/(.{4})/g, '$1 ').trim();
    const msg = `Merhaba, ${done.id} numaralı siparişimi verdim.\n${done.names.join('\n')}\nToplam: ${formatMoney(done.total)}\n${iban ? 'Havaleyi yaptığımda dekontu buradan göndereceğim.' : 'Ödeme bilgisini rica ederim.'}`;
    list.innerHTML = `<div class="ck-done"><div class="ck-check"><i class="fas fa-check" aria-hidden="true"></i></div>
        <h3>Teşekkürler, ${esc(done.name.split(' ')[0])}</h3><p>Siparişiniz kaydedildi.</p>
        <div class="ck-copy"><span>Sipariş numarası<b>${esc(done.id)}</b></span><button type="button" data-copy="${esc(done.id)}">Kopyala</button></div>
        ${iban ? `<div class="ck-bank"><h4>Havale / EFT ile ödeyin</h4>
            <div class="ck-copy"><span>IBAN<b>${esc(iban)}</b></span><button type="button" data-copy="${esc(bank.iban)}">Kopyala</button></div>
            <div class="ck-copy"><span>Alıcı<b>${esc(bank.owner || '')}</b>${bank.name ? `<small>${esc(bank.name)}</small>` : ''}</span><button type="button" data-copy="${esc(bank.owner || '')}">Kopyala</button></div>
            <div class="ck-copy"><span>Tutar<b>${formatMoney(done.total)}</b></span></div>
            <p>Açıklamaya sipariş numaranızı yazın, ödemeniz siparişinizle eşleşsin.</p></div>` : `<p class="ck-next"><b>Son adım:</b> Ödeme bilgisini almak için WhatsApp'tan yazın. Mesajınız hazır, göndermeniz yeterli.</p>`}</div>`;
    foot.hidden = false;
    foot.innerHTML = `<a class="btn cart-cta btn--wa" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent(msg)}"><i class="fab fa-whatsapp" aria-hidden="true"></i> ${iban ? 'Dekontu WhatsApp\'tan gönder' : 'WhatsApp\'tan ödeme bilgisi al'}</a>
        <a class="btn btn--ghost cart-cta" href="takip.html?id=${encodeURIComponent(done.id)}">Siparişimi takip et</a>`;
}

/** PayTR'nin kendi güvenli ekranı; kart bilgisi siteye ulaşmaz. */
function openCardFrame({ token }) {
    $('paytr-modal')?.remove();
    const m = document.createElement('div'); m.id = 'paytr-modal'; m.className = 'pay-frame'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'Kartla ödeme');
    m.innerHTML = `<div class="pay-shell"><div class="pay-head"><span><i class="fas fa-lock" aria-hidden="true"></i> Güvenli ödeme</span><b>${formatMoney(calculatePaymentBreakdown().grandTotal)}</b><button type="button" class="cart-icon-btn" aria-label="Ödemeyi kapat"><i class="fas fa-times" aria-hidden="true"></i></button></div>
        <iframe id="paytr-iframe" title="PayTR ödeme" src="https://www.paytr.com/odeme/guvenli/${encodeURIComponent(token)}"></iframe></div>`;
    m.querySelector('button').onclick = () => m.remove();
    document.body.appendChild(m); closeCart(); updateCartDisplay();
}
