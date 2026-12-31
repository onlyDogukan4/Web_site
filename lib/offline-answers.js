import { CUP_SIZES, QTY_QUOTE, conceptVariant, fixQty, sizeLabel, boxText } from './cups.js';
import { plain } from './text.js';

const tl = (n) => '₺' + Number(n).toLocaleString('tr-TR', { minimumFractionDigits: Number(n) % 1 ? 2 : 0, maximumFractionDigits: 2 });
const num = (n) => Number(n).toLocaleString('tr-TR');
const DESIGN = { type: 'open_page', url: 'konsept-bardaklar.html' };

/** Cümleden boy, kapak, adet ve konsept çıkarır. */
export function readCup(k, concepts = []) {
    const o = {}, size = k.match(/(\d+(?:[.,]\d)?)\s*(?:oz|ons)\b/); let rest = k;
    if (size) { const id = size[1].replace(',', '.') + 'oz'; if (CUP_SIZES.some((z) => z.id === id)) o.size = id; rest = k.replace(size[0], ' '); }
    if (/kapaksiz/.test(k)) o.lid = 'nolid'; else if (/kapakli/.test(k)) o.lid = 'lid';
    const q = rest.match(/(\d{1,3}(?:[.\s]\d{3})+|\d+)\s*(bin|koli|k\b)?/);
    if (q) { const n = Number(q[1].replace(/[.\s]/g, '')) * (q[2] === 'koli' ? 3000 : q[2] ? 1000 : 1); if (n >= 100 || q[2]) o.quantity = n; }
    const c = concepts.find((x) => k.includes(plain(x.name).replace(/ konsept$/, ''))); if (c) o.conceptId = c.id;
    return o;
}

/** Yapay zekâya ulaşılamadığında sık soruları mağaza verisiyle yanıtlar. Bilmiyorsa null döner. */
export function offlineAnswer(text, { products = [], concepts = [], settings = {}, card = false }) {
    const k = plain(text), has = (re) => re.test(k), live = concepts.filter((c) => c.published !== false), own = live.find((c) => /special/.test(c.base_image || '')) || live[0];
    const cup = readCup(k, live), min = settings.minOrder ?? 500, free = settings.freeShipping ?? 1000;
    const say = (content, ...actions) => ({ content, actions });

    if (has(/tesekkur|sag ?ol|eyvallah/)) return say('Rica ederim. Başka bir konuda da yardımcı olabilirim.');
    if (cup.quantity >= QTY_QUOTE || has(/teklif|100 ?bin|yuz bin/)) return say('100.000 adet ve üstü için size özel fiyat hazırlıyoruz. Tasarım sayfasında **100.000+** seçeneğine dokunup telefonunuzu bırakın, teklifle dönelim.', DESIGN);
    if (has(/iade|iptal|cayma|degisim/)) return say('Standart ürünleri teslimden itibaren 14 gün içinde iade edebilirsiniz. Size özel basılan bardakta cayma hakkı yoktur; hatalı veya hasarlı ürün gelirse haklarınız saklıdır.', { type: 'open_page', url: 'iptal-iade.html' });
    if (has(/kac gun|ne zaman (gel|teslim|kargo)|teslim(at)? sure|kac gunde/)) return say('Süre adede ve baskıya göre değişir. Tasarımı onayladığınızda size net tarihi söyleriz.');
    if (has(/iban|havale|eft|odeme|kredi karti|taksit|kapida/)) return say(`Şu an ${card ? 'kredi/banka kartı ve havale/EFT' : 'havale/EFT'} ile ödeme alıyoruz. Ödeme bilgisi siparişi onayladığınızda ekranda çıkar.`);
    if (has(/kargo|teslimat|gonderi/)) return say(`${tl(free)} ve üzeri siparişte kargo ücretsiz. Kargoya verince takip numaranız Sipariş Takibi sayfasında görünür.`, { type: 'open_page', url: 'takip.html' });
    if (has(/adres|neredesiniz|konum|telefon|iletisim|numaraniz|whatsapp/)) return say('Atölyemiz Acıgöl 187. Sk. Sanayi Sitesi No:54, Bor/Niğde adresinde. Telefon ve WhatsApp: **0530 464 01 20**.', { type: 'open_page', url: 'iletisim.html' });
    if (has(/trendyol/)) return say('Trendyol mağazamızın bağlantısı sayfanın en altında. Logolu bardağı ise bu siteden tasarlayıp sipariş edebilirsiniz.');
    if (has(/logom yok|logo yok|tasarimim yok|logosuz/)) return say('Sorun değil. İşletme adınızı yazmanız yeterli, tasarımı hazırlayıp onayınıza sunarız.', { type: 'start_cup', data: cup });
    if (has(/pdf|png|jpg|dosya|format|logo(mu)? (nasil|nereden|yukle|gonder)/)) return say('Logonuzu tasarım sayfasında **Logonuzu yükleyin** alanından gönderebilirsiniz. PNG, JPG ve PDF olur; telefondan çekilmiş net bir fotoğraf da yeterli.', DESIGN);
    if (has(/onay|baskidan once|goreb/)) return say('Baskıdan önce son tasarımı size göndeririz. Siz onaylamadan üretime başlamayız.');
    if (has(/en az|minimum|kac adet(ten)?|alt limit/)) return say(`Logolu bardak 1.000 adetten başlar ve 1.000'er artar; 3.000 adet bir kolidir. Hazır ürünlerde en az sipariş tutarı ${tl(min)}.`, DESIGN);
    if (has(/fiyat|kac (tl|lira|para)|ne kadar|ucret|tutar/)) {
        const plainCup = products.filter((p) => p.status !== 'oos');
        if (cup.size || cup.quantity || cup.lid || cup.conceptId || has(/logolu|ozel|baski/)) {
            const c = live.find((x) => x.id === cup.conceptId) || own, size = cup.size || '6.5oz', lid = cup.lid || 'nolid', v = conceptVariant(c, size, lid), q = fixQty(cup.quantity || 1000);
            if (v) return say(`${c.name} ${sizeLabel(size)} ${lid === 'lid' ? 'kapaklı' : 'kapaksız'}: ${num(q)} adet${boxText(q) ? ` (${boxText(q)})` : ''} **${tl(v.price * q)}**, tanesi ${tl(v.price)}. İsterseniz hemen hazırlayalım.`, DESIGN);
        }
        return say(`${plainCup.map((p) => `**${p.name_tr}** ${tl(p.price)}`).join('\n')}\nLogolu bardağın fiyatı boy, kapak ve adede göre tasarım sayfasında anında görünür.`, DESIGN);
    }
    if (has(/\boz\b|\bons\b|hangi boy|boylar|kac ml|buyukluk/) && !cup.quantity) return say(`Logolu bardakta ${CUP_SIZES.map((z) => z.label).join(', ')} boylarımız var. Çay için 6.5 oz, filtre kahve için 8 oz uygundur.`, DESIGN);
    if (has(/stok|var mi/)) { const w = products.filter((p) => plain(p.name_tr).split(' ').some((x) => x.length > 4 && k.includes(x))); const l = w.length ? w : products; return say(l.map((p) => `**${p.name_tr}**: ${p.status === 'oos' ? 'şu an stokta yok' : tl(p.price)}`).join('\n'), { type: 'open_page', url: 'urunler.html' }); }
    if (has(/kapak/) && !has(/istiyorum|siparis|yap/)) return say('Logolu bardağı kapaklı ya da kapaksız seçebilirsiniz. Fiyat, seçiminize göre tasarım sayfasında anında değişir.', DESIGN);
    if (cup.conceptId || cup.quantity || has(/logolu|bardak|baski|tasarla|siparis (ver|et)|dugun|nisan|kina/)) return say('Hemen birlikte hazırlayalım.', { type: 'start_cup', data: { ...cup, ...(!cup.conceptId && has(/logolu|logomla/) && own ? { conceptId: own.id } : {}) } });
    if (has(/kimsiniz|hakkinizda|firma|sirket|uretici/)) return say("Asmalı Ambalaj, Niğde Bor'da karton bardak üreten bir firmadır. Bardakları kendi logonuzla basıyoruz.", { type: 'open_page', url: 'about.html' });
    return null;
}
