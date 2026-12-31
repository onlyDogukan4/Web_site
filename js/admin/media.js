// Hikayeler ve referanslar. Kayıtlar taslağa yazılır, üstteki YAYINLA ile siteye çıkar.
import { say } from './orders-view.js';
import { refreshPub } from './net.js';

const $ = (id) => document.getElementById(id);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const S = { stories: [], references: [] };
const PAGES = [['', 'Düğme yok'], ['konsept-bardaklar.html', 'Bardağını Tasarla'], ['index.html#urunler', 'Ürünler'], ['takip.html', 'Sipariş takibi'], ['sss.html', 'Sık sorulanlar'], ['konsept-bardaklar.html#dugun', 'Düğün bardağı'], ['konsept-bardaklar.html#yilbasi', 'Yılbaşı bardağı'], ['konsept-bardaklar.html#dogum-gunu', 'Doğum günü bardağı']];
let openId = '', timer = {};

const shrink = (file, max = 1400) => new Promise((ok, no) => { const u = URL.createObjectURL(file), i = new Image(); i.onload = () => { const k = Math.min(1, max / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', 0.84)); }; i.onerror = () => no(new Error('Görsel açılamadı')); i.src = u; });

export async function loadMedia() {
    for (const k of ['stories', 'references']) { try { const r = await fetch('/api/' + k); const d = r.ok ? await r.json() : []; S[k] = Array.isArray(d) ? d : []; } catch { S[k] = []; } }
    draw();
}
async function save(k, redraw = false) {
    clearTimeout(timer[k]);
    try {
        const r = await fetch('/api/' + k, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(S[k]) });
        if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || r.status);
        if (redraw) { const d = await (await fetch('/api/' + k)).json(); if (Array.isArray(d)) S[k] = d; draw(); }
        say('Taslağa kaydedildi. Siteye çıkması için YAYINLA\'ya basın.'); refreshPub();
    } catch (e) { say('Kaydedilemedi: ' + e.message, true); }
}
const later = (k) => { clearTimeout(timer[k]); timer[k] = setTimeout(() => save(k), 900); };
const move = (a, i, d) => { const j = i + d; if (j >= 0 && j < a.length) [a[i], a[j]] = [a[j], a[i]]; };
const tools = (k, i, s = '') => `<div class="m-tools"><button type="button" data-k="${k}" data-i="${i}" data-s="${s}" data-m="up" aria-label="Öne al"><i class="fas fa-arrow-${s === '' && k === 'references' ? 'left' : 'up'}"></i></button><button type="button" data-k="${k}" data-i="${i}" data-s="${s}" data-m="down" aria-label="Sona al"><i class="fas fa-arrow-${s === '' && k === 'references' ? 'right' : 'down'}"></i></button><button type="button" data-k="${k}" data-i="${i}" data-s="${s}" data-m="del" aria-label="Sil"><i class="fas fa-trash-can"></i></button></div>`;
const field = (k, i, s, f, label, v, tag = 'input') => `<label>${label}${tag === 'textarea' ? `<textarea rows="2" data-k="${k}" data-i="${i}" data-s="${s}" data-f="${f}">${esc(v)}</textarea>` : `<input data-k="${k}" data-i="${i}" data-s="${s}" data-f="${f}" value="${esc(v)}">`}</label>`;

function draw() {
    if ($('ref-list')) $('ref-list').innerHTML = S.references.map((x, i) => `<div class="m-card"><label class="m-img"><img src="${esc(x.image)}" alt=""><span>Değiştir</span><input type="file" accept="image/*" hidden data-k="references" data-i="${i}" data-s=""></label>${field('references', i, '', 'name', 'Firma adı', x.name)}${field('references', i, '', 'note', 'Kısa not', x.note)}<label class="m-check"><input type="checkbox" data-k="references" data-i="${i}" data-s="" data-f="active" ${x.active !== false ? 'checked' : ''}> Sitede göster</label>${tools('references', i)}</div>`).join('');
    if ($('st-list')) $('st-list').innerHTML = S.stories.map((x, i) => `<details class="m-story" ${x.id === openId ? 'open' : ''} data-id="${esc(x.id)}"><summary><img src="${esc(x.cover || x.slides?.[0]?.image || '')}" alt=""><b>${esc(x.title || 'Başlıksız')}</b><span class="muted">${(x.slides || []).length} ekran${x.active === false ? ', gizli' : ''}</span></summary>
        <div class="m-storyhead">${field('stories', i, '', 'title', 'Yuvarlağın altındaki ad', x.title)}<label class="btn btn-secondary">Kapak görseli<input type="file" accept="image/*" hidden data-k="stories" data-i="${i}" data-s="cover"></label><label class="m-check"><input type="checkbox" data-k="stories" data-i="${i}" data-s="" data-f="active" ${x.active !== false ? 'checked' : ''}> Sitede göster</label>${tools('stories', i)}</div>
        <div class="media-grid">${(x.slides || []).map((s, n) => `<div class="m-card"><label class="m-img"><img src="${esc(s.image || '')}" alt=""><span>Değiştir</span><input type="file" accept="image/*" hidden data-k="stories" data-i="${i}" data-s="${n}"></label>${field('stories', i, n, 'title', 'Başlık', s.title)}${field('stories', i, n, 'text', 'Yazı', s.text, 'textarea')}<label>Düğme nereye gitsin?<select data-k="stories" data-i="${i}" data-s="${n}" data-f="link">${PAGES.map(([v, l]) => `<option value="${v}" ${v === (s.link || '') ? 'selected' : ''}>${l}</option>`).join('')}</select></label>${s.link ? field('stories', i, n, 'btn', 'Düğme yazısı', s.btn) : ''}${tools('stories', i, n)}</div>`).join('')}
        <label class="m-add"><i class="fas fa-plus"></i> Ekran ekle<input type="file" accept="image/*" hidden data-k="stories" data-i="${i}" data-s="new"></label></div></details>`).join('');
}
const target = (d) => (d.s === '' ? S[d.k][d.i] : S[d.k][d.i].slides[d.s]);

export function addStory() { openId = 'h-' + Date.now(); S.stories.unshift({ id: openId, title: 'Yeni hikaye', cover: '', active: false, slides: [] }); draw(); say('Hikaye eklendi. Önce ekran ekleyin, sonra "Sitede göster"i işaretleyin.'); }
export async function addReferences(files) {
    try { for (const f of [...files].slice(0, 8)) S.references.unshift({ id: 'r-' + Date.now() + Math.random().toString(36).slice(2, 5), image: await shrink(f, 1200), name: '', note: '', active: true }); await save('references', true); } catch (e) { say(e.message, true); }
}
for (const id of ['st-list', 'ref-list']) {
    const el = $(id); if (!el) continue;
    el.addEventListener('toggle', (e) => { if (e.target.open) openId = e.target.dataset.id; }, true);
    el.addEventListener('input', (e) => { const d = e.target.dataset; if (!d.f || e.target.type === 'checkbox' || e.target.tagName === 'SELECT') return; target(d)[d.f] = e.target.value; later(d.k); });
    el.addEventListener('change', async (e) => {
        const t = e.target, d = t.dataset; if (!d.k) return;
        if (t.type === 'checkbox') { target(d).active = t.checked; return save(d.k, true); }
        if (t.tagName === 'SELECT') { const s = target(d); s.link = t.value; s.btn = t.value ? s.btn || t.selectedOptions[0].text : ''; return save(d.k, true); }
        if (t.type !== 'file' || !t.files[0]) return;
        try {
            const img = await shrink(t.files[0]); say('Yükleniyor');
            if (d.s === 'new') { const x = S.stories[d.i]; x.slides.push({ image: img, title: 'Başlık yazın', text: '' }); x.cover ||= img; } else if (d.s === 'cover') S.stories[d.i].cover = img; else target(d).image = img;
            await save(d.k, true);
        } catch (x) { say(x.message, true); }
    });
    el.addEventListener('click', (e) => {
        const b = e.target.closest('[data-m]'); if (!b) return; e.preventDefault();
        const { k, i, s, m } = b.dataset, arr = s === '' ? S[k] : S[k][i].slides, n = +(s === '' ? i : s);
        if (m === 'del') { if (!confirm('Silinsin mi? Yayınlayana kadar sitede görünmeye devam eder.')) return; arr.splice(n, 1); } else move(arr, n, m === 'up' ? -1 : 1);
        draw(); save(k);
    });
}
