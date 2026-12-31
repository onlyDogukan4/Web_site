/** Logoyu tarayıcıda küçültür: sepet ve sunucu sınırına takılmaz, saydamlık korunur. */
export async function shrinkImage(file, max = 1200, limit = 800000) {
    const url = URL.createObjectURL(file);
    try {
        const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Bu görsel açılamadı. PNG veya JPG deneyin.')); i.src = url; });
        for (let side = max; side >= 300; side = Math.round(side * 0.75)) {
            const w = img.naturalWidth || 800, h = img.naturalHeight || 800, k = Math.min(1, side / Math.max(w, h));
            const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            const png = c.toDataURL('image/png'); if (png.length <= limit) return png;
            const webp = c.toDataURL('image/webp', 0.9); if (webp.startsWith('data:image/webp') && webp.length <= limit) return webp;
        }
        throw new Error('Görsel çok büyük, daha küçük bir dosya deneyin.');
    } finally { URL.revokeObjectURL(url); }
}

const toData = (f) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => no(new Error('Dosya okunamadı.')); r.readAsDataURL(f); });

/** Logoyu ya da PDF tasarımı siteye yükler. @returns {{url:string,pdf:boolean,name:string}} */
export async function uploadDesign(file) {
    const isPdf = /pdf$/i.test(file.type) || /\.pdf$/i.test(file.name);
    if (!isPdf && !/^image\//.test(file.type)) throw new Error('PNG, JPG veya PDF seçin.');
    if (isPdf && file.size > 3 * 1024 * 1024) throw new Error('PDF en fazla 3 MB olabilir. Logonun ekran görüntüsünü de yükleyebilirsiniz.');
    const data = isPdf ? (await toData(file)).replace(/^data:[^;]*;/, 'data:application/pdf;') : await shrinkImage(file, 1800, 2400000);
    let r; try { r = await fetch('/api/upload', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ data }) }); } catch { throw new Error('Bağlantı kurulamadı, tekrar deneyin.'); }
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || 'Dosya yüklenemedi, tekrar deneyin.');
    return { url: d.url, pdf: d.pdf, name: file.name.slice(0, 80) };
}
