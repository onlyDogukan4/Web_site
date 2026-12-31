// Ürün kataloğu: ana sayfa yüklediyse onu kullanır, diğer sayfalarda sunucudan bir kez çeker.
let pending = null;
export async function loadCatalog() {
    if (window.asmaliCatalog?.products?.length) return window.asmaliCatalog;
    pending ||= Promise.all(['products', 'campaigns'].map((k) => fetch('/api/' + k).then((r) => (r.ok ? r.json() : [])).catch(() => [])))
        .then(([products, campaigns]) => { pending = null; return (window.asmaliCatalog = { products, campaigns }); });
    return pending;
}
