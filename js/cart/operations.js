import { getCart, setCart, saveCart } from './store.js';
import { fixQty, QTY_STEP } from '../../lib/cups.js';
import { loadCatalog } from './catalog.js';
import { updateCartDisplay, openCart, bump } from './display.js';

const MAX = 10000;

/** Standart ürün (id) ya da hazır satır (özel bardak, paket) ekler. */
export function addToCart(idOrItem, name, price) {
    let item = idOrItem;
    if (typeof idOrItem !== 'object') {
        const p = (window.asmaliCatalog?.products || []).find((x) => String(x.id) === String(idOrItem));
        item = { id: String(idOrItem), name: p?.name_tr || name || 'Ürün', image: p?.image || 'images/bardak.png', price: parseFloat(p?.price ?? price) || 0, quantity: 1 };
    }
    const cart = getCart(), found = cart.find((x) => String(x.id) === String(item.id));
    const qty = item.isConcept ? fixQty(item.quantity) : Math.min(MAX, Math.max(1, Math.floor(item.quantity) || 1));
    if (found) found.quantity = Math.min(MAX, found.quantity + qty);
    else cart.push({ ...item, id: String(item.id), quantity: qty });
    saveCart(); updateCartDisplay(); bump();
    // Geniş ekranda sepet açılır; telefonda alttaki sepet çubuğu alışverişi bölmez.
    if (!item.isConcept && !item.silent && matchMedia('(min-width: 769px)').matches) openCart();
    return item;
}

export function removeFromCart(id) {
    const cart = getCart(), i = cart.findIndex((x) => String(x.id) === String(id));
    if (i < 0) return;
    const [gone] = cart.splice(i, 1);
    setCart(cart);
    updateCartDisplay({ undo: { item: gone, index: i } });
}
export function undoRemove({ item, index }) {
    const cart = getCart(); cart.splice(index, 0, item); setCart(cart); updateCartDisplay();
}
export function setItemQuantity(id, value) {
    const item = getCart().find((x) => String(x.id) === String(id));
    if (!item) return;
    const q = Math.floor(Number(value));
    if (!(q > 0)) return removeFromCart(id);
    item.quantity = item.isConcept ? fixQty(q) : Math.min(MAX, q); saveCart(); updateCartDisplay();
}
export function updateItemQuantity(id, change) {
    const item = getCart().find((x) => String(x.id) === String(id));
    if (item) setItemQuantity(id, item.quantity + change * (item.isConcept ? QTY_STEP : 1));
}

/** Sohbet danışmanı ürünü adıyla ekler (her sayfada çalışır). */
export async function addToCartByMatch(keyword) {
    const { products } = await loadCatalog();
    const n = (t) => String(t || '').toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim(), k = n(keyword);
    const p = k && (products.find((x) => n(x.name_tr) === k) || products.find((x) => n(x.name_tr).includes(k)));
    if (!p || p.status === 'oos') return { success: false };
    addToCart({ id: String(p.id), name: p.name_tr, image: p.image, price: p.price, quantity: 1, silent: true });
    return { success: true, name: p.name_tr, id: String(p.id) };
}
