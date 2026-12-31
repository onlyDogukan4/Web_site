import { conceptVariant, sizeLabel, QTY_STEP, QTY_MAX } from './cups.js';

// Sunucu tarafı fiyat hesabı — istemciden gelen fiyatlara asla güvenilmez.
export function activeCampaign(product, campaigns, now = Date.now()) {
    if (!product?.campaign_id || !Array.isArray(campaigns)) return null;
    const c = campaigns.find((x) => String(x.id) === String(product.campaign_id));
    if (!c) return null;
    const pct = Number(c.percent) || 0;
    if (pct <= 0 || pct > 90) return null;
    if (c.start && now < new Date(c.start + 'T00:00:00').getTime()) return null;
    if (c.end && now > new Date(c.end + 'T23:59:59').getTime()) return null;
    return c;
}
export function unitPrice(product, qty, campaigns, now) {
    let u = Number(product.price) || 0;
    const c = activeCampaign(product, campaigns, now);
    if (c) u *= 1 - Number(c.percent) / 100;
    const th = Number(product.bulk_threshold) || 0, br = Number(product.bulk_rate) || 0;
    if (th > 0 && br > 0 && br <= 90 && qty >= th) u *= 1 - br / 100;
    return Math.round(u * 100) / 100;
}
const r2 = (n) => Math.round(n * 100) / 100;

/** Sepeti sunucu verisiyle yeniden fiyatlar. Hata varsa Error fırlatır. */
export function priceCart(cart, { products = [], packages = [], concepts = [], campaigns = [], settings = {} }) {
    if (!Array.isArray(cart) || cart.length === 0 || cart.length > 50) throw new Error('Sepet geçersiz');
    let productTotal = 0;
    const lines = [], priced = [];
    for (const it of cart) {
        const qty = Math.floor(Number(it.quantity));
        if (!(qty >= 1 && qty <= (it.isConcept ? QTY_MAX : 10000))) throw new Error(it.isConcept ? 'Logolu bardakta bu adet için özel teklif isteyin' : 'Geçersiz adet');
        if (it.isConcept && qty % QTY_STEP) throw new Error("Logolu bardak 1.000'er adet satılır, lütfen adedi güncelleyin");
        let name, unit, lineTotal;
        if (it.isConcept) {
            const m = String(it.id).match(/^concept-(.+)-\d+$/);
            const con = concepts.find((c) => String(c.id) === String(it.conceptId ?? (m && m[1])));
            if (!con || con.published === false) throw new Error('Bu tasarım artık satışta değil, lütfen sepetten çıkarın');
            const [, size, lid] = String(it.variantKey || '').match(/^(.+)-(lid|nolid)$/) || [];
            const v = conceptVariant(con, size, lid);
            if (!v) throw new Error('Bardak boyu bulunamadı, lütfen bardağı yeniden ekleyin');
            if (v.stock <= 0) throw new Error(`${con.name} ${sizeLabel(size)} şu an stokta yok`);
            name = `${con.name} (${sizeLabel(size)}, ${lid === 'lid' ? 'kapaklı' : 'kapaksız'})`.slice(0, 120); unit = v.price; lineTotal = unit * qty;
        } else if (it.isPackage) {
            const pkg = packages.find((p) => String(p.id) === String(it.id));
            if (!pkg || !Array.isArray(it.packageItems) || !it.packageItems.length) throw new Error('Paket bulunamadı');
            let sub = 0;
            for (const si of it.packageItems) {
                const pr = products.find((p) => String(p.id) === String(si.id));
                const sq = Math.floor(Number(si.quantity));
                if (!pr || !(sq >= 1 && sq <= 10000)) throw new Error('Paket içeriği geçersiz');
                sub += Number(pr.price) * sq;
            }
            const disc = Math.min(Math.max(Number(pkg.discount) || 0, 0), 90);
            name = String(pkg.name || 'Paket').slice(0, 80); lineTotal = sub * qty * (1 - disc / 100); unit = lineTotal / qty;
        } else {
            const pr = products.find((p) => String(p.id) === String(it.id));
            if (!pr || pr.status === 'oos') throw new Error('Ürün bulunamadı veya stokta yok');
            name = String(pr.name_tr || pr.name || '').slice(0, 80); unit = unitPrice(pr, qty, campaigns); lineTotal = unit * qty;
        }
        productTotal += lineTotal;
        lines.push({ name, quantity: qty, price: r2(unit) });
        priced.push({
            id: String(it.id ?? ''), name, quantity: qty, price: r2(unit),
            ...(it.isConcept ? { isConcept: true, conceptId: String(it.conceptId ?? ''), variantKey: String(it.variantKey || ''), note: String(it.note || '').replace(/[<>]/g, '').slice(0, 500), logo: it.logo || '', logoName: String(it.logoName || '').replace(/[<>]/g, '').slice(0, 80), ...(it.logo ? { sides: Number(it.sides) === 2 ? 2 : 1, logoSize: ['s', 'm', 'l'].includes(it.logoSize) ? it.logoSize : 'm' } : {}) } : {}),
            ...(it.isPackage ? { isPackage: true, packageItems: it.packageItems.map((p) => ({ id: String(p.id), quantity: Math.floor(Number(p.quantity)) })) } : {}),
        });
    }
    productTotal = r2(productTotal);
    const minOrder = Number(settings.minOrder) || 500, freeShipping = Number(settings.freeShipping) || 1000;
    if (productTotal < minOrder) throw new Error(`Minimum sipariş tutarı ₺${minOrder}`);
    const shipping = productTotal < freeShipping ? 150 : 0;
    return { lines, priced, productTotal, shipping, grandTotal: r2(productTotal + shipping) };
}
