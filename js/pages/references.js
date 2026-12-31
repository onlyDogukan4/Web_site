// Logolu işler: yana kayan şerit (ana sayfa) veya galeri (tasarım sayfası) + büyütme. İçerik /api/references.
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function openLightbox(list, cur) {
    const last = document.activeElement, ov = document.createElement('div');
    ov.className = 'ref-lightbox'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Logolu bardak');
    const draw = () => { const x = list[cur]; ov.innerHTML = `<button class="ref-x" aria-label="Kapat">×</button><button class="ref-nav ref-prev" aria-label="Önceki">‹</button><button class="ref-nav ref-next" aria-label="Sonraki">›</button>
        <figure><img src="${esc(x.image)}" alt="${esc(x.name)} logolu bardak"><figcaption><b>${esc(x.name)}</b>${x.note ? `<span>${esc(x.note)}</span>` : ''}<a class="btn" href="konsept-bardaklar.html">Bunun gibi bir bardak istiyorum</a></figcaption></figure>`; };
    const step = (d) => { cur = (cur + d + list.length) % list.length; draw(); };
    const close = () => { ov.remove(); document.removeEventListener('keydown', key); last?.focus?.({ preventScroll: true }); };
    const key = (e) => { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); };
    ov.addEventListener('click', (e) => { if (e.target.closest('.ref-prev')) step(-1); else if (e.target.closest('.ref-next')) step(1); else if (e.target === ov || e.target.closest('.ref-x')) close(); else if (e.target.closest('.btn')) close(); });
    document.addEventListener('keydown', key); draw(); document.body.appendChild(ov); ov.querySelector('.ref-x').focus({ preventScroll: true });
}

export async function initReferences({ before = 'footer', slot, id = 'referanslar', all = '', title = 'Logolu bardaklarımızdan', subtitle = 'Hepsi sahibinin logosuyla hazırlandı. Sıradaki sizinki olsun.' } = {}) {
    let list = [];
    try { const r = await fetch('/api/references'); list = (r.ok ? await r.json() : []).filter((x) => x.image && x.active !== false); } catch { /* bölüm görünmez */ }
    // Üstteki slaytta görünen işler şeritte tekrarlanmaz
    const shown = [...document.querySelectorAll('.slider img')].map((i) => i.getAttribute('src').replace(/^\//, '')), total = list.length;
    const rest = list.filter((x) => !shown.includes(x.image.replace(/^\//, ''))); if (rest.length >= 3) list = rest;
    if (!list.length || document.getElementById(id)) return;
    const sec = document.createElement('section'); sec.className = 'refs'; sec.id = id;
    sec.innerHTML = `<div class="container refs-head"><div><h2>${esc(title)}</h2><p>${esc(subtitle)}${all ? ` <a href="${esc(all)}">${total} işin hepsini görün</a>` : ''}</p></div><div class="refs-nav"><button type="button" data-d="-1" aria-label="Geri kaydır"><i class="fas fa-arrow-left" aria-hidden="true"></i></button><button type="button" data-d="1" aria-label="İleri kaydır"><i class="fas fa-arrow-right" aria-hidden="true"></i></button></div></div>
        <div class="refs-row">${list.map((x, i) => `<button type="button" class="ref-item" data-i="${i}"><img src="${esc(x.image)}" alt="${esc(x.name)} logolu karton bardak" loading="lazy" decoding="async" width="960" height="1200"><span><b>${esc(x.name)}</b>${x.note ? `<small>${esc(x.note)}</small>` : ''}</span></button>`).join('')}
        <a class="ref-item ref-you" href="konsept-bardaklar.html"><img src="images/special-acik.png" alt="" loading="lazy"><span><b>Sıradaki sizin bardağınız</b><small>Logonuzu yükleyip görün</small></span></a></div>`;
    const row = sec.querySelector('.refs-row');
    sec.addEventListener('click', (e) => { const n = e.target.closest('[data-d]'), t = e.target.closest('[data-i]'); if (n) row.scrollBy({ left: n.dataset.d * row.clientWidth * 0.8, behavior: 'smooth' }); if (t) openLightbox(list, +t.dataset.i); });
    const anchor = document.querySelector(slot || before); if (slot && anchor) anchor.replaceWith(sec); else anchor.parentNode.insertBefore(sec, anchor);
}
