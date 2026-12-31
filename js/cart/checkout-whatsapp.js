import { requireConsent } from './display.js';
import { getCart, getSettings, calculateCartTotal } from './store.js';
import { getShippingFee } from './store.js';


export async function whatsappCheckout() {
    if (!requireConsent()) return;
    const { minOrder } = getSettings();
    const { total } = calculateCartTotal();

    if (total < minOrder) {
        alert(`Minimum sipariş tutarı ₺${minOrder.toLocaleString('tr-TR')} TL'dir.`);
        return;
    }

    const user = JSON.parse(localStorage.getItem('asmali_user_data') || '{}');
    if (!user.name || !user.phone || !user.address) {
        alert('Lütfen sipariş için profil bilgilerinizi doldurun.');
        const pm = document.getElementById('profile-modal');
        if (pm) pm.style.display = 'block';
        return;
    }

    // Sipariş önce sunucuda oluşur (fiyatlar sunucuda yeniden hesaplanır), sonra WhatsApp açılır
    const win = window.open('', '_blank');
    let result;
    try {
        const r = await fetch('/api/orders', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                payment: 'havale',
                customer: { name: user.name, phone: user.phone, address: user.address },
                items: getCart().map((i) => ({ id: i.id, name: i.name, quantity: i.quantity, price: i.price, isConcept: !!i.isConcept, isPackage: !!i.isPackage,
                    packageItems: i.isPackage ? (i.packageItems || []).map((p) => ({ id: p.id, quantity: p.quantity })) : undefined })),
            }),
        });
        result = await r.json();
        if (!r.ok || !result.success) throw new Error(result.error || 'Sipariş oluşturulamadı');
    } catch (e) {
        if (win) win.close();
        alert('Sipariş oluşturulamadı: ' + e.message);
        return;
    }

    try { const l = JSON.parse(localStorage.getItem('asmali_my_orders') || '[]').filter((x) => x !== result.orderId); l.unshift(result.orderId); localStorage.setItem('asmali_my_orders', JSON.stringify(l.slice(0, 20))); } catch {}
    const grandTotal = result.total;
    let msg = `*Asmalı Ambalaj — Yeni Sipariş*\nSipariş No: ${result.orderId}\n\n`;
    getCart().forEach((item) => {
        msg += `📦 ${item.quantity}× ${item.name}\n`;
        if (item.note) msg += `   └ 📝 Not: ${item.note}\n`;
        if (item.isConcept) msg += `   └ 👑 VIP Premium Özel Tasarım\n`;
        if (item.logo) msg += `   └ 🖼️ Logo yüklendi (WhatsApp üzerinden iletilecek)\n`;
    });
    msg += `\n*💰 Toplam (kargo dahil): ₺${grandTotal.toLocaleString('tr-TR', {minimumFractionDigits:2})}*\n`;
    msg += `Havale açıklamasına sipariş numarasını yazınız: ${result.orderId}\n\n`;
    msg += `👤 ${user.name}\n📞 ${user.phone}\n🏠 ${user.address}`;

    const url = `https://wa.me/905304640120?text=${encodeURIComponent(msg)}`;
    if (win) win.location.href = url; else window.location.href = url;
    alert(`Siparişiniz alındı. Sipariş numaranız: ${result.orderId}\nDurumu "Sipariş Takip" sayfasından izleyebilirsiniz.`);
}
