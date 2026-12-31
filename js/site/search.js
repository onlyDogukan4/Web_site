// Site araması: yazdıkça ürün, tasarım ve sayfaları gösterir. Bütün sayfalarda aynıdır.
import { loadCatalog } from '../cart/catalog.js';
import { unitPrice } from '../../lib/pricing.js';
import { plain } from '../../lib/text.js';

const $ = (id) => document.getElementById(id);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PAGES = [
    ['Bardağını tasarla', 'konsept-bardaklar.html', 'logo logolu ozel tasarim baski bardak yaptir konsept kisiye ozel', 'fa-pen-nib'],
    ['100.000 adet ve üstü için özel teklif', 'konsept-bardaklar.html?adet=100000', 'teklif toptan yuksek adet 100 bin 100000 fiyat al', 'fa-file-signature'],
    ['Tüm ürünler', 'urunler.html', 'urunler urun liste bardak kapak karistirici fiyat', 'fa-box'],
    ['Sipariş takibi', 'takip.html', 'siparis takip kargo nerede durum numara', 'fa-truck-fast'],
    ['Sıkça sorulan sorular', 'sss.html', 'kargo teslimat ucretsiz sss soru yardim odeme havale eft', 'fa-circle-question'],
    ['İptal ve iade', 'iptal-iade.html', 'iade iptal degisim cayma', 'fa-rotate-left'],
    ['İletişim', 'iletisim.html', 'iletisim telefon adres whatsapp nerede konum ara', 'fa-phone'],
    ['Hakkımızda', 'about.html', 'hakkimizda firma asmali ambalaj bor nigde', 'fa-industry'],
];
let last = null, seq = 0;
const ov = $('search-overlay');

async function draw() {
    const my = ++seq, { products = [], concepts = [], campaigns = [] } = await loadCatalog(); if (my !== seq) return;
    const q = plain($('search-input').value), box = $('search-results');
    const words = q.split(' ').filter(Boolean), hit = (t) => { const k = plain(t); return words.every((w) => k.includes(w)); };
    const pr = products.filter((p) => hit(`${p.name_tr} ${p.name_en || ''} ${p.description_tr || ''}`)).sort((a, b) => (a.status === 'oos') - (b.status === 'oos')).slice(0, 5);
    const co = concepts.filter((c) => c.published !== false && hit(`${c.name} ${c.desc_tr || ''} bardak tasarim logolu konsept`)).slice(0, q ? 5 : 0);
    const pg = PAGES.filter(([n, , k]) => hit(`${n} ${k}`)).slice(0, q ? 3 : 2);
    const row = (href, img, name, sub, cls = '') => `<a class="sr-row ${cls}" href="${esc(href)}">${img}<span><b>${esc(name)}</b><small>${esc(sub)}</small></span><i class="fas fa-chevron-right" aria-hidden="true"></i></a>`;
    const pic = (s) => `<img src="${esc(s)}" alt="">`;
    box.innerHTML = pr.map((p) => row(`urunler.html#p-${encodeURIComponent(p.id)}`, pic(p.image || 'images/bardak.png'), p.name_tr, p.status === 'oos' ? 'Stokta yok' : '₺' + unitPrice(p, 1, campaigns).toLocaleString('tr-TR'), p.status === 'oos' ? 'is-oos' : '')).join('')
        + co.map((c) => row(`konsept-bardaklar.html#${encodeURIComponent(c.id)}`, pic(c.base_image), c.name, 'Logonuzla tasarlayın')).join('')
        + pg.map(([n, u, , i]) => row(u, `<em><i class="fas ${i}" aria-hidden="true"></i></em>`, n, 'Sayfa')).join('')
        || `<p class="sr-none">“${esc($('search-input').value)}” için sonuç yok. <a href="konsept-bardaklar.html">Bardağınızı tasarlayın</a> ya da <button type="button" data-chat>Mr. Karton'a sorun</button>.</p>`;
}
export function openSearch(q = '') {
    if (!ov) return; last = document.activeElement; ov.hidden = false; document.body.classList.add('sr-open');
    $('search-input').value = q; $('search-input').focus(); draw();
}
function close() { if (!ov || ov.hidden) return; ov.hidden = true; document.body.classList.remove('sr-open'); last?.focus?.({ preventScroll: true }); }

if (ov) {
    document.body.appendChild(ov);
    $('open-search')?.addEventListener('click', () => openSearch());
    $('close-search').addEventListener('click', close);
    $('search-input').addEventListener('input', draw);
    $('site-search').addEventListener('submit', (e) => { e.preventDefault(); $('search-results').querySelector('a')?.click(); });
    ov.addEventListener('click', (e) => { if (e.target === ov) close(); if (e.target.closest('[data-chat]')) { const t = $('search-input').value; close(); window.asmaliChat?.say(t); } if (e.target.closest('a')) close(); });
    ov.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') close();
        if (!/^Arrow(Up|Down)$/.test(e.key)) return;
        e.preventDefault(); const l = [$('search-input'), ...ov.querySelectorAll('.sr-row')], i = l.indexOf(document.activeElement); l[(i + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length].focus();
    });
    const q = new URLSearchParams(location.search).get('ara'); if (q) openSearch(q);
}
// Aramadan gelen ürün: karta git ve vurgula
function showCard() { const m = location.hash.match(/^#p-(.+)/), el = m && document.getElementById('p-' + decodeURIComponent(m[1])); if (!el) return; el.scrollIntoView({ block: 'center' }); el.classList.add('is-found'); setTimeout(() => el.classList.remove('is-found'), 2600); }
window.addEventListener('hashchange', showCard); window.addEventListener('asmali:products', () => setTimeout(showCard, 60));
window.openSearch = openSearch;
