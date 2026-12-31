import { unitPrice } from '../../lib/pricing.js';
import { fixQty, conceptVariant } from '../../lib/cups.js';

// source of truth
if (typeof window !== 'undefined') {
    if (!window.asmaliCart) {
        window.asmaliCart = (JSON.parse(localStorage.getItem('cart') || '[]')).map((item) => ({
            ...item, ...(item?.isConcept ? { quantity: fixQty(item.quantity) } : {}),
            price: isNaN(parseFloat(item.price)) || parseFloat(item.price) <= 0 ? 15.0 : parseFloat(item.price),
        }));
    }
}

export function getCart() {
    if (typeof window !== 'undefined') {
        return window.asmaliCart;
    }
    // Fallback for Node/Vitest tests
    if (!global.asmaliCart) {
        global.asmaliCart = (JSON.parse(localStorage.getItem('cart') || '[]')).map((item) => ({
            ...item,
            price: isNaN(parseFloat(item.price)) || parseFloat(item.price) <= 0 ? 15.0 : parseFloat(item.price),
        }));
    }
    return global.asmaliCart;
}

export function setCart(next) {
    if (typeof window !== 'undefined') {
        window.asmaliCart = next;
    } else {
        global.asmaliCart = next;
    }
    saveCart();
}

export function saveCart() {
    const activeCart = getCart();
    if (typeof window !== 'undefined') {
        try { localStorage.setItem('cart', JSON.stringify(activeCart)); }
        catch { /* depolama dolu: önizleme görselleri olmadan sakla, bu oturumda bellekte kalır */
            try { localStorage.setItem('cart', JSON.stringify(activeCart.map((i) => ({ ...i, preview: '' })))); } catch { /* yok say */ }
        }
    }
}
export function getSettings() {
    try {
        const s = localStorage.getItem('asmali_settings') || localStorage.getItem('settings');
        if (s) return JSON.parse(s);
    } catch (e) {}
    return { minOrder: 500, freeShipping: 1000 };
}
export async function fetchSettingsFromServer() {
    try {
        const res = await fetch('/api/settings?t=' + Date.now());
        if (res.ok) {
            const data = await res.json();
            localStorage.setItem('asmali_settings', JSON.stringify(data));
            if (window.updateCartDisplay) window.updateCartDisplay();
        }
    } catch (e) { console.warn('Ayarlar sunucudan alınamadı:', e); }
}
/** Katalog (ürün + kampanya) yüklüyse sepet birim fiyatlarını sunucuyla aynı kuralla yeniden hesaplar. */
export function repriceFromCatalog() {
    const cat = typeof window !== 'undefined' && window.asmaliCatalog;
    if (!cat || !Array.isArray(cat.products)) return;
    getCart().forEach((item) => {
        if (item.isConcept) { const [z, l] = String(item.variantKey || '').split('-'), v = conceptVariant((cat.concepts || []).find((c) => String(c.id) === String(item.conceptId)), z, l); if (v) item.price = v.price; return; }
        if (item.isPackage) return;
        const p = cat.products.find((x) => String(x.id) === String(item.id));
        if (p) item.price = unitPrice(p, item.quantity || 1, cat.campaigns || []);
    });
}

export function calculateCartTotal() {
    repriceFromCatalog();
    let subTotal = 0;
    let discountTotal = 0;
    getCart().forEach(item => {
        const itemPrice = parseFloat(item.price) || 0;
        if (item.isPackage && Array.isArray(item.packageItems)) {
            const base = item.packageItems.reduce((a, si) => a + (parseFloat(si.price) || 0) * (si.quantity || 1), 0);
            subTotal += base * (item.quantity || 1);
            discountTotal += base * (item.quantity || 1) * ((parseFloat(item.discount) || 0) / 100);
        } else {
            subTotal += itemPrice * (item.quantity || 1);
        }
    });
    const total = Math.max(0, subTotal - discountTotal);
    return { subTotal, discountTotal, total };
}

export function getShippingFee(productTotal) {
    const { freeShipping } = getSettings();
    return productTotal < freeShipping ? 150 : 0;
}

export function formatMoney(amount) {
    return `₺${parseFloat(amount).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** Ödeme ekranı / sepet özeti için tutar dökümü */
export function calculatePaymentBreakdown() {
    const { subTotal, discountTotal, total } = calculateCartTotal();
    const shipping = getShippingFee(total);
    const grandTotal = total + shipping;

    return {
        subTotal,
        discountTotal,
        productTotal: total,
        shipping,
        grandTotal,
        freeShippingLimit: getSettings().freeShipping,
    };
}
