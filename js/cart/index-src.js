import { fetchSettingsFromServer, setCart, getCart, saveCart } from './store.js';
import { addToCart, addToCartByMatch, removeFromCart, setItemQuantity, updateItemQuantity, undoRemove } from './operations.js';
import { updateCartDisplay, openCart, closeCart, goStep, goBack, nextFromCart, isOpen } from './display.js';
import { loadCatalog } from './catalog.js';
import '../site/profile.js';
import '../site/stories.js';
import '../site/search.js';

// Eski sürümden kalan, boyu belli olmayan özel bardaklar sunucuda fiyatlanamaz: temizle
{ const c = getCart(), ok = c.filter((i) => i && i.id && (!i.isConcept || /-(lid|nolid)$/.test(i.variantKey || ''))); if (ok.length !== c.length) setCart(ok); }

const drawer = document.getElementById('cart-modal');
document.getElementById('open-cart-modal')?.addEventListener('click', openCart);
document.getElementById('cart-bar')?.addEventListener('click', openCart);
document.getElementById('cart-close-btn')?.addEventListener('click', closeCart);
document.getElementById('cart-overlay')?.addEventListener('click', closeCart);
document.getElementById('cart-back')?.addEventListener('click', goBack);
document.addEventListener('keydown', (e) => {
    if (!isOpen()) return;
    if (e.key === 'Escape') closeCart();
    if (e.key === 'Tab') {   // odak pencerenin içinde kalsın
        const f = [...drawer.querySelectorAll('button,a[href],input,select,textarea')].filter((x) => !x.disabled && x.offsetParent);
        const a = f[0], z = f.at(-1);
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
});
drawer?.addEventListener('click', async (e) => {
    const copy = e.target.closest('[data-copy]');
    if (copy) { try { await navigator.clipboard.writeText(copy.dataset.copy); copy.textContent = 'Kopyalandı'; } catch { copy.textContent = 'Seçip kopyalayın'; } setTimeout(() => { copy.textContent = 'Kopyala'; }, 1800); return; }
    const b = e.target.closest('[data-act]'); if (!b) return;
    const { act, id, v } = b.dataset;
    if (act === 'inc') updateItemQuantity(id, 1);
    else if (act === 'dec') updateItemQuantity(id, -1);
    else if (act === 'set') setItemQuantity(id, v);
    else if (act === 'del') removeFromCart(id);
    else if (act === 'add') { await loadCatalog(); addToCart(id); }
    else if (act === 'checkout') nextFromCart();
    else if (act === 'edit-info') goStep('info');
    else if (act === 'edit-cart') goStep('cart');
    else if (act === 'close') closeCart();
});
drawer?.addEventListener('change', (e) => { if (e.target.dataset.qty) setItemQuantity(e.target.dataset.qty, e.target.value); });
window.addEventListener('storage', (e) => { if (e.key === 'cart') { window.asmaliCart = JSON.parse(e.newValue || '[]'); updateCartDisplay(); } });

Object.assign(window, { addToCart, addToCartByMatch, removeFromCart, updateItemQuantity, updateCartDisplay, openCart, closeCart, asmaliUndo: undoRemove, asmaliSaveCart: saveCart, setItemQuantity, openCheckout: () => { openCart(); nextFromCart(); } });

const sync = () => { if (!document.hidden) fetchSettingsFromServer(); };
sync(); updateCartDisplay();
document.addEventListener('visibilitychange', sync);
setInterval(sync, 60000);
loadCatalog().then(() => updateCartDisplay());
