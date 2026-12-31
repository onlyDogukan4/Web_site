import { isEnglish } from './lang.js';
import { state } from './state.js';

export function initDetailModal() {
    const m = document.getElementById('product-detail-modal');
    m?.addEventListener('click', (e) => { if (e.target === m) m.style.display = 'none'; });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && m) m.style.display = 'none'; });
    document.querySelector('.detail-close')?.addEventListener('click', () => {
        document.getElementById('product-detail-modal').style.display = 'none';
    });
}

export function openProductDetail(id) {
    const p = state.products.find((x) => String(x.id) === String(id));
    if (!p) return;
    const isEn = isEnglish();
    document.getElementById('detail-img').src = p.image || 'images/bardak.png';
    document.getElementById('detail-title').textContent = isEn ? p.name_en || p.name_tr : p.name_tr;
    document.getElementById('detail-price').textContent =
        '₺' + parseFloat(p.price).toLocaleString('tr-TR', { minimumFractionDigits: 2 });
    document.getElementById('detail-desc').textContent = isEn
        ? p.description_en || p.description_tr || ''
        : p.description_tr || '';
    const add = document.getElementById('detail-add-btn'); add.dataset.label ||= add.innerHTML; add.disabled = p.status === 'oos'; add.innerHTML = add.disabled ? 'Stokta yok' : add.dataset.label;
    document.getElementById('detail-add-btn').onclick = () => {
        document.getElementById('product-detail-modal').style.display = 'none';
        window.addToCart(p.id);
    };
    document.getElementById('product-detail-modal').style.display = 'block';
}
