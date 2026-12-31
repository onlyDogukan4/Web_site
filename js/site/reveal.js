// Özel bardak sepete eklenince: bardak sahneye çıkar, asma yaprakları süzülür.
import { sizeLabel } from '../../lib/cups.js';
import { loadCup3d } from './cup3d-load.js';
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function revealCup({ item, logoOnCup = false, art = null, theme = '' }) {
    document.getElementById('cup-reveal')?.remove();
    const last = document.activeElement, [size, lid] = String(item.variantKey).split('-');
    const el = document.createElement('div');
    el.id = 'cup-reveal'; el.className = 'reveal'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-labelledby', 'rv-title');
    const leaves = Array.from({ length: 16 }, (_, i) => `<i class="rv-leaf" style="left:${(i * 61) % 100}%;animation-delay:${(0.5 + (i % 8) * 0.22).toFixed(2)}s;animation-duration:${(3.6 + (i % 5) * 0.5).toFixed(1)}s;--s:${(0.7 + (i % 4) * 0.22).toFixed(2)};--r:${(i * 47) % 360}deg"></i>`).join('');
    el.innerHTML = `<div class="rv-leaves" aria-hidden="true">${leaves}</div><div class="rv-in">
        <div class="rv-stage"><span class="rv-glow"></span><div class="rv-cup"><img src="${esc(item.preview || item.image)}" alt="${esc(item.conceptName)}">${!item.preview && logoOnCup && item.logo && !item.logoPdf ? `<img class="cup-logo" src="${esc(item.logo)}" alt="">` : ''}</div><span class="rv-plinth"></span></div>
        <p class="rv-name">${esc(item.conceptName)}</p>
        <h2 id="rv-title">Bu bardak artık size ait</h2>
        <p class="rv-text">Yalnızca sizin için basılacak. Üretime geçmeden önce tasarımı onayınıza sunacağız.</p>
        <ul class="rv-specs"><li><b>${esc(sizeLabel(size))}</b>boy</li><li><b>${lid === 'lid' ? 'Kapaklı' : 'Kapaksız'}</b>servis</li><li><b>${Number(item.quantity).toLocaleString('tr-TR')}</b>adet</li></ul>
        <div class="rv-actions"><button type="button" class="btn rv-gold" id="rv-cart">Sepete git</button><button type="button" class="btn rv-ghost" id="rv-more">Tasarlamaya devam et</button></div></div>`;
    let cup = null, gone = false;
    const close = () => { gone = true; el.classList.add('is-out'); document.removeEventListener('keydown', key); setTimeout(() => { cup?.destroy(); el.remove(); }, 260); last?.focus?.({ preventScroll: true }); };
    const key = (e) => {
        if (e.key === 'Escape') close();
        if (e.key === 'Tab') { e.preventDefault(); const [a, b] = el.querySelectorAll('button'); (document.activeElement === a ? b : a).focus(); }
    };
    document.addEventListener('keydown', key);
    el.addEventListener('click', (e) => { if (e.target === el) close(); });
    document.body.appendChild(el);
    if (logoOnCup) loadCup3d().then(async ({ createCup, prepareLogo }) => {
        if (!art && item.logo && !item.logoPdf) art = (await prepareLogo(item.logo)).canvas;
        if (gone) return; const box = el.querySelector('.rv-cup');
        cup = createCup(box, { size, lid, theme, logo: art, text: item.note, sides: item.sides, logoSize: item.logoSize, mark: false }); box.classList.add('has-3d'); cup.spin(0.011);
    }).catch(() => { /* fotoğraf kalır */ });
    el.querySelector('#rv-more').onclick = close;
    el.querySelector('#rv-cart').onclick = () => { close(); window.openCart?.(); };
    el.querySelector('#rv-cart').focus({ preventScroll: true });
}
