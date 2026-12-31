// Müşteri bilgisi: profil penceresi ile sipariş adımı aynı formu ve aynı kaydı kullanır.
const KEY = 'asmali_user_data';
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CITIES = 'Adana,Adıyaman,Afyonkarahisar,Ağrı,Aksaray,Amasya,Ankara,Antalya,Ardahan,Artvin,Aydın,Balıkesir,Bartın,Batman,Bayburt,Bilecik,Bingöl,Bitlis,Bolu,Burdur,Bursa,Çanakkale,Çankırı,Çorum,Denizli,Diyarbakır,Düzce,Edirne,Elazığ,Erzincan,Erzurum,Eskişehir,Gaziantep,Giresun,Gümüşhane,Hakkari,Hatay,Iğdır,Isparta,İstanbul,İzmir,Kahramanmaraş,Karabük,Karaman,Kars,Kastamonu,Kayseri,Kilis,Kırıkkale,Kırklareli,Kırşehir,Kocaeli,Konya,Kütahya,Malatya,Manisa,Mardin,Mersin,Muğla,Muş,Nevşehir,Niğde,Ordu,Osmaniye,Rize,Sakarya,Samsun,Siirt,Sinop,Sivas,Şanlıurfa,Şırnak,Tekirdağ,Tokat,Trabzon,Tunceli,Uşak,Van,Yalova,Yozgat,Zonguldak'.split(',');

export function getCustomer() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } }
export function saveCustomer(c) { localStorage.setItem(KEY, JSON.stringify(c)); window.dispatchEvent(new Event('asmali:customer')); }
export function clearCustomer() { localStorage.removeItem(KEY); window.dispatchEvent(new Event('asmali:customer')); }
const digits = (p) => String(p || '').replace(/\D/g, '').replace(/^90(?=5)/, '').replace(/^0/, '').slice(0, 10);
export const formatPhone = (p) => { const d = digits(p); return d ? ('0' + d).replace(/^(\d{4})(\d{0,3})(\d{0,2})(\d{0,2}).*/, (_, a, b, c, e) => [a, b, c, e].filter(Boolean).join(' ')) : ''; };
export const validPhone = (p) => /^5\d{9}$/.test(digits(p));
export const isComplete = (c) => !!(c.name && /^[2-5]\d{9}$/.test(digits(c.phone)) && c.city && String(c.address || '').length >= 10);

export function customerForm(c, p) {
    const f = (id, label, attrs, val, type = 'text') => `<div class="cf"><label class="cf-label" for="${p}-${id}">${label}</label><input class="cf-input" id="${p}-${id}" type="${type}" value="${esc(val)}" ${attrs}><p class="cf-err" id="${p}-${id}-err" hidden></p></div>`;
    const street = c.street ?? c.address ?? '';
    return `${f('name', 'Ad soyad', 'autocomplete="name" maxlength="80"', c.name)}
        ${f('phone', 'Cep telefonu', 'autocomplete="tel" inputmode="tel" placeholder="05XX XXX XX XX" maxlength="17"', formatPhone(c.phone), 'tel')}
        <div class="cf-row"><div class="cf"><label class="cf-label" for="${p}-city">İl</label><select class="cf-input" id="${p}-city" autocomplete="address-level1"><option value="">Seçin</option>${CITIES.map((x) => `<option ${x === c.city ? 'selected' : ''}>${x}</option>`).join('')}</select><p class="cf-err" id="${p}-city-err" hidden></p></div>
        ${f('district', 'İlçe', 'autocomplete="address-level2" maxlength="40"', c.district)}</div>
        <div class="cf"><label class="cf-label" for="${p}-street">Açık adres</label><textarea class="cf-input" id="${p}-street" rows="3" autocomplete="street-address" maxlength="220" placeholder="Mahalle, sokak, kapı no, daire">${esc(street)}</textarea><p class="cf-err" id="${p}-street-err" hidden></p></div>`;
}
export function bindCustomerForm(form, p, onOk) {
    const el = (k) => form.querySelector(`#${p}-${k}`);
    const err = (k, m) => { const e = form.querySelector(`#${p}-${k}-err`); e.textContent = m || ''; e.hidden = !m; el(k).setAttribute('aria-invalid', m ? 'true' : 'false'); if (m) el(k).setAttribute('aria-describedby', `${p}-${k}-err`); return !m; };
    const RULES = { name: (v) => (v.length >= 3 ? '' : 'Adınızı ve soyadınızı yazın'), phone: (v) => (/^[2-5]\d{9}$/.test(digits(v)) ? '' : 'Telefonu 05XX XXX XX XX biçiminde yazın'), city: (v) => (v ? '' : 'İl seçin'), district: (v) => (v ? '' : 'İlçe yazın'), street: (v) => (v.length >= 10 ? '' : 'Mahalle, sokak ve kapı numarasını yazın') };
    el('phone').addEventListener('input', (e) => { if (e.inputType !== 'deleteContentBackward') e.target.value = formatPhone(e.target.value); });
    Object.keys(RULES).forEach((k) => el(k).addEventListener('input', () => { if (el(k).getAttribute('aria-invalid') === 'true') err(k, RULES[k](el(k).value.trim())); }));
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const bad = Object.keys(RULES).filter((k) => !err(k, RULES[k](el(k).value.trim())));
        if (bad.length) { el(bad[0]).focus(); return; }
        const v = (k) => el(k).value.trim();
        onOk({ ...getCustomer(), name: v('name'), phone: formatPhone(v('phone')), city: v('city'), district: v('district'), street: v('street'), address: `${v('street')}, ${v('district')} / ${v('city')}` });
    });
}
