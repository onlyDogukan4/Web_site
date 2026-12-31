import { addPackageToCart } from './cart-actions.js';
import { loadData, startUpdatePolling } from './data.js';
import { initLang } from './lang.js';
import { adjustPkgQty, renderPackages } from './packages.js';
import { initDetailModal, openProductDetail } from './product-detail.js';
import { renderProducts, syncCardSteppers } from './products.js';
import { initReferences } from './references.js';
import { initSlider } from './slider.js';
import { state } from './state.js';
import { syncCartPrices } from './sync-cart.js';
import { initTheme } from './theme.js';

async function showFreeShipping() {
    try {
        const { freeShipping } = await (await fetch('/api/settings')).json();
        const el = document.getElementById('strip-shipping');
        if (!el || !(freeShipping > 0)) return;
        el.querySelector('span').textContent = `₺${Number(freeShipping).toLocaleString('tr-TR')} üzeri ücretsiz kargo`;
        el.hidden = false;
    } catch { /* şerit gizli kalır */ }
}

document.addEventListener('DOMContentLoaded', async () => {
    initTheme();
    initLang(() => {
        renderProducts();
        renderPackages();
    });
    initSlider();
    if (document.getElementById('ref-slot')) initReferences({ slot: '#ref-slot', all: 'konsept-bardaklar.html#referanslar' });
    if (document.getElementById('stories')) window.mountStories?.(document.getElementById('stories'));
    initDetailModal();

    await loadData();
    renderProducts();
    renderPackages();
    window.dispatchEvent(new Event('asmali:products'));
    showFreeShipping();

    startUpdatePolling({
        syncCartPrices,
        renderProducts,
        renderPackages,
    });
});

window.addEventListener('asmali:cart', syncCardSteppers);

Object.assign(window, {
    addPackageToCart,
    openProductDetail,
    adjustPkgQty,
    renderProducts,
});

Object.defineProperty(window, '_page', {
    get: () => state.page,
    set: (v) => {
        state.page = v;
    },
});
