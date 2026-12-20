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
        if (!(qty >= 1 && qty <= 10000)) throw new Error('Geçersiz adet');
        let name, unit, lineTotal;
        if (it.isConcept) {
            const m = String(it.id).match(/^concept-(.+)-\d+$/);
            const con = m && concepts.find((c) => String(c.id) === m[1]);
            const allowed = con ? [con.price, con.default_price, ...Object.values(con.variations || {}).map((v) => v?.price)].map(Number).filter((p) => p > 0) : [];
            const p = Number(it.price);
            if (!allowed.some((a) => Math.abs(a - p) < 0.01)) throw new Error('Konsept fiyatı doğrulanamadı');
            name = String(it.name || con?.name || 'Konsept').slice(0, 80); unit = p; lineTotal = p * qty;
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
        priced.push({ ...it, price: r2(unit), name, quantity: qty });
    }
    productTotal = r2(productTotal);
    const minOrder = Number(settings.minOrder) || 500, freeShipping = Number(settings.freeShipping) || 1000;
    if (productTotal < minOrder) throw new Error(`Minimum sipariş tutarı ₺${minOrder}`);
    const shipping = productTotal < freeShipping ? 150 : 0;
    return { lines, priced, productTotal, shipping, grandTotal: r2(productTotal + shipping) };
}
