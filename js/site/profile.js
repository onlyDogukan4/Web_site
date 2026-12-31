// Profil penceresi: bilgiler + bu cihazdan verilen siparişler
import { getCustomer, saveCustomer, clearCustomer, customerForm, bindCustomerForm } from './customer.js';

const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (id) => document.getElementById(id);
const LABEL = { 'onay-bekliyor': 'Onay bekliyor', alindi: 'Sipariş alındı', hazirlaniyor: 'Hazırlanıyor', kargoda: 'Kargoda', teslim: 'Teslim edildi', 'odeme-alindi': 'Ödeme alındı' };
let last = null;

function head() {
    const c = getCustomer(), parts = String(c.name || '').trim().split(/\s+/).filter(Boolean);
    $('pf-avatar').innerHTML = parts.length ? esc((parts[0][0] + (parts.length > 1 ? parts.at(-1)[0] : '')).toLocaleUpperCase('tr')) : '<i class="fas fa-user" aria-hidden="true"></i>';
    $('pf-name').textContent = c.name || 'Hoş geldiniz';
    $('pf-sub').textContent = c.name && c.phone ? c.phone : 'Bilgilerinizi bir kez girin, siparişiniz hızlansın.';
}
function info(msg = '') {
    $('pf-info').innerHTML = `<form id="profile-form" class="cform" novalidate>${customerForm(getCustomer(), 'pf')}
        <button type="submit" class="btn">Kaydet</button><p class="pf-saved" role="status">${msg}</p>
        <p class="pf-note">Bilgileriniz yalnızca bu cihazda durur, sipariş verdiğinizde bize iletilir.${Object.values(getCustomer()).some(Boolean) ? ' <button type="button" id="pf-clear">Bu cihazdan sil</button>' : ''}</p></form>`;
    bindCustomerForm($('profile-form'), 'pf', (c) => { saveCustomer(c); head(); info('<i class="fas fa-check" aria-hidden="true"></i> Kaydedildi'); });
    $('pf-clear')?.addEventListener('click', () => { clearCustomer(); head(); info('Bilgileriniz silindi'); });
}
async function orders() {
    const box = $('pf-orders'); let ids = [];
    try { ids = JSON.parse(localStorage.getItem('asmali_my_orders') || '[]').slice(0, 8); } catch { /* yok say */ }
    if (!ids.length) { box.innerHTML = '<div class="pf-empty"><h3>Henüz sipariş yok</h3><p>Bu cihazdan verdiğiniz siparişler burada görünür.</p><a class="btn" href="konsept-bardaklar.html">Bardağımı tasarla</a></div>'; return; }
    box.innerHTML = '<div class="tk-skel"></div>';
    const res = await Promise.all(ids.map((id) => fetch('/api/orders?id=' + encodeURIComponent(id)).then((r) => (r.ok ? r.json() : null)).catch(() => null)));
    const ok = res.filter(Boolean);
    box.innerHTML = ok.length ? ok.map((o) => `<a class="pf-order" href="takip.html?id=${encodeURIComponent(o.orderId)}"><span><b>${esc(o.orderId)}</b><small>${esc(o.items)}</small></span><em>${esc(LABEL[o.status] || o.status)}</em></a>`).join('') : '<div class="pf-empty"><h3>Sipariş bilgisi alınamadı</h3><p>Biraz sonra tekrar deneyin.</p></div>';
}
function tab(name) {
    document.querySelectorAll('.pf-tabs button').forEach((b) => { const on = b.dataset.tab === name; b.setAttribute('aria-selected', on); });
    $('pf-info').hidden = name !== 'info'; $('pf-orders').hidden = name !== 'orders';
    if (name === 'orders') orders();
}
export function openProfile() { last = document.activeElement; head(); info(); tab('info'); $('profile-modal').classList.add('is-open'); document.body.classList.add('pf-open'); $('pf-close').focus({ preventScroll: true }); }
function close() { $('profile-modal').classList.remove('is-open'); document.body.classList.remove('pf-open'); last?.focus?.({ preventScroll: true }); }

if ($('profile-modal')) {
    $('open-profile-modal')?.addEventListener('click', openProfile);
    $('pf-close').addEventListener('click', close);
    $('profile-modal').addEventListener('click', (e) => { if (e.target.id === 'profile-modal') close(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('profile-modal').classList.contains('is-open')) close(); });
    document.querySelectorAll('.pf-tabs button').forEach((b) => b.addEventListener('click', () => tab(b.dataset.tab)));
}
