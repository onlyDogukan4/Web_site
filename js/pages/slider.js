// Hikaye (story) tarzı slider: yönetim panelindeki "Slider / Hikayeler" içeriğini gösterir, yoksa mevcut statik slaytlar kalır.
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (d) => { try { return new Date(d + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }); } catch { return ''; } };

export function initSlider() {
    const root = document.querySelector('.slider');
    const wrap = root && root.querySelector('.slides');
    if (!root || !wrap) return;
    let cur = 0, n = 0, timer = null;

    function build(list) {
        wrap.innerHTML = list.map((sl, i) => `
            <div class="slide story-slide">
                <div class="story-bg" style="background-image:url('${esc(sl.image)}')"></div>
                <img src="${esc(sl.image)}" alt="${esc(sl.title)}" ${i === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">
                ${sl.date ? `<span class="story-date"><i class="far fa-calendar"></i> ${fmt(sl.date)}</span>` : ''}
                ${(sl.title || sl.text || sl.link) ? `<div class="story-caption">
                    ${sl.title ? `<h2>${esc(sl.title)}</h2>` : ''}${sl.text ? `<p>${esc(sl.text)}</p>` : ''}
                    ${sl.link && /^(https?:\/\/|\/|#|[a-z0-9-]+(\.html)?$)/i.test(sl.link) ? `<a href="${esc(sl.link)}" class="btn">${esc(sl.btn || 'İncele')}</a>` : ''}
                </div>` : ''}
            </div>`).join('');
    }
    function bars() {
        let nav = root.querySelector('.slider-nav');
        if (!nav) { nav = document.createElement('div'); nav.className = 'slider-nav'; root.appendChild(nav); }
        nav.innerHTML = Array.from({ length: n }, (_, i) => `<button type="button" class="slider-dot" aria-label="${i + 1}. slayt"><i></i></button>`).join('');
        nav.querySelectorAll('.slider-dot').forEach((d, i) => d.addEventListener('click', () => go(i)));
    }
    function go(i) {
        cur = (i + n) % n;
        wrap.style.transform = `translateX(-${cur * 100}%)`;
        root.querySelectorAll('.slider-dot').forEach((d, k) => {
            d.classList.toggle('done', k < cur); d.classList.toggle('active', k === cur);
            const bar = d.querySelector('i');
            if (bar) { bar.style.animation = 'none'; void bar.offsetWidth; bar.style.animation = k === cur ? 'storyfill 8s linear forwards' : 'none'; }
        });
        clearTimeout(timer);
        if (n > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setTimeout(() => go(cur + 1), 8000);
    }
    let x0 = null;
    root.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    root.addEventListener('touchend', (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(cur + (dx < 0 ? 1 : -1)); x0 = null; });

    const fallback = () => { n = wrap.children.length; if (n) { bars(); go(0); } };
    const today = new Date().toISOString().slice(0, 10);
    fetch('/api/slides').then((r) => (r.ok ? r.json() : [])).then((list) => {
        list = (Array.isArray(list) ? list : []).filter((s) => s.image && s.active !== false && (!s.end || s.end >= today) && (!s.start || s.start <= today));
        if (list.length) { build(list); n = list.length; bars(); go(0); } else fallback();
    }).catch(fallback);
}
