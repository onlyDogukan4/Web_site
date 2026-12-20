// Referans / konsept vitrini: yönetim uygulamasından eklenen işleri masonry galeri + büyütme (lightbox) ile gösterir.
// Hiç iş eklenmemişse bölüm görünmez (boş vitrin göstermeyiz).
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtDate = (d) => { try { return new Date(d + 'T12:00:00').toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' }); } catch { return ''; } };

function openLightbox(list, i) {
    let cur = i;
    const ov = document.createElement('div');
    ov.className = 'ref-lightbox';
    const draw = () => {
        const x = list[cur];
        ov.innerHTML = `<button class="ref-x" aria-label="Kapat">×</button>
            ${list.length > 1 ? '<button class="ref-nav ref-prev" aria-label="Önceki">‹</button><button class="ref-nav ref-next" aria-label="Sonraki">›</button>' : ''}
            <figure><img src="${esc(x.image)}" alt="${esc(x.name)}"><figcaption><b>${esc(x.name)}</b>${x.note ? ` — ${esc(x.note)}` : ''}${x.date ? ` · ${esc(fmtDate(x.date))}` : ''}</figcaption></figure>`;
    };
    const close = () => { ov.remove(); document.removeEventListener('keydown', key); };
    const key = (e) => { if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') { cur = (cur + 1) % list.length; draw(); } if (e.key === 'ArrowLeft') { cur = (cur - 1 + list.length) % list.length; draw(); } };
    ov.addEventListener('click', (e) => {
        if (e.target.closest('.ref-prev')) { cur = (cur - 1 + list.length) % list.length; draw(); }
        else if (e.target.closest('.ref-next')) { cur = (cur + 1) % list.length; draw(); }
        else if (e.target === ov || e.target.closest('.ref-x')) close();
    });
    document.addEventListener('keydown', key);
    draw(); document.body.appendChild(ov);
}

export async function initReferences(opts = {}) {
    const { before = 'footer', id = 'referanslar', title = 'Bizi Tercih Edenler', subtitle = 'Birlikte çalıştığımız markalar ve hayata geçirdiğimiz özel tasarımlar' } = opts;
    try {
        const r = await fetch('/api/references');
        let list = r.ok ? await r.json() : [];
        list = (Array.isArray(list) ? list : []).filter((x) => x.image && x.active !== false);
        if (document.getElementById(id)) return;
        if (!list.length) { if (opts.collection) await renderCollection(opts.collection); return; }
        const sec = document.createElement('section');
        sec.className = 'container ref-section'; sec.id = id;
        sec.innerHTML = `<div class="ref-head"><span class="ref-eyebrow">✦ ${list.length} SEÇME ÇALIŞMA ✦</span><h2 class="section-title">${esc(title)}</h2><p>${esc(subtitle)}</p></div>
            <div class="ref-masonry">${list.map((x, i) => `
                <figure class="ref-tile" data-i="${i}" tabindex="0"><img src="${esc(x.image)}" alt="${esc(x.name)}" loading="lazy" decoding="async">
                <figcaption><b>${esc(x.name)}</b>${x.note ? `<span>${esc(x.note)}</span>` : ''}${x.date ? `<small>${esc(fmtDate(x.date))}</small>` : ''}</figcaption></figure>`).join('')}</div>`;
        const open = (e) => { const t = e.target.closest('.ref-tile'); if (t && (e.type === 'click' || e.key === 'Enter')) openLightbox(list, +t.dataset.i); };
        sec.addEventListener('click', open); sec.addEventListener('keydown', open);
        const anchor = document.querySelector(before);
        (anchor ? anchor.parentNode : document.body).insertBefore(sec, anchor || null);
    } catch { /* sessiz */ }
}

// Gerçek referans yokken: konsept koleksiyonu vitrin şeridi (sahte referans göstermez)
async function renderCollection({ before }) {
    const r = await fetch('/api/concepts'); const all = r.ok ? await r.json() : [];
    const list = (Array.isArray(all) ? all : []).filter((c) => c.published !== false && c.base_image);
    if (!list.length || document.getElementById('konsept-koleksiyon')) return;
    const sec = document.createElement('section');
    sec.className = 'container col-hero'; sec.id = 'konsept-koleksiyon';
    sec.innerHTML = `<div class="col-copy"><span class="ref-eyebrow">✦ KONSEPT KOLEKSİYONU ✦</span>
        <h1>Her özel anın bir <em>bardağı</em> var</h1>
        <p>Düğünden doğum gününe, yılbaşından kurumsal etkinliklere — logonuz ve tasarımınızla kişiye özel baskılı karton bardaklar.</p>
        <ul class="col-perks"><li><i class="fas fa-palette"></i> Size özel baskı</li><li><i class="fas fa-shield-heart"></i> Gıdaya uygun karton</li><li><i class="fas fa-eye"></i> Üretim öncesi kontrol</li><li><i class="fab fa-whatsapp"></i> WhatsApp tasarım desteği</li></ul></div>
        <div class="col-tiles">${list.slice(0, 4).map((c, i) => `
            <a class="col-tile t${i}" href="#cat-${esc(c.id)}" style="--c:${esc(c.theme_color || '#6366f1')}">
                <img src="${esc(c.base_image)}" alt="${esc(c.name)}" loading="${i < 2 ? 'eager' : 'lazy'}" decoding="async">
                <span><b>${esc(c.name)}</b><small>${c.price ? '₺' + esc(c.price) + "'den başlayan" : 'Özel fiyat'}</small></span></a>`).join('')}</div>`;
    const anchor = document.querySelector(before);
    (anchor ? anchor.parentNode : document.body).insertBefore(sec, anchor || null);
    sec.querySelectorAll('.col-tile').forEach((a) => a.addEventListener('click', (e) => {
        const t = document.getElementById(a.getAttribute('href').slice(1)) || document.querySelector(`[data-concept-id="${a.getAttribute('href').slice(5)}"]`);
        if (t) { e.preventDefault(); t.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    }));
}
