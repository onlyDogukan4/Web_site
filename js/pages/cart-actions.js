import { state } from './state.js';

/** Paket satırı; standart ürün ekleme js/cart içindeki tek addToCart ile yapılır. */
export function addPackageToCart(packageId) {
    const pkg = state.packages.find((p) => String(p.id) === String(packageId));
    if (!pkg) return;
    const packageItems = String(pkg.items || '').split(',').map((s) => s.trim()).map((id) => {
        const p = state.products.find((x) => String(x.id) === id);
        return p && { id: p.id, name: p.name_tr, price: parseFloat(p.price), image: p.image, quantity: window.onCardQuantities[`${packageId}-${p.id}`] || 1 };
    }).filter(Boolean);
    if (packageItems.length) window.addToCart({ id: String(pkg.id), name: pkg.name, image: pkg.image || 'images/bardak.png', discount: pkg.discount || 0, quantity: 1, isPackage: true, packageItems });
}
