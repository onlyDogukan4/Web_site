// Sipariş ekranı: her sipariş tek kartta. Değişiklikler tek siparişe yazılır (PATCH), yeni gelen siparişleri ezmez.
import { Admin } from './state.js';
import { getToken } from './net.js';
import { CARRIERS, cargoInfo } from '../../lib/cargo.js';

const $ = (id) => document.getElementById(id);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (v) => '₺' + (parseFloat(v) || 0).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const paid = (o) => o.paid === true || !!o.paymentReceivedAt || ['odeme-alindi', 'onay-bekliyor'].includes(o.status);
const FLOW = [['alindi', 'Sipariş alındı'], ['hazirlaniyor', 'Hazırlanıyor'], ['kargoda', 'Kargoda'], ['teslim', 'Teslim edildi']];
const stage = (o) => (FLOW.some(([k]) => k === o.status) ? o.status : 'alindi');
const TABS = [['open', 'Açık', (o) => stage(o) !== 'teslim'], ['pay', 'Ödeme bekliyor', (o) => !paid(o) && !isQuote(o) && stage(o) !== 'teslim'], ['quote', 'Teklif isteyen', (o) => isQuote(o)], ['prep', 'Hazırlanacak', (o) => paid(o) && ['alindi', 'hazirlaniyor'].includes(stage(o))], ['ship', 'Kargoda', (o) => stage(o) === 'kargoda'], ['done', 'Biten', (o) => stage(o) === 'teslim'], ['all', 'Tümü', () => true]];
const isQuote = (o) => o.status === 'teklif';
let tab = 'open';

export function renderOrders() {
    const box = $('o-list'); if (!box) return;
    if (box.contains(document.activeElement) && document.activeElement.matches('input, select')) return;   // yazarken yenileme
    $('o-tabs').innerHTML = TABS.map(([k, l, f]) => `<button type="button" role="tab" aria-selected="${k === tab}" data-tab="${k}">${l} <b>${Admin.orders.filter(f).length}</b></button>`).join('');
    const q = $('o-search').value.toLocaleLowerCase('tr').trim(), f = TABS.find((t) => t[0] === tab)[2];
    const list = Admin.orders.filter((o) => (q ? [o.orderId, o.customerName, o.customerPhone, o.items].some((x) => String(x || '').toLocaleLowerCase('tr').includes(q)) : f(o))).sort((a, b) => new Date(b.lastUpdate || 0) - new Date(a.lastUpdate || 0));
    box.innerHTML = list.slice(0, 80).map(card).join('') || `<div class="o-empty"><i class="fas fa-box-open"></i><h3>${q ? 'Sonuç yok' : 'Bu listede sipariş yok'}</h3><p>${q ? 'Başka bir ad ya da numara deneyin.' : 'Yeni sipariş geldiğinde burada görünür.'}</p></div>`;
}

function card(o) {
    const st = stage(o), i = FLOW.findIndex(([k]) => k === st), next = FLOW[i + 1], tel = String(o.customerPhone || '').replace(/\D/g, '').replace(/^0/, '90').replace(/^5/, '905');
    const cg = cargoInfo(o.cargo);
    const custom = (o.cartData || []).filter((x) => x.isConcept), rest = (o.cartData || []).filter((x) => !x.isConcept);
    const id = esc(o.orderId), msg = encodeURIComponent(`Merhaba ${o.customerName || ''}, Asmalı Ambalaj'dan ${o.orderId} numaralı ${isQuote(o) ? 'teklif isteğiniz' : 'siparişiniz'} için yazıyoruz.${cg ? ` Siparişiniz kargoda. ${cg.label} takip no: ${cg.no} ${cg.url}` : ''}`);
    return `<article class="o-card ${paid(o) ? '' : 'is-unpaid'}">
        <header><div><b class="o-id">${id}</b><span class="muted">${o.lastUpdate ? new Date(o.lastUpdate).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : ''}</span></div><strong>${isQuote(o) ? 'Özel teklif isteği' : money(o.totalPrice)}</strong></header>
        <div class="o-body"><div class="o-who"><h3>${esc(o.customerName || 'İsimsiz')}</h3>${o.customerPhone ? `<p>${esc(o.customerPhone)}</p>` : ''}${o.customerAddress ? `<p>${esc(o.customerAddress)}</p>` : ''}${o.customerEmail ? `<p>${esc(o.customerEmail)}</p>` : ''}
            ${tel ? `<div class="o-links"><a class="btn btn-wa" target="_blank" rel="noopener" href="https://wa.me/${tel}?text=${msg}"><i class="fab fa-whatsapp"></i> Yaz</a><a class="btn btn-secondary" href="tel:+${tel}"><i class="fas fa-phone"></i> Ara</a></div>` : ''}</div>
        <div class="o-items">${custom.map((x) => `<div class="o-cup">${x.logo ? (/dosya|\.pdf$/i.test(x.logoName || '') ? '<div class="o-file"><i class="fas fa-file-pdf"></i></div>' : `<img src="${esc(x.logo)}" alt="Müşteri logosu">`) : '<div class="o-file"><i class="fas fa-image"></i></div>'}<div><b>${Number(x.quantity).toLocaleString('tr-TR')}${isQuote(o) ? '+' : ''} adet ${esc(x.name)}</b>${x.note ? `<p class="o-note">Bardakta yazacak: ${esc(x.note)}</p>` : ''}${x.logo && x.sides ? `<p class="muted">Logo ${x.sides === 2 ? 'iki yüzde' : 'tek yüzde'}, ${({ s: 'küçük', m: 'orta', l: 'büyük' })[x.logoSize] || 'orta'} boy</p>` : ''}${x.logo ? `<a href="${esc(x.logo)}${x.logo.includes('?f=') ? '&dl=1' : ''}" download>Logoyu indir</a>` : '<p class="o-warn">Logo yüklenmedi, müşteriye sorun</p>'}</div></div>`).join('')}
            ${(custom.length || rest.length) ? rest.map((x) => `<p>${x.quantity} × ${esc(x.name)}</p>`).join('') : `<p>${esc(o.items)}</p>`}</div></div>
        ${isQuote(o) ? `<footer><p class="muted">Fiyatı WhatsApp'tan iletin. Anlaşınca "Elle sipariş ekle" ile siparişe çevirin.</p><button type="button" class="o-del" onclick="deleteOrder('${id}')" aria-label="Teklif isteğini sil"><i class="fas fa-trash-can"></i></button></footer></article>` : `<div class="o-cargo"><i class="fas fa-truck-fast"></i><select data-cargo="${id}" aria-label="Kargo firması"><option value="">Kargo firması</option>${CARRIERS.map((c) => `<option value="${c.id}" ${c.id === o.cargo?.company ? 'selected' : ''}>${c.label}</option>`).join('')}</select><input type="text" data-cargono="${id}" value="${esc(o.cargo?.no || '')}" placeholder="Takip numarası" aria-label="Kargo takip numarası" maxlength="40"><button type="button" class="btn btn-secondary" data-o="${id}" data-do="cargo">Kaydet</button>${cg ? '<span class="muted">Müşteri takip sayfasında görüyor</span>' : ''}</div>
        <footer><button type="button" class="o-pay ${paid(o) ? 'on' : ''}" data-o="${id}" data-do="paid" aria-pressed="${paid(o)}"><i class="fas ${paid(o) ? 'fa-circle-check' : 'fa-clock'}"></i> ${paid(o) ? 'Ödendi' : 'Ödeme bekleniyor'}</button>
            <div class="o-flow">${FLOW.map(([k, l], n) => `<button type="button" class="${n < i ? 'done' : n === i ? 'on' : ''}" data-o="${id}" data-do="${k}">${l}</button>`).join('')}</div>
            <label class="o-date">Tahmini teslim <input type="date" data-o="${id}" value="${/^\d{4}-/.test(o.estimatedDelivery || '') ? esc(o.estimatedDelivery) : ''}"></label>
            ${next ? `<button type="button" class="btn btn-primary" data-o="${id}" data-do="${next[0]}">${next[1]} yap</button>` : ''}<button type="button" class="o-del" onclick="deleteOrder('${id}')" aria-label="Siparişi sil"><i class="fas fa-trash-can"></i></button></footer></article>`}`;
}

async function patch(id, body) {
    const o = Admin.orders.find((x) => x.orderId === id), before = { ...o };
    Object.assign(o, body); if (body.paid === false) { delete o.paymentReceivedAt; if (['odeme-alindi', 'onay-bekliyor'].includes(o.status)) o.status = body.status = 'alindi'; } renderOrders();
    try { const r = await fetch('/api/orders', { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId: id, ...body }) }); if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || r.status); say('Kaydedildi'); }
    catch (e) { Object.assign(o, before); renderOrders(); say('Kaydedilemedi: ' + e.message, true); }
}
export function say(m, bad) { const t = $('toast'); t.textContent = m; t.classList.toggle('is-bad', !!bad); t.classList.add('show'); clearTimeout(say.t); say.t = setTimeout(() => t.classList.remove('show'), 2600); }

export async function pollOrders() {
    if (document.hidden || !sessionStorage.getItem('adm_token')) return;
    try {
        const r = await fetch('/api/orders'); if (!r.ok) return;
        const list = await r.json(), old = new Set(Admin.orders.map((o) => o.orderId)), fresh = list.filter((o) => !old.has(o.orderId));
        Admin.orders = list; Admin.knownOrderIds = list.map((o) => o.orderId); renderOrders();
        if (fresh.length) { say(`${fresh.length} yeni sipariş geldi`); document.title = `(${fresh.length}) Yeni sipariş`; }
    } catch { /* bir sonraki turda */ }
}

if ($('o-list')) {
    $('o-tabs').addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) { tab = b.dataset.tab; renderOrders(); } });
    $('o-search').addEventListener('input', renderOrders);
    $('o-list').addEventListener('click', (e) => { const b = e.target.closest('[data-do]'); if (!b) return; const o = Admin.orders.find((x) => x.orderId === b.dataset.o); if (b.dataset.do === 'cargo') { const box = b.closest('.o-cargo'), company = box.querySelector('select').value, no = box.querySelector('input').value.trim(); if (no && !company) return say('Kargo firmasını seçin', true); if (company && !no) return say('Takip numarasını yazın', true); b.focus(); return patch(o.orderId, { cargo: { company, no }, ...(no && stage(o) !== 'teslim' ? { status: 'kargoda' } : {}) }); } if (b.dataset.do === 'paid') { if (paid(o) && !confirm('Ödeme işareti kaldırılsın mı?')) return; patch(o.orderId, { paid: !paid(o) }); } else patch(o.orderId, { status: b.dataset.do }); });
    $('o-list').addEventListener('change', (e) => { if (e.target.type === 'date') patch(e.target.dataset.o, { estimatedDelivery: e.target.value }); });
    setInterval(pollOrders, 25000); document.addEventListener('visibilitychange', () => { if (!document.hidden) { document.title = 'Asmalı Ambalaj | Yönetim'; pollOrders(); } });
}

/** "Bu cihaza bildirim gelsin" kutusu */
export async function renderPushBox() {
    const el = $('push-box'), P = window.AsmaliPush; if (!el || !P) return;
    const on = (await P.state().catch(() => 'yok')) === 'acik';
    el.classList.toggle('is-on', on);
    el.innerHTML = on ? '<i class="fas fa-bell"></i><span>Yeni siparişler bu cihaza bildirim olarak geliyor.</span><button type="button" class="btn btn-secondary">Kapat</button>'
        : '<i class="fas fa-bell"></i><span><b>Yeni sipariş gelince haberiniz olsun.</b> Panel kapalıyken de bu cihaza bildirim gelir. Telefonunuzda da ayrıca açın.</span><button type="button" class="btn btn-primary">Bildirimleri aç</button>';
    el.querySelector('button').onclick = async (e) => {
        e.target.disabled = true;
        try { await (on ? P.disable(getToken()) : P.enable(getToken())); say(on ? 'Bildirim kapatıldı' : 'Bildirim açıldı, deneme mesajı gönderildi'); } catch (x) { say(x.message, true); }
        renderPushBox();
    };
}
renderPushBox();
