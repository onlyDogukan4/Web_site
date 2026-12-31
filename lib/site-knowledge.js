import { readData } from './db.js';
import { FALLBACK as DEFAULT_PRODUCTS } from './routes/products.js';
import { DEFAULT_REFERENCES } from './routes/references.js';
import { isCardPaymentReady } from './paytr.js';
import { CUP_SIZES, conceptVariant } from './cups.js';

const DEFAULT_SETTINGS = { minOrder: 500, freeShipping: 1000 };

/** Mağaza kataloğunu Mr. Karton için metin bağlamına çevirir */
export async function buildSiteKnowledge() {
    const [products, packages, concepts, rawSettings, references] = await Promise.all([
        readData('products', DEFAULT_PRODUCTS),
        readData('packages', []),
        readData('concepts', []),
        readData('settings', DEFAULT_SETTINGS),
        readData('references', DEFAULT_REFERENCES),
    ]);

    const settings = (Array.isArray(rawSettings) ? rawSettings[0] : rawSettings) || DEFAULT_SETTINGS;
    const publishedConcepts = (concepts || []).filter((c) => c.published !== false);
    const activeProducts = (products || []).filter((p) => p.status !== 'oos');

    let ctx = `ASMALI AMBALAJ MAĞAZA VERİTABANI (güncel):\n`;
    ctx += `- Minimum sipariş: ₺${settings.minOrder ?? 500}\n`;
    ctx += `- Ücretsiz kargo limiti: ₺${settings.freeShipping ?? 1000}\n`;
    ctx += `- WhatsApp: 0530 464 01 20\n`;
    ctx += `- Ödeme: ${isCardPaymentReady() ? 'kredi/banka kartı (PayTR) veya havale/EFT' : 'yalnızca havale/EFT (kartla ödeme şu an kapalı)'}\n`;
    ctx += `- Özel logolu bardak: konsept-bardaklar.html (boy, kapak, adet seçilir; logo PNG/JPG/PDF olarak SİTEDEN yüklenir, WhatsApp gerekmez)\n- Logolu bardak en az 1.000 adet, 1.000'er artar, 3.000 adet = 1 koli, 100.000 ve üstü özel teklif\n- Trendyol mağazası: https://www.trendyol.com/magaza/asmali-ambalaj-m-446127\n\n`;

    if (publishedConcepts.length) {
        ctx += `KONSEPT / ÖZEL TASARIM BARDAKLAR:\n`;
        for (const c of publishedConcepts) {
            ctx += `• id="${c.id}" | ${c.name} | taban fiyat ₺${c.price ?? 15}\n`;
            ctx += `  ${(c.desc_tr || '').substring(0, 120)}\n`;
            const prices = CUP_SIZES.map((z) => ['nolid', 'lid'].map((l) => { const v = conceptVariant(c, z.id, l); return v ? `${z.id} ${l === 'lid' ? 'kapaklı' : 'kapaksız'}: ${v.stock > 0 ? '₺' + v.price : 'stokta yok'}` : ''; }).filter(Boolean).join(', ')).join(' | ');
            ctx += `  Adet fiyatları: ${prices}\n`;
        }
        ctx += `\n`;
    }

    const showcase = (Array.isArray(references) ? references : []).filter((r) => r.image && r.active !== false);
    if (showcase.length) {
        ctx += `TAMAMLANMIŞ İŞLER (VİTRİN) — konsept-bardaklar.html sayfasında sergileniyor (${showcase.length} çalışma):\n`;
        for (const r of showcase.slice(0, 12)) ctx += `• ${r.name}${r.note ? ' — ' + r.note : ''}\n`;
        ctx += `\n`;
    }

    if (activeProducts.length) {
        ctx += `STANDART ÜRÜNLER (sepete [ADD_CART: tam ürün adı] ile eklenebilir):\n`;
        for (const p of activeProducts.slice(0, 40)) {
            ctx += `• id=${p.id} | ${p.name_tr} | ₺${p.price}\n`;
        }
        if (activeProducts.length > 40) ctx += `… ve ${activeProducts.length - 40} ürün daha\n`;
        ctx += `\n`;
    }

    const outOf = (products || []).filter((p) => p.status === 'oos');
    if (outOf.length) ctx += `STOKTA OLMAYANLAR (sepete eklenemez): ${outOf.map((p) => `${p.name_tr} ₺${p.price}`).join(', ')}\n\n`;

    if (packages?.length) {
        ctx += `PAKETLER:\n`;
        for (const pkg of packages) {
            ctx += `• id=${pkg.id} | ${pkg.name} | indirim %${pkg.discount || 0}\n`;
        }
        ctx += `\n`;
    }

    ctx += `ŞİRKET: Asmalı Ambalaj, Acıgöl 187. Sk. Sanayi Sitesi No:54, 51700 Bor/Niğde. Telefon ve WhatsApp 0530 464 01 20. Kadın girişimi, karton bardak üreticisi.\n`;
    ctx += `SİPARİŞ ADIMLARI: 1) Logoyu yükle ya da yazıyı yaz, bardağı 3 boyutlu çevirip incele 2) boy, kapak, adet seç ve iletişim telefonunu yaz 3) sepette "Siparişi tamamla" 4) ad, telefon, adres 5) sözleşme onayı ve "Siparişi onayla". ASM ile başlayan sipariş numarası verilir.\n`;
    ctx += `TASARIM ONAYI: Baskıdan önce son tasarım müşteriye gösterilir, onaysız üretilmez. Logosu olmayan işletme adını not alanına yazar.\n`;
    ctx += `İADE: Tüketici standart ürünü teslimden itibaren 14 gün içinde iade edebilir. Logolu/isimli özel üretimde cayma hakkı yoktur; ayıplı üründe yasal haklar geçerlidir. Ayrıntı iptal-iade.html.\n`;
    ctx += `TESLİMAT: Kargo ile. Yasal üst sınır 30 gündür; kesin süre siparişten önce bildirilir, süre sözü verme.\n`;
    ctx += `SAYFALAR: index.html (ürünler), konsept-bardaklar.html (özel baskı), takip.html (sipariş), sss.html, about.html\n`;

    return {
        text: ctx,
        products: activeProducts,
        packages: packages || [],
        concepts: publishedConcepts,
        settings,
    };
}
