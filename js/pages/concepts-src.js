// Bardak tasarım ekranı: tek panelde konsept, boy, kapak, adet, yazı ve logo.
import { CUP_SIZES, QTY_PRESETS, QTY_STEP, QTY_QUOTE, fixQty, boxText, conceptVariant, conceptImage, sizeLabel, themeOf, isLiveCup } from '../../lib/cups.js';
import { uploadDesign } from '../site/image.js';
import { revealCup } from '../site/reveal.js';
import { initReferences } from './references.js';
import { getCustomer, saveCustomer, formatPhone, validPhone } from '../site/customer.js';
import { loadCup3d } from '../site/cup3d-load.js';

const $ = (id) => document.getElementById(id);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => '₺' + Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const s = { concepts: [], id: '', size: '6.5oz', lid: 'nolid', qty: 3000, quote: false, logo: '', logoName: '', pdf: false, up: false, art: null, pale: false, sides: 1, logoSize: 'm' };
let cup = null;   // üç boyutlu bardak; açılamazsa fotoğraf görünümü kalır
const concept = () => s.concepts.find((c) => c.id === s.id);
const isOwn = (c) => /special/.test(c?.base_image || '');   // desensiz bardak: yalnızca müşterinin logosu
const isBlank = isLiveCup;   // logo üç boyutlu bardakta canlı gösterilir
const setQty = (q) => { s.quote = q >= QTY_QUOTE; s.qty = s.quote ? QTY_QUOTE : fixQty(q); };

async function load() {
    try {
        const r = await fetch('/api/concepts'); if (!r.ok) throw new Error(r.status);
        s.concepts = (await r.json()).filter((c) => c.published !== false && CUP_SIZES.some((z) => conceptVariant(c, z.id, 'nolid') || conceptVariant(c, z.id, 'lid')));
        s.concepts.sort((a, b) => isOwn(b) - isOwn(a));   // kendi logosu en başta
    } catch { s.concepts = []; }
    if (!s.concepts.length) {
        $('studio').innerHTML = '<div class="st-empty"><h2>Tasarımlar şu an yüklenemedi</h2><p>Sayfayı yenileyin ya da bize yazın, siparişi birlikte oluşturalım.</p><a class="btn" href="https://wa.me/905304640120" target="_blank" rel="noopener">WhatsApp\'tan yazın</a></div>';
        return;
    }
    const want = decodeURIComponent(location.hash.replace(/^#(cat-)?/, '')) || new URLSearchParams(location.search).get('konsept');
    s.id = (s.concepts.find((c) => c.id === want) || s.concepts.find(isOwn) || s.concepts[0]).id;
    const adet = +new URLSearchParams(location.search).get('adet'); if (adet > 0) setQty(adet);
    draw();
    mount3d();
}

async function mount3d() {
    try {
        const { createCup } = await loadCup3d(); $('st-3d').hidden = false; $('st-turn').hidden = false;
        cup = createCup($('st-3d'), { size: s.size, lid: s.lid, logo: s.art, text: $('st-note').value, theme: themeOf(concept()) });
        $('st-3d').addEventListener('cuplost', () => { cup = null; update(); });
    } catch { cup = null; }
    update();
}

function draw() {
    $('st-concepts').innerHTML = s.concepts.map((c) => `<button type="button" role="radio" aria-checked="${c.id === s.id}" data-concept="${esc(c.id)}"><img src="${esc(c.base_image)}" alt=""><span>${isOwn(c) ? 'Kendi logonuz' : esc(c.name.replace(/ Konsept$/i, ''))}</span></button>`).join('');
    $('st-sizes').innerHTML = CUP_SIZES.map((z) => `<button type="button" role="radio" data-size="${z.id}"><i style="--h:${z.scale}" aria-hidden="true"></i><b>${z.label}</b><small>${z.use}</small></button>`).join('');
    $('st-qtys').innerHTML = QTY_PRESETS.map((q) => `<button type="button" data-q="${q}"><b>${q.toLocaleString('tr-TR')}</b>${q === 3000 ? '<small>1 koli</small>' : ''}</button>`).join('') + `<button type="button" data-q="${QTY_QUOTE}"><b>100.000+</b><small>özel teklif</small></button>`;
    update();
}

function update() {
    const c = concept(); if (!c) return;
    const inStock = (z, l) => (conceptVariant(c, z, l)?.stock ?? 0) > 0;
    if (!inStock(s.size, s.lid)) { const z = CUP_SIZES.find((x) => inStock(x.id, s.lid)); if (z) s.size = z.id; }
    const v = conceptVariant(c, s.size, s.lid), ok = v && v.stock > 0;
    document.querySelectorAll('[data-concept]').forEach((b) => b.setAttribute('aria-checked', b.dataset.concept === s.id));
    document.querySelectorAll('[data-size]').forEach((b) => { b.setAttribute('aria-checked', b.dataset.size === s.size); b.disabled = !inStock(b.dataset.size, s.lid); });
    document.querySelectorAll('[data-lid]').forEach((b) => b.setAttribute('aria-checked', b.dataset.lid === s.lid));
    document.querySelectorAll('[data-q]').forEach((b) => b.classList.toggle('on', +b.dataset.q === s.qty));
    if (document.activeElement !== $('st-qty')) $('st-qty').value = s.qty;
    const img = $('st-cup'), src = conceptImage(c, s.size, s.lid);
    if (img.getAttribute('src') !== src) { img.src = src; img.alt = `${c.name} bardak`; }
    $('st-cupwrap').style.setProperty('--scale', CUP_SIZES.find((z) => z.id === s.size)?.scale || 1);
    const blank = isBlank(c), live = !!cup && blank;
    $('st-3d').hidden = $('st-turn').hidden = !live; $('st-cupwrap').hidden = live;
    if (live) cup.set({ size: s.size, lid: s.lid, logo: s.art, text: $('st-note').value, sides: s.sides, logoSize: s.logoSize, theme: themeOf(c) });
    $('st-place').hidden = !(blank && s.logo && !s.pdf);
    document.querySelectorAll('[data-ls]').forEach((b) => b.setAttribute('aria-checked', b.dataset.ls === s.logoSize)); document.querySelectorAll('[data-sides]').forEach((b) => b.setAttribute('aria-checked', +b.dataset.sides === s.sides));
    const on = !!s.logo && !s.pdf && blank;
    $('st-logo-cup').hidden = !on; if (on) $('st-logo-cup').src = s.logo;
    $('st-hint').textContent = `${s.pale && on ? 'Logonuz beyaz olduğu için bardakta koyu gösterdik. ' : ''}${blank ? '' : 'Örnek tasarım; isim, tarih ve fotoğraf size göre değişir. '}Bu görsel temsilidir. Siparişinizden sonra gerçek tasarımı size gönderir, onayınız olmadan baskıya geçmeyiz.`;
    $('st-file').innerHTML = s.up ? '<span class="spin spin--dark"></span><span>Yükleniyor</span>' : s.logoName ? `${s.logo && !s.pdf ? `<img src="${esc(s.logo)}" alt="">` : '<i class="fas fa-file" aria-hidden="true"></i>'}<span>${esc(s.logoName)}</span><em>Değiştir</em>` : '<i class="fas fa-arrow-up-from-bracket" aria-hidden="true"></i><span>' + (blank ? 'Logonuzu yükleyin' : 'Fotoğraf veya logo yükleyin') + '</span><em>PNG, JPG, PDF</em>';
    $('st-file-del').hidden = !s.logoName;
    $('st-unit').textContent = s.quote ? '100.000 adet ve üstü' : ok ? `${money(v.price)} × ${s.qty.toLocaleString('tr-TR')} adet${boxText(s.qty) ? ` (${boxText(s.qty)})` : ''}` : '';
    $('st-total').textContent = s.quote ? 'Özel teklif' : ok ? money(v.price * s.qty) : 'Stokta yok';
    if (!s.sent) $('st-add').textContent = s.quote ? 'Teklif iste' : 'Sepete ekle';
    $('st-add').disabled = (!ok && !s.quote) || s.up || !!s.sent;
}

async function pickFile(file) {
    const err = $('st-file-err'); err.hidden = true;
    if (!file) return;
    s.up = true; update();
    try { const r = await uploadDesign(file); s.logo = r.url; s.logoName = r.name; s.pdf = r.pdf; s.art = null; s.pale = false;
        if (!r.pdf && cup) { try { const { prepareLogo } = await loadCup3d(), a = await prepareLogo(r.url); s.art = a.canvas; s.pale = a.white; } catch { /* fotoğraf görünümü */ } }
        if (r.pdf) { err.textContent = 'PDF yüklendi. Tasarımı ekibimiz bardağa yerleştirip onayınıza sunacak.'; err.hidden = false; } }
    catch (e) { err.textContent = e.message; err.hidden = false; }
    s.up = false; $('st-input').value = ''; update();
    if (s.art && isBlank(concept())) { cup?.showOff(); if (matchMedia('(max-width: 768px)').matches) document.querySelector('.st-stage').scrollIntoView({ block: 'center', behavior: 'smooth' }); }
}

/** 100.000 ve üstü: sepete değil, yönetim paneline teklif isteği olarak gider. */
async function askQuote(c, tel) {
    const btn = $('st-add'); btn.disabled = true; btn.textContent = 'Gönderiliyor';
    try {
        const r = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ quote: true, customer: { name: getCustomer().name || '', phone: tel }, item: { conceptId: c.id, variantKey: `${s.size}-${s.lid}`, note: $('st-note').value.trim().slice(0, 500), logo: s.logo, logoName: s.logoName, sides: s.sides, logoSize: s.logoSize } }) });
        const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || 'Gönderilemedi, tekrar deneyin.');
        const box = document.createElement('div'); box.className = 'st-quote'; box.setAttribute('role', 'status');
        box.innerHTML = `<i class="fas fa-circle-check" aria-hidden="true"></i><div><b>Teklif isteğiniz bize ulaştı</b><p>Fiyatı hazırlayıp ${esc(tel)} numarasından size döneceğiz. İstek numaranız ${esc(d.orderId)}.</p></div>`;
        document.querySelector('.st-quote')?.remove(); document.querySelector('.st-buy').before(box); box.scrollIntoView({ block: 'center', behavior: 'smooth' });
        s.sent = true; btn.textContent = 'Gönderildi'; setTimeout(() => { s.sent = false; update(); }, 8000);
    } catch (e) { btn.disabled = false; btn.textContent = 'Teklif iste'; $('st-phone-err').textContent = e.message; $('st-phone-err').hidden = false; }
}

function add() {
    const c = concept(), v = conceptVariant(c, s.size, s.lid); if (!v || v.stock <= 0) return;
    const tel = $('st-phone'), bad = !validPhone(tel.value);
    $('st-phone-err').hidden = !bad; tel.setAttribute('aria-invalid', bad);
    if (bad) { $('st-phone-err').textContent = 'Tasarım onayı için cep telefonunuzu yazın.'; tel.scrollIntoView({ block: 'center', behavior: 'smooth' }); tel.focus({ preventScroll: true }); return; }
    saveCustomer({ ...getCustomer(), phone: formatPhone(tel.value) });
    if (s.quote) return askQuote(c, formatPhone(tel.value));
    let preview = ''; if (cup && isBlank(c)) { try { preview = cup.snapshot(); } catch { /* görsel yok */ } }
    const item = { id: `concept-${c.id}-${Date.now()}`, isConcept: true, conceptId: String(c.id), conceptName: c.name, variantKey: `${s.size}-${s.lid}`,
        name: `${c.name} (${sizeLabel(s.size)}, ${s.lid === 'lid' ? 'kapaklı' : 'kapaksız'})`, image: conceptImage(c, s.size, s.lid), price: v.price, quantity: s.qty, note: $('st-note').value.trim().slice(0, 500), logo: s.logo, logoName: s.logoName, logoPdf: s.pdf, sides: s.sides, logoSize: s.logoSize, preview };
    window.addToCart(item);
    revealCup({ item, logoOnCup: isBlank(c), theme: themeOf(c), art: cup && isBlank(c) ? s.art : null });
}

document.addEventListener('DOMContentLoaded', () => {
    const root = $('studio');
    root.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        const d = b.dataset;
        if (d.concept) { s.id = d.concept; history.replaceState(null, '', '#' + encodeURIComponent(d.concept)); } else if (d.size) s.size = d.size; else if (d.lid) s.lid = d.lid;
        else if (d.ls) s.logoSize = d.ls; else if (d.sides) s.sides = +d.sides; else if (d.turn) return cup?.step(+d.turn);
        else if (d.q) setQty(+d.q); else if (d.step) setQty(s.qty + +d.step * QTY_STEP);
        else if (b.id === 'st-file-del') { s.logo = ''; s.logoName = ''; s.pdf = false; s.art = null; s.pale = false; $('st-file-err').hidden = true; } else if (b.id === 'st-add') return add(); else return;
        update();
    });
    // Seçenek gruplarında ok tuşları
    root.addEventListener('keydown', (e) => {
        if (!/^Arrow/.test(e.key) || e.target.getAttribute('role') !== 'radio') return;
        const g = [...e.target.parentElement.querySelectorAll('[role=radio]:not(:disabled)')], n = g[(g.indexOf(e.target) + (/Right|Down/.test(e.key) ? 1 : -1) + g.length) % g.length];
        e.preventDefault(); n.focus(); n.click();
    });
    $('st-qty').addEventListener('input', (e) => { const q = Math.floor(+e.target.value); if (q > 0) { setQty(q); update(); } });
    $('st-qty').addEventListener('blur', update);
    let wait; $('st-note').addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(update, 180); });
    $('st-3d').tabIndex = 0; $('st-3d').addEventListener('keydown', (e) => { if (/^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); cup?.step(e.key === 'ArrowRight' ? 1 : -1); } });
    $('st-phone').value = formatPhone(getCustomer().phone);
    $('st-phone').addEventListener('input', (e) => { if (e.inputType !== 'deleteContentBackward') e.target.value = formatPhone(e.target.value); if (validPhone(e.target.value)) { $('st-phone-err').hidden = true; e.target.setAttribute('aria-invalid', false); } });
    $('st-input').addEventListener('change', (e) => pickFile(e.target.files[0]));
    const drop = $('st-drop');
    ['dragover', 'dragleave', 'drop'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.toggle('is-over', t === 'dragover'); if (t === 'drop') pickFile(e.dataTransfer.files[0]); }));
    load();
    initReferences({ before: 'footer', title: 'Hazırladığımız logolu bardaklar', subtitle: 'Sizinki de böyle görünecek. Fotoğrafa dokunup yakından bakın.' }).then(() => { if (location.hash === '#referanslar') document.getElementById('referanslar')?.scrollIntoView({ behavior: 'instant' }); });
});
