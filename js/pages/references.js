// Referans vitrini ("Bizi Tercih Edenler") — yönetim panelinden eklenen referansları gösterir; yoksa bölüm görünmez.
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export async function initReferences() {
    try {
        const r = await fetch('/api/references');
        let list = r.ok ? await r.json() : [];
        list = (Array.isArray(list) ? list : []).filter((x) => x.image && x.active !== false);
        if (!list.length) return;
        const sec = document.createElement('section');
        sec.className = 'container'; sec.id = 'referanslar'; sec.style.marginTop = '70px';
        sec.innerHTML = `<h2 class="section-title" style="margin-bottom:8px;">Bizi Tercih Edenler</h2>
            <p style="text-align:center;color:#64748b;margin-bottom:26px;">Birlikte çalıştığımız markalar ve gerçekleştirdiğimiz işler</p>
            <div class="ref-grid">${list.map((x) => `
                <figure class="ref-card"><img src="${esc(x.image)}" alt="${esc(x.name)}" loading="lazy" decoding="async">
                <figcaption><b>${esc(x.name)}</b>${x.note ? `<span>${esc(x.note)}</span>` : ''}${x.date ? `<small>${esc(new Date(x.date + 'T12:00:00').toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' }))}</small>` : ''}</figcaption></figure>`).join('')}</div>`;
        const footer = document.querySelector('footer');
        (footer ? footer.parentNode : document.body).insertBefore(sec, footer || null);
    } catch { /* sessiz */ }
}
