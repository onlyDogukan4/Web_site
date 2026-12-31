// Bardak tasarım ekranı: tek panelde konsept, boy, kapak, adet, yazı ve logo.
import { CUP_SIZES, QTY_PRESETS, conceptVariant, conceptImage, sizeLabel } from '../../lib/cups.js';
import { uploadDesign } from '../site/image.js';
import { revealCup } from '../site/reveal.js';
import { initReferences } from './references.js';

const $ = (id) => document.getElementById(id);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => '₺' + Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const s = { concepts: [], id: '', size: '6.5oz', lid: 'nolid', qty: 100, logo: '', logoName: '', pdf: false, up: false };
const concept = () => s.concepts.find((c) => c.id === s.id);
const isBlank = (c) => /special/.test(c?.base_image || '');   // baskısız bardak: logo canlı gösterilir

async function load() {
    try {
        const r = await fetch('/api/concepts'); if (!r.ok) throw new Error(r.status);
        s.concepts = (await r.json()).filter((c) => c.published !== false && CUP_SIZES.some((z) => conceptVariant(c, z.id, 'nolid') || conceptVariant(c, z.id, 'lid')));
        s.concepts.sort((a, b) => isBlank(b) - isBlank(a));   // kendi logosu en başta
    } catch { s.concepts = []; }
    if (!s.concepts.length) {
        $('studio').innerHTML = '<div class="st-empty"><h2>Tasarımlar şu an yüklenemedi</h2><p>Sayfayı yenileyin ya da bize yazın, siparişi birlikte oluşturalım.</p><a class="btn" href="https://wa.me/905304640120" target="_blank" rel="noopener">WhatsApp\'tan yazın</a></div>';
        return;
    }
    const want = decodeURIComponent(location.hash.replace(/^#(cat-)?/, '')) || new URLSearchParams(location.search).get('konsept');
    s.id = (s.concepts.find((c) => c.id === want) || s.concepts.find(isBlank) || s.concepts[0]).id;
    draw();
}

function draw() {
    $('st-concepts').innerHTML = s.concepts.map((c) => `<button type="button" role="radio" aria-checked="${c.id === s.id}" data-concept="${esc(c.id)}"><img src="${esc(c.base_image)}" alt=""><span>${esc(c.name)}</span></button>`).join('');
    $('st-sizes').innerHTML = CUP_SIZES.map((z) => `<button type="button" role="radio" data-size="${z.id}"><i style="--h:${z.scale}" aria-hidden="true"></i><b>${z.label}</b><small>${z.use}</small></button>`).join('');
    $('st-qtys').innerHTML = QTY_PRESETS.map((q) => `<button type="button" data-q="${q}">${q}</button>`).join('');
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
    $('st-name').textContent = c.name; $('st-desc').textContent = c.desc_tr || '';
    const img = $('st-cup'), src = conceptImage(c, s.size, s.lid);
    if (img.getAttribute('src') !== src) { img.src = src; img.alt = `${c.name} bardak`; }
    $('st-cupwrap').style.setProperty('--scale', CUP_SIZES.find((z) => z.id === s.size)?.scale || 1);
    const on = !!s.logo && !s.pdf && isBlank(c);
    $('st-logo-cup').hidden = !on; if (on) $('st-logo-cup').src = s.logo;
    $('st-hint').textContent = on ? 'Temsili görünüm. Son tasarımı onayınıza sunarız.' : isBlank(c) ? 'Logonuzu yükleyin, bardakta görün.' : 'Örnek tasarım. İsim, tarih ve fotoğraf size göre değişir.';
    $('st-file').innerHTML = s.up ? '<span class="spin spin--dark"></span><span>Yükleniyor</span>' : s.logoName ? `${s.logo && !s.pdf ? `<img src="${esc(s.logo)}" alt="">` : '<i class="fas fa-file" aria-hidden="true"></i>'}<span>${esc(s.logoName)}</span><em>Değiştir</em>` : '<i class="fas fa-arrow-up-from-bracket" aria-hidden="true"></i><span>Telefonunuzdan veya bilgisayarınızdan seçin</span><em>PNG, JPG, PDF</em>';
    $('st-file-del').hidden = !s.logoName;
    $('st-unit').textContent = ok ? `${money(v.price)} × ${s.qty.toLocaleString('tr-TR')} adet` : '';
    $('st-total').textContent = ok ? money(v.price * s.qty) : 'Stokta yok';
    $('st-add').disabled = !ok || s.up;
}

async function pickFile(file) {
    const err = $('st-file-err'); err.hidden = true;
    if (!file) return;
    s.up = true; update();
    try { const r = await uploadDesign(file); s.logo = r.url; s.logoName = r.name; s.pdf = r.pdf; if (r.pdf) { err.textContent = 'PDF yüklendi. Tasarımı ekibimiz bardağa yerleştirip onayınıza sunacak.'; err.hidden = false; } }
    catch (e) { err.textContent = e.message; err.hidden = false; }
    s.up = false; $('st-input').value = ''; update();
}

function add() {
    const c = concept(), v = conceptVariant(c, s.size, s.lid); if (!v || v.stock <= 0) return;
    const item = { id: `concept-${c.id}-${Date.now()}`, isConcept: true, conceptId: String(c.id), conceptName: c.name, variantKey: `${s.size}-${s.lid}`,
        name: `${c.name} (${sizeLabel(s.size)}, ${s.lid === 'lid' ? 'kapaklı' : 'kapaksız'})`, image: conceptImage(c, s.size, s.lid), price: v.price, quantity: s.qty, note: $('st-note').value.trim().slice(0, 500), logo: s.logo, logoName: s.logoName, logoPdf: s.pdf };
    window.addToCart(item);
    revealCup({ item, logoOnCup: isBlank(c) });
}

document.addEventListener('DOMContentLoaded', () => {
    const root = $('studio');
    root.addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (!b) return;
        const d = b.dataset;
        if (d.concept) { s.id = d.concept; history.replaceState(null, '', '#' + encodeURIComponent(d.concept)); } else if (d.size) s.size = d.size; else if (d.lid) s.lid = d.lid;
        else if (d.q) s.qty = +d.q; else if (d.step) s.qty = Math.min(10000, Math.max(1, s.qty + +d.step));
        else if (b.id === 'st-file-del') { s.logo = ''; s.logoName = ''; s.pdf = false; $('st-file-err').hidden = true; } else if (b.id === 'st-add') return add(); else return;
        update();
    });
    // Seçenek gruplarında ok tuşları
    root.addEventListener('keydown', (e) => {
        if (!/^Arrow/.test(e.key) || e.target.getAttribute('role') !== 'radio') return;
        const g = [...e.target.parentElement.querySelectorAll('[role=radio]:not(:disabled)')], n = g[(g.indexOf(e.target) + (/Right|Down/.test(e.key) ? 1 : -1) + g.length) % g.length];
        e.preventDefault(); n.focus(); n.click();
    });
    $('st-qty').addEventListener('input', (e) => { const q = Math.floor(+e.target.value); if (q > 0) { s.qty = Math.min(10000, q); update(); } });
    $('st-qty').addEventListener('blur', update);
    $('st-input').addEventListener('change', (e) => pickFile(e.target.files[0]));
    const drop = $('st-drop');
    ['dragover', 'dragleave', 'drop'].forEach((t) => drop.addEventListener(t, (e) => { e.preventDefault(); drop.classList.toggle('is-over', t === 'dragover'); if (t === 'drop') pickFile(e.dataTransfer.files[0]); }));
    load();
    initReferences({ before: 'footer', id: 'konsept-vitrini', title: 'Hazırladığımız logolu bardaklar', subtitle: 'Sizinki de böyle görünecek. Fotoğrafa dokunup yakından bakın.' });
});
