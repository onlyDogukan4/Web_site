// Sipariş takibi: bu cihazdaki aktif siparişler + numara ile sorgu
const KEY = 'asmali_my_orders';
const STEPS = [
    { k: 'alindi', t: 'Sipariş Alındı', i: 'fa-clipboard-check', d: 'Siparişiniz bize ulaştı.' },
    { k: 'hazirlaniyor', t: 'Hazırlanıyor', i: 'fa-box-open', d: 'Ürünleriniz özenle hazırlanıyor.' },
    { k: 'kargoda', t: 'Kargoda', i: 'fa-truck-fast', d: 'Siparişiniz yola çıktı.' },
    { k: 'teslim', t: 'Teslim Edildi', i: 'fa-circle-check', d: 'Afiyet olsun!' },
];
const LABEL = { teklif: 'Teklif hazırlanıyor', 'onay-bekliyor': 'Onay bekliyor', alindi: 'Sipariş alındı', hazirlaniyor: 'Hazırlanıyor', kargoda: 'Kargoda', teslim: 'Teslim edildi', 'odeme-bekleniyor': 'Ödeme bekleniyor', 'odeme-reddedildi': 'Ödeme reddedildi', 'odeme-alindi': 'Ödeme alındı' };
const STEP_OF = { 'onay-bekliyor': 0, 'odeme-alindi': 0, 'odeme-bekleniyor': 0, alindi: 0, hazirlaniyor: 1, kargoda: 2, teslim: 3 };

const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (v) => (parseFloat(v) > 0 ? '₺' + parseFloat(v).toLocaleString('tr-TR', { minimumFractionDigits: 2 }) : '');
const ago = (d) => { const t = new Date(d); if (isNaN(t)) return ''; const m = Math.round((Date.now() - t) / 60000); if (m < 1) return 'az önce'; if (m < 60) return m + ' dk önce'; if (m < 1440) return Math.round(m / 60) + ' sa önce'; return t.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }); };

export function getMyOrders() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } }
export function rememberOrder(id) {
    if (!id) return;
    const l = getMyOrders().filter((x) => x !== id); l.unshift(id);
    localStorage.setItem(KEY, JSON.stringify(l.slice(0, 20)));
}

async function fetchOrder(id) {
    const r = await fetch('/api/orders?id=' + encodeURIComponent(id));
    if (r.status === 404) return null;
    if (!r.ok) throw new Error('Sunucu hatası');
    return r.json();
}

function stepper(o) {
    const cur = STEP_OF[o.status] ?? 0;
    const rejected = o.status === 'odeme-reddedildi';
    return `<ol class="tk-steps${rejected ? ' bad' : ''}">${STEPS.map((s, i) => `
        <li class="${i < cur ? 'done' : i === cur ? 'now' : ''}"><span class="dot"><i class="fas ${s.i}"></i></span><b>${s.t}</b>${i === cur ? `<small>${s.d}</small>` : ''}</li>`).join('')}</ol>`;
}

function card(o, open) {
    const cur = STEP_OF[o.status] ?? 0, pct = Math.round((cur / 3) * 100);
    const cls = o.status === 'teslim' ? 'ok' : o.status === 'odeme-reddedildi' ? 'bad' : o.status === 'kargoda' ? 'ship' : '';
    return `<article class="tk-card ${open ? 'open' : ''}" data-id="${esc(o.orderId)}">
        <button class="tk-card-head" type="button" aria-expanded="${!!open}">
            <div class="tk-card-main"><span class="tk-id">#${esc(o.orderId)}</span><span class="tk-chip ${cls}">${esc(LABEL[o.status] || o.status)}</span></div>
            <div class="tk-items">${esc(o.items || '')}</div>
            <div class="tk-bar"><i style="width:${Math.max(pct, 6)}%"></i></div>
            <div class="tk-meta"><span>${money(o.totalPrice)}</span><span>${o.lastUpdate ? 'Güncelleme: ' + ago(o.lastUpdate) : ''}</span><i class="fas fa-chevron-down"></i></div>
        </button>
        <div class="tk-card-body">${stepper(o)}
            ${o.cargo ? `<div class="tk-cargo"><div><small>${esc(o.cargo.label)} takip numarası</small><b>${esc(o.cargo.no)}</b></div><button type="button" data-copy="${esc(o.cargo.no)}">Kopyala</button>${o.cargo.url ? `<a href="${esc(o.cargo.url)}" target="_blank" rel="noopener">Kargom nerede?</a>` : ''}</div>` : ''}
            <dl class="tk-dl"><div><dt>Tahmini teslimat</dt><dd>${esc(o.estimatedDelivery || 'Bilgi bekleniyor')}</dd></div><div><dt>Sipariş sahibi</dt><dd>${esc(o.customerName || '-')}</dd></div></dl>
        </div></article>`;
}

function bindCards(root) {
    root.querySelectorAll('[data-copy]').forEach((b) => b.addEventListener('click', async () => { try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = 'Kopyalandı'; } catch { /* elle kopyalanır */ } }));
    root.querySelectorAll('.tk-card-head').forEach((b) => b.addEventListener('click', () => {
        const c = b.closest('.tk-card'); const on = c.classList.toggle('open'); b.setAttribute('aria-expanded', on);
    }));
}

async function loadMine() {
    const ids = getMyOrders();
    const list = document.getElementById('tk-list'), done = document.getElementById('tk-done');
    if (!ids.length) { document.getElementById('tk-empty').hidden = false; return; }
    list.innerHTML = '<div class="tk-skel"></div><div class="tk-skel"></div>';
    const res = await Promise.all(ids.map((id) => fetchOrder(id).catch(() => undefined)));
    const orders = res.filter(Boolean);
    const active = orders.filter((o) => o.status !== 'teslim'), fin = orders.filter((o) => o.status === 'teslim');
    list.innerHTML = active.map((o, i) => card(o, i === 0)).join('');
    document.getElementById('tk-empty').hidden = active.length > 0;
    const cnt = document.getElementById('tk-count'); cnt.hidden = !active.length; cnt.textContent = active.length;
    document.getElementById('tk-done-box').hidden = !fin.length;
    document.getElementById('tk-done-count').textContent = fin.length ? '(' + fin.length + ')' : '';
    done.innerHTML = fin.map((o) => card(o, false)).join('');
    bindCards(list); bindCards(done);
}

async function trackOrder() {
    const input = document.getElementById('order-id-input'), out = document.getElementById('tk-result');
    const id = input.value.trim().toUpperCase().replace(/^#/, '');
    if (!id) return;
    out.innerHTML = '<div class="tk-skel"></div>';
    try {
        const o = await fetchOrder(id);
        if (!o) { out.innerHTML = '<div class="tk-nf"><i class="fas fa-circle-question"></i> Bu numarayla sipariş bulunamadı. Lütfen numarayı kontrol edin.</div>'; return; }
        out.innerHTML = card(o, true); bindCards(out); rememberOrder(o.orderId); loadMine();
    } catch { out.innerHTML = '<div class="tk-nf">Sipariş bilgisi şu an alınamıyor. Lütfen biraz sonra tekrar deneyin.</div>'; }
}

function switchTab(name) {
    document.querySelectorAll('.tk-tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === name));
    document.getElementById('tk-mine').hidden = name !== 'mine';
    document.getElementById('tk-find').hidden = name !== 'find';
}

document.addEventListener('DOMContentLoaded', () => {
    if (localStorage.getItem('theme') === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    document.querySelectorAll('.tk-tab').forEach((t) => t.addEventListener('click', () => switchTab(t.dataset.tab)));
    document.querySelectorAll('[data-goto]').forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.goto)));
    const q = new URLSearchParams(location.search).get('id');
    if (q) { document.getElementById('order-id-input').value = q; switchTab('find'); trackOrder(); }
    loadMine();
    setInterval(() => { if (!document.hidden && !document.getElementById('tk-mine').hidden) loadMine(); }, 60000);
});

Object.assign(window, { trackOrder });
