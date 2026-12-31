// Ürün kataloğu: ana sayfa yüklediyse onu kullanır, diğer sayfalarda sunucudan bir kez çeker.
let pending = null;
export async function loadCatalog() {
    if (window.asmaliCatalog?.products?.length && window.asmaliCatalog.concepts) return window.asmaliCatalog;
    pending ||= Promise.all(['products', 'campaigns', 'concepts'].map((k) => fetch('/api/' + k).then((r) => (r.ok ? r.json() : [])).catch(() => [])))
        .then(([products, campaigns, concepts]) => { pending = null; return (window.asmaliCatalog = { products, campaigns, concepts }); });
    return pending;
}
