// Hikayeler: yuvarlak kapaklar + tam ekran izleyici. İçerik /api/stories (Yönetim → Hikayeler).
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const okLink = (l) => /^(https:\/\/|\/(?!\/)|#|[a-z0-9-]+\.html([?#].*)?$)/i.test(l || '');
const isCup = (src) => /\.png(\?|$)|\/konsept\//i.test(src || '');
let list = null;

export async function loadStories() {
    if (list) return list;
    try { const r = await fetch('/api/stories'); list = (r.ok ? await r.json() : []).filter((s) => s.active !== false && s.slides?.length); } catch { list = []; }
    return list;
}
const seen = () => { try { return JSON.parse(localStorage.getItem('asmali_stories') || '[]'); } catch { return []; } };

export async function mountStories(host) {
    const l = await loadStories(); if (!host) return; if (!l.length) { host.hidden = true; return; }
    const draw = () => { const s = seen(); host.innerHTML = l.map((x) => `<button type="button" class="story-btn ${s.includes(x.id) ? 'is-seen' : ''}" data-story="${esc(x.id)}"><span class="${isCup(x.cover) ? 'is-cup' : ''}"><img src="${esc(x.cover || x.slides[0].image)}" alt="" loading="lazy"></span>${esc(x.title)}</button>`).join(''); host.hidden = false; };
    draw(); window.addEventListener('asmali:story', draw);
}

export async function openStory(id) {
    const l = await loadStories(); let si = Math.max(0, l.findIndex((x) => x.id === id)), k = 0, t0 = 0, left = 0, raf = 0, paused = false;
    if (!l.length) return;
    const DUR = 6500, last = document.activeElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const el = document.createElement('div'); el.className = 'sv'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Hikaye');
    document.body.appendChild(el); document.documentElement.style.overflow = 'hidden';
    const close = () => { cancelAnimationFrame(raf); el.remove(); document.documentElement.style.overflow = ''; document.removeEventListener('keydown', key); last?.focus?.({ preventScroll: true }); };
    const go = (d) => { k += d; if (k < 0) { if (si > 0) { si--; k = l[si].slides.length - 1; } else k = 0; } else if (k >= l[si].slides.length) { if (si < l.length - 1) { si++; k = 0; } else return close(); } draw(); };
    const key = (e) => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); };
    const tick = (now) => { if (!paused) { left += now - t0; const b = el.querySelector('.sv-bars i.now b'); if (b) b.style.width = Math.min(100, (left / DUR) * 100) + '%'; if (left >= DUR) return go(1); } t0 = now; raf = requestAnimationFrame(tick); };
    function draw() {
        const s = l[si], x = s.slides[k];
        const v = seen(); if (!v.includes(s.id)) { try { localStorage.setItem('asmali_stories', JSON.stringify([...v, s.id].slice(-40))); } catch { /* yok say */ } window.dispatchEvent(new Event('asmali:story')); }
        el.innerHTML = `<div class="sv-card ${isCup(x.image) ? 'is-cup' : ''}">${x.image ? `<img class="sv-img" src="${esc(x.image)}" alt="">` : ''}
            <div class="sv-top"><div class="sv-bars">${s.slides.map((_, i) => `<i class="${i < k ? 'done' : i === k ? 'now' : ''}"><b></b></i>`).join('')}</div><div class="sv-head"><b>${esc(s.title)}</b><button type="button" class="cart-icon-btn sv-x" aria-label="Kapat"><i class="fas fa-times" aria-hidden="true"></i></button></div></div>
            <button type="button" class="sv-nav sv-prev" aria-label="Önceki"></button><button type="button" class="sv-nav sv-next" aria-label="Sonraki"></button>
            <div class="sv-text"><h2>${esc(x.title)}</h2>${x.text ? `<p>${esc(x.text)}</p>` : ''}${x.btn && okLink(x.link) ? `<a class="btn" href="${esc(x.link)}">${esc(x.btn)}</a>` : ''}</div></div>`;
        el.querySelector('.sv-x').onclick = close; el.querySelector('.sv-prev').onclick = () => go(-1); el.querySelector('.sv-next').onclick = () => go(1);
        el.querySelector('.sv-text a')?.addEventListener('click', close);
        const n = s.slides[k + 1]; if (n?.image) new Image().src = n.image;
        cancelAnimationFrame(raf); left = 0; t0 = performance.now(); if (!still) raf = requestAnimationFrame(tick);
    }
    el.addEventListener('pointerdown', () => { paused = true; }); ['pointerup', 'pointercancel', 'pointerleave'].forEach((e) => el.addEventListener(e, () => { paused = false; }));
    el.addEventListener('click', (e) => { if (e.target === el) close(); });
    document.addEventListener('keydown', key); draw(); el.querySelector('.sv-next').focus({ preventScroll: true });
}
window.openStory = openStory; window.mountStories = mountStories;
document.addEventListener('click', (e) => { const b = e.target.closest('[data-story]'); if (b) openStory(b.dataset.story); });
