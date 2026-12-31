// Admin ağ katmanı: oturum anahtarını ekler, değişiklikleri TASLAĞA yazar, Önizle/Yayınla çubuğunu gösterir.
export const getToken = () => sessionStorage.getItem('adm_token') || '';
const DRAFTS = /^\/api\/(products|campaigns|packages|concepts|settings|slides|references|stories)(\?|$)/;
const rawFetch = window.fetch.bind(window);
window.fetch = (u, o = {}) => {
    if (typeof u === 'string' && u.startsWith('/api/')) {
        // son güncelleme zamanı canlı veridir; taslağa çevrilmez
        if (DRAFTS.test(u) && !u.includes('type=last-update')) u += (u.includes('?') ? '&' : '?') + 'draft=1';
        const t = getToken();
        if (t) o = { ...o, headers: { ...(o.headers || {}), Authorization: 'Bearer ' + t } };
    }
    return rawFetch(u, o);
};

export async function refreshPub() {
    const el = document.getElementById('pub-state'), b = document.getElementById('pub-btn');
    if (!el) return;
    try {
        const d = await (await fetch('/api/publish')).json();
        const n = (d.pending || []).length;
        el.textContent = n ? `⏳ Yayınlanmamış değişiklik var (${n} bölüm)` : '✅ Her şey yayında';
        el.style.color = n ? '#b45309' : '#166534'; b.disabled = !n; b.style.opacity = n ? 1 : 0.5;
    } catch { el.textContent = 'Yayın durumu alınamadı'; }
}
export async function publishAll() {
    if (!confirm('Değişiklikler sitede HERKESE görünür olacak. Önizlemeyi kontrol ettiniz mi?')) return;
    const r = await fetch('/api/publish', { method: 'POST' });
    alert(r.ok ? '✅ Yayınlandı!' : 'Yayınlanamadı: ' + ((await r.json()).error || r.status));
    refreshPub();
}
export function mountPubBar() {
    const main = document.querySelector('.main-content');
    if (!main || document.getElementById('pubbar')) return;
    const bar = document.createElement('div');
    bar.id = 'pubbar';
    bar.style.cssText = 'position:sticky;top:0;z-index:90;display:flex;flex-wrap:wrap;gap:10px;align-items:center;background:#fff;border:1px solid var(--border);border-radius:16px;padding:12px 16px;margin-bottom:20px;box-shadow:var(--shadow);';
    bar.innerHTML = `<div style="flex:1;min-width:200px;font-size:14px;"><b id="pub-state">Kontrol ediliyor…</b><br><span style="font-size:12px;color:var(--text-muted)">Değişiklikler önce TASLAK olur. Önizle → emin ol → Yayınla.</span></div>
        <button class="btn" style="background:#f59e0b;color:#111" onclick="window.open('/?preview=1','_blank')"><i class="fas fa-eye"></i> Önizle</button>
        <button class="btn btn-primary" id="pub-btn" onclick="publishAll()"><i class="fas fa-rocket"></i> YAYINLA</button>
        <a class="btn" href="/app" target="_blank"><i class="fas fa-mobile-alt"></i> Mobil Uygulama</a>`;
    main.prepend(bar);
    refreshPub();
    setInterval(refreshPub, 20000);
}
