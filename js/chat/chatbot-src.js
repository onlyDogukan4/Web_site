// Mr. Karton: adım adım bardak siparişi (yapay zekâya bağlı değil), sipariş sorgulama ve serbest sorular (/api/chat).
import { CUP_SIZES, QTY_PRESETS, QTY_QUOTE, fixQty, boxText, isLiveCup, themeOf, conceptVariant, conceptImage, sizeLabel } from '../../lib/cups.js';
import { uploadDesign } from '../site/image.js';
import { revealCup } from '../site/reveal.js';

const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => '₺' + Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const rich = (t) => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
const WA = 'https://wa.me/905304640120';
const STATUS = { 'onay-bekliyor': 'onay bekliyor', alindi: 'alındı', hazirlaniyor: 'hazırlanıyor', kargoda: 'kargoda', teslim: 'teslim edildi', 'odeme-alindi': 'ödemesi alındı' };
const PAGES = { 'index.html': 'Ürünleri göster', 'konsept-bardaklar.html': 'Bardağımı tasarla', 'takip.html': 'Sipariş takibini aç', 'sss.html': 'Sık sorulanları aç', 'iptal-iade.html': 'İade koşullarını aç', 'iletisim.html': 'İletişim bilgilerini aç', 'about.html': 'Hakkımızda' };
const STORE = 'asmali_chat';

let log = [], cup = null, concepts = null, busy = false, open = false, ui = {};
try { log = JSON.parse(sessionStorage.getItem(STORE)) || []; } catch { /* yeni sohbet */ }

function build() {
    const el = document.createElement('div'); el.className = 'chat'; el.id = 'chat';
    el.innerHTML = `<section class="chat-win" id="chat-win" role="dialog" aria-label="Mr. Karton ile sohbet" hidden>
        <header><img src="images/profesor.png" alt=""><div><b>Mr. Karton</b><small>Yapay zekâ danışman</small></div>
            <button type="button" id="chat-reset" aria-label="Sohbeti yenile"><i class="fas fa-rotate-left" aria-hidden="true"></i></button><button type="button" id="chat-close" aria-label="Sohbeti kapat"><i class="fas fa-times" aria-hidden="true"></i></button></header>
        <div class="chat-log" id="chat-log" aria-live="polite"></div>
        <form class="chat-form" id="chat-form"><input id="chat-input" autocomplete="off" maxlength="1000" placeholder="Sorunuzu yazın" aria-label="Mesajınız"><button type="submit" aria-label="Gönder"><i class="fas fa-paper-plane" aria-hidden="true"></i></button></form>
    </section><button type="button" class="chat-fab" id="chatbot-toggle" aria-label="Mr. Karton ile sohbeti aç" aria-expanded="false"><img src="images/profesor.png" alt=""></button>`;
    document.body.appendChild(el);
    ['win', 'log', 'form', 'input', 'close', 'reset'].forEach((k) => { ui[k] = document.getElementById('chat-' + k); });
    ui.fab = document.getElementById('chatbot-toggle');
    ui.fab.onclick = () => toggle(true); ui.close.onclick = () => toggle(false);
    ui.reset.onclick = () => { log = []; cup = null; sessionStorage.removeItem(STORE); ui.log.innerHTML = ''; hello(); };
    ui.form.onsubmit = (e) => { e.preventDefault(); const t = ui.input.value.trim(); if (!t || busy) return; ui.input.value = ''; onText(t); };
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open && !document.getElementById('cup-reveal')) toggle(false); });
}
function toggle(v) {
    open = v; ui.win.hidden = !v; ui.fab.setAttribute('aria-expanded', v); document.body.classList.toggle('chatbot-open', v);
    if (v) { if (!ui.log.children.length) { if (log.length) { log.forEach((m) => bubble(m.t, m.me, false)); menu(); } else hello(); } bottom(); if (matchMedia('(min-width:769px)').matches) ui.input.focus(); } else ui.fab.focus({ preventScroll: true });
}
const bottom = () => { ui.log.scrollTop = ui.log.scrollHeight; };
function put(html, cls = '') { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; ui.log.appendChild(d); bottom(); return d; }
function bubble(t, me = false, save = true) {
    const d = put(rich(t), 'msg ' + (me ? 'me' : 'bot'));
    if (save) { log.push({ t, me }); log = log.slice(-30); try { sessionStorage.setItem(STORE, JSON.stringify(log)); } catch { /* yok say */ } }
    return d;
}
/** Tek kullanımlık düğmeler; biri seçilince grup kapanır. */
function choices(list, cls = '') {
    const box = put('', 'opts ' + cls);
    list.forEach((o) => {
        const b = document.createElement(o.href ? 'a' : 'button');
        if (o.href) { b.href = o.href; if (/^http/.test(o.href)) { b.target = '_blank'; b.rel = 'noopener'; } } else { b.type = 'button'; b.onclick = () => { if (!o.keep) box.remove(); if (o.say !== false) bubble(o.label, true); o.run(); }; }
        b.innerHTML = (o.img ? `<img src="${esc(o.img)}" alt="">` : '') + `<span>${esc(o.label)}</span>` + (o.sub ? `<small>${esc(o.sub)}</small>` : '');
        box.appendChild(b);
    });
    bottom(); return box;
}
const clearOpts = () => ui.log.querySelectorAll('.opts').forEach((o) => o.remove());

function menu() {
    choices([
        { label: 'Logolu bardak sipariş et', run: () => startCup() },
        { label: 'Siparişim nerede?', run: askOrder },
        { label: 'Nasıl sipariş verilir?', say: false, keep: true, run: () => DO.story({ id: 'nasil' }) },
        { label: 'Fiyatlar ve kargo', run: () => ask('Ürün fiyatlarınız ve kargo koşullarınız nedir?', false) },
        { label: 'WhatsApp', href: WA },
    ]);
}
function hello() { bubble('Merhaba, ben Mr. Karton. Logolu bardağınızı sizin yerinize hazırlayabilir, sepetinizi düzenleyebilir, siparişinizi bulabilirim. Ne yapmak istediğinizi yazmanız yeterli.'); menu(); }

function onText(t) {
    clearOpts(); bubble(t, true);
    const no = t.toLocaleUpperCase('tr').replace(/İ/g, 'I').match(/\b(ASM-?[A-Z0-9]{5,16}|MOD\d{5}|LINK\d{5})\b/);
    if (no) return track(no[1]);
    if (cup?.wait === 'qty') { const q = parseInt(t.replace(/[.\s]/g, ''), 10); if (q > 0) { pickQty(/\bbin\b/i.test(t) && q < 1000 ? q * 1000 : q); return; } }
    if (cup?.wait === 'note') { cup.note = /^(yok|hayır|boş)$/i.test(t) ? '' : t.slice(0, 500); cup.noted = true; cup.wait = ''; return next(); }
    if (local(t)) return;
    ask(t, false);
}

// ---- sitedeki işlemler: hem düğme/komutla hem yapay zekâ kararıyla aynı işlevler çalışır
const norm = (t) => String(t || '').toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim();
const cartFind = (q) => { const k = norm(q), c = window.asmaliCart || []; return c.find((i) => norm(i.name) === k) || c.find((i) => norm(i.name).includes(k) || k.includes(norm(i.conceptName || i.name))) || (c.length === 1 ? c[0] : null); };
const setTheme = (dark) => { if ((document.documentElement.getAttribute('data-theme') === 'dark') !== dark) document.getElementById('theme-toggle')?.click(); };
const setLang = (en) => { if (((localStorage.getItem('lang') || 'tr') === 'en') !== en) document.getElementById('lang-toggle')?.click(); };
const DO = {
    open_cart: () => { goCart(); return true; },
    checkout: () => { if (!(window.asmaliCart || []).length) { bubble('Sepetiniz henüz boş. İsterseniz birlikte bir bardak hazırlayalım.'); menu(); return false; } toggle(false); window.openCheckout?.(); return true; },
    open_profile: () => { toggle(false); document.getElementById('open-profile-modal')?.click(); return true; },
    set_qty: (a) => { const i = cartFind(a.name); if (!i) { bubble('Sepetinizde bu ürünü bulamadım.'); return false; } window.setItemQuantity(i.id, a.quantity); bubble(`**${i.name}** adedini ${Number(a.quantity).toLocaleString('tr-TR')} yaptım.`); return true; },
    remove_cart: (a) => { const i = cartFind(a.name); if (!i) { bubble('Sepetinizde bu ürünü bulamadım.'); return false; } window.removeFromCart(i.id); bubble(`**${i.name}** sepetten çıktı.`); choices([{ label: 'Geri al', run: () => { window.asmaliUndo({ item: i, index: 0 }); bubble('Geri koydum.'); } }]); return true; },
    theme: (a) => { setTheme(a.value === 'dark'); bubble(a.value === 'dark' ? 'Koyu görünüme geçtim.' : 'Açık görünüme geçtim.'); return true; },
    lang: (a) => { setLang(a.value === 'en'); bubble(a.value === 'en' ? 'Switched the site to English.' : 'Siteyi Türkçeye çevirdim.'); return true; },
    story: (a) => { toggle(false); window.openStory?.(a.id || 'nasil'); return true; },
    search: (a) => { toggle(false); window.openSearch?.(a.q); return true; },
};
/** Sık istekler yapay zekâyı beklemeden yapılır. */
function local(t) {
    const k = norm(t);
    if (k.length > 60) return false;
    if (/^(merhaba|selam|selamun aleyküm|iyi (günler|akşamlar)|günaydın)[\s!.]*$/.test(k)) { bubble('Merhaba, hoş geldiniz. Logolu bardak mı bakıyorsunuz, yoksa bir sorunuz mu var?'); menu(); return true; }
    const R = [[/^(sepeti(mi)?|sepete) (aç|göster|git)|^sepet(im)?$/, 'open_cart'], [/^(ödeme(ye)?|siparişi) (yap|geç|tamamla|bitir|onayla)|satın al(mak)?/, 'checkout'], [/profil|bilgilerimi (aç|değiştir|düzenle|güncelle)/, 'open_profile'], [/(koyu|karanlık|gece) (tema|mod|görünüm)/, 'theme', { value: 'dark' }], [/(açık|aydınlık|gündüz) (tema|mod|görünüm)/, 'theme', { value: 'light' }], [/ingilizce(ye)? (yap|çevir|aç|geç)|english please/, 'lang', { value: 'en' }], [/türkçe(ye)? (yap|çevir|aç|geç)/, 'lang', { value: 'tr' }], [/nasıl sipariş (ver|ed)/, 'story', { id: 'nasil' }]];
    for (const [re, act, arg] of R) if (re.test(k)) { DO[act](arg || {}); return true; }
    if (/sipariş(im)? (nerede|durumu|takip)|kargom nerede/.test(k)) { askOrder(); return true; }
    if (/^(logolu|özel) bardak( (istiyorum|yap|sipariş|hazırla).*)?$/.test(k)) { startCup(); return true; }
    return false;
}

/** Logolu bardak 1.000'er satılır; 100.000 ve üstü teklif sayfasına gider. */
function pickQty(q) {
    if (q >= QTY_QUOTE) { cup = null; bubble('100.000 adet ve üstü için size özel fiyat hazırlıyoruz. Tasarımınızı ve telefonunuzu bırakın, teklifle dönelim.'); choices([{ label: 'Özel teklif iste', href: 'konsept-bardaklar.html?adet=100000' }]); return; }
    const f = fixQty(q); if (f !== q) bubble(`Logolu bardak 1.000'er adet basılıyor, ${f.toLocaleString('tr-TR')} adet olarak aldım.`);
    cup.quantity = f; cup.wait = ''; next();
}

// ---- sipariş sorgulama
function askOrder() {
    let ids = []; try { ids = JSON.parse(localStorage.getItem('asmali_my_orders') || '[]').slice(0, 4); } catch { /* yok say */ }
    if (ids.length) { bubble('Hangi siparişinize bakalım? Farklı bir numara da yazabilirsiniz.'); choices(ids.map((id) => ({ label: id, run: () => track(id) }))); } else bubble('Sipariş numaranızı yazın. ASM ile başlar.');
}
async function track(id) {
    const w = typing();
    try {
        const r = await fetch('/api/orders?id=' + encodeURIComponent(id)); w.remove();
        if (r.status === 404) bubble(`${id} numaralı bir sipariş bulamadım. Numarayı kontrol edip yeniden yazabilirsiniz.`);
        else if (!r.ok) throw new Error();
        else { const o = await r.json(); bubble(`**${o.orderId}** numaralı siparişiniz ${STATUS[o.status] || o.status}.\n${o.items}${o.estimatedDelivery && !/bekleniyor/i.test(o.estimatedDelivery) ? `\nTahmini teslim: ${o.estimatedDelivery}` : ''}`); choices([{ label: 'Ayrıntıları gör', href: 'takip.html?id=' + encodeURIComponent(o.orderId) }]); return; }
    } catch { w.remove(); bubble('Sipariş bilgisine şu an ulaşamadım. Biraz sonra tekrar deneyin.'); }
    menu();
}

// ---- adım adım bardak
async function startCup(init = {}) {
    if (!concepts) { const w = typing(); try { const r = await fetch('/api/concepts'); concepts = r.ok ? (await r.json()).filter((c) => c.published !== false) : []; } catch { concepts = []; } w.remove(); }
    if (!concepts.length) { concepts = null; bubble('Tasarımları şu an yükleyemedim. Tasarım sayfasından deneyebilir ya da bize yazabilirsiniz.'); choices([{ label: 'WhatsApp\'tan yaz', href: WA }]); return; }
    cup = { ...init, wait: '' }; if (init.note) cup.noted = true;
    if (!concepts.some((c) => c.id === cup.conceptId)) delete cup.conceptId;
    if (cup.quantity) { if (cup.quantity >= QTY_QUOTE) return pickQty(cup.quantity); cup.quantity = fixQty(cup.quantity); }
    next();
}
function next() {
    const c = concepts.find((x) => x.id === cup.conceptId), v = (z, l) => conceptVariant(c, z, l), any = (z) => ['nolid', 'lid'].some((l) => v(z, l)?.stock > 0);
    if (!c) { bubble('Hangi bardak size uygun?'); choices([...concepts].sort((a, b) => /special/.test(b.base_image) - /special/.test(a.base_image)).map((x) => ({ label: /special/.test(x.base_image) ? 'Kendi logom' : x.name.replace(/ Konsept$/i, ''), img: x.base_image, run: () => { cup.conceptId = x.id; next(); } })), 'opts--cards'); return; }
    if (!cup.size || !any(cup.size)) { bubble('Hangi boy olsun?'); choices(CUP_SIZES.filter((z) => any(z.id)).map((z) => ({ label: z.label, sub: z.use, run: () => { cup.size = z.id; next(); } })), 'opts--grid'); return; }
    if (!cup.lid || !(v(cup.size, cup.lid)?.stock > 0)) { bubble('Kapaklı mı, kapaksız mı?'); choices(['nolid', 'lid'].filter((l) => v(cup.size, l)?.stock > 0).map((l) => ({ label: l === 'lid' ? 'Kapaklı' : 'Kapaksız', sub: money(v(cup.size, l).price) + ' / adet', run: () => { cup.lid = l; next(); } })), 'opts--grid'); return; }
    if (!cup.quantity) { cup.wait = 'qty'; bubble('Kaç adet istersiniz? Seçin ya da yazın.'); const p = v(cup.size, cup.lid).price; choices([...QTY_PRESETS.map((q) => ({ label: `${q.toLocaleString('tr-TR')} adet`, sub: money(p * q) + (q === 3000 ? ', 1 koli' : ''), run: () => pickQty(q) })), { label: '100.000+', sub: 'özel teklif', run: () => pickQty(QTY_QUOTE) }], 'opts--grid'); return; }
    if (!cup.noted) { cup.wait = 'note'; bubble('Bardakta ne yazsın? İşletme adı, isim, tarih veya telefon yazabilirsiniz. Logonuzu bir sonraki adımda yükleyeceksiniz.'); choices([{ label: 'Yalnızca logom olsun', run: () => { cup.noted = true; cup.wait = ''; next(); } }]); return; }
    summaryCard(c, v(cup.size, cup.lid));
}
function summaryCard(c, v) {
    clearOpts(); ui.log.querySelectorAll('.cupcard').forEach((x) => x.remove());
    const d = put(`<img src="${esc(conceptImage(c, cup.size, cup.lid))}" alt=""><div><b>${esc(c.name)}</b><p>${esc(sizeLabel(cup.size))}, ${cup.lid === 'lid' ? 'kapaklı' : 'kapaksız'}, ${cup.quantity.toLocaleString('tr-TR')} adet${boxText(cup.quantity) ? ` (${boxText(cup.quantity)})` : ''}</p>${cup.note ? `<p>“${esc(cup.note)}”</p>` : ''}<strong>${money(v.price * cup.quantity)}</strong></div>
        <label class="cc-file"><i class="fas fa-arrow-up-from-bracket" aria-hidden="true"></i> <span>${cup.logoName ? esc(cup.logoName) : 'Logonuzu yükleyin (PNG, JPG, PDF)'}</span><input type="file" accept="image/*,.pdf"></label>
        <div class="cc-act"><button type="button" class="cc-add">Sepete ekle</button><button type="button" class="cc-edit">Değiştir</button></div>`, 'cupcard');
    d.querySelector('input').onchange = async (e) => {
        const f = e.target.files[0], out = d.querySelector('.cc-file span'), btn = d.querySelector('.cc-add'); if (!f) return;
        btn.disabled = true; out.textContent = 'Yükleniyor';
        try { const r = await uploadDesign(f); cup.logo = r.url; cup.logoName = r.name; cup.logoPdf = r.pdf; out.textContent = `${r.name} yüklendi`; } catch (x) { out.textContent = x.message; }
        btn.disabled = false;
    };
    d.querySelector('.cc-edit').onclick = () => { d.remove(); startCup(); };
    d.querySelector('.cc-add').onclick = () => {
        const item = { id: `concept-${c.id}-${Date.now()}`, isConcept: true, conceptId: String(c.id), conceptName: c.name, variantKey: `${cup.size}-${cup.lid}`, name: `${c.name} (${sizeLabel(cup.size)}, ${cup.lid === 'lid' ? 'kapaklı' : 'kapaksız'})`, image: conceptImage(c, cup.size, cup.lid), price: v.price, quantity: cup.quantity, note: cup.note || '', logo: cup.logo || '', logoName: cup.logoName || '', logoPdf: !!cup.logoPdf };
        window.addToCart(item); d.remove(); cup = null;
        bubble(`**${item.quantity.toLocaleString('tr-TR')} adet ${item.name}** sepetinizde.`);
        choices([{ label: 'Sepete git', say: false, keep: true, run: goCart }, { label: 'Bir bardak daha', run: () => startCup() }]);
        revealCup({ item, logoOnCup: isLiveCup(c), theme: themeOf(c) });
    };
}
const goCart = () => { toggle(false); window.openCart?.(); };

// ---- serbest soru
const typing = () => put('<i></i><i></i><i></i>', 'msg bot typing');
async function ask(text, show = true) {
    if (show) bubble(text, true);
    busy = true; const w = typing();
    try {
        const hist = log.slice(0, -1).slice(-12).map((m) => ({ role: m.me ? 'user' : 'assistant', content: m.t }));
        const cart = (window.asmaliCart || []).map((i) => `${i.quantity} × ${i.name}`).join(', ');
        const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt: text, chatHistory: hist, cart, page: location.pathname }) });
        const d = await r.json().catch(() => ({})); w.remove();
        if (!r.ok) throw new Error(r.status === 429 ? d.error : '');
        bubble(d.choices?.[0]?.message?.content || 'Size nasıl yardımcı olabilirim?');
        const opts = [];
        for (const a of d.actions || []) {
            if (a.type === 'start_cup') { await startCup(a.data); return; }
            if (a.type === 'track') { await track(a.id); return; }
            if (DO[a.type]) { DO[a.type](a); if (!open) return; continue; }
            if (a.type === 'open_page' && PAGES[a.url]) opts.push({ label: PAGES[a.url], href: a.url });
            if (a.type === 'add_cart') { const x = await window.addToCartByMatch?.(a.productQuery); if (x?.success) { bubble(`**${x.name}** sepetinize eklendi.`); opts.unshift({ label: 'Sepete git', say: false, keep: true, run: goCart }); } else bubble('Bu ürünü listemizde bulamadım.'); }
        }
        if (opts.length) choices(opts); else if (d.offline) menu(); else if (cup) next();
    } catch (e) { w.remove(); bubble(e.message || 'Bağlantı kurulamadı. Tekrar deneyebilir ya da WhatsApp\'tan yazabilirsiniz.'); menu(); }
    finally { busy = false; }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
window.asmaliChat = { open: () => toggle(true), say: (t) => { toggle(true); if (t) onText(String(t).slice(0, 300)); }, startCup: () => { toggle(true); clearOpts(); startCup(); } };
