// Yönetim ekranlarında "bildirimleri aç" (bilgisayar paneli ve /app ortak kullanır)
(function () {
    const ok = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent), app = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    const bytes = (s) => Uint8Array.from(atob((s + '='.repeat((4 - (s.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
    const call = async (token, method, body) => {
        const r = await fetch('/api/push', { method, headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' }, body: body && JSON.stringify(body) });
        const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || 'Sunucuya ulaşılamadı'); return d;
    };
    window.AsmaliPush = {
        async state() {
            if (!ok) return ios && !app ? 'ios' : 'yok';
            if (Notification.permission === 'denied') return 'engelli';
            const reg = await navigator.serviceWorker.getRegistration('/'); return (await reg?.pushManager.getSubscription()) ? 'acik' : 'kapali';
        },
        async enable(token) {
            const st = await this.state();
            if (st === 'ios') throw new Error('iPhone\'da önce bu sayfayı Safari\'de açın, Paylaş > Ana Ekrana Ekle deyin. Sonra ana ekrandaki uygulamadan bildirimi açın.');
            if (st === 'yok') throw new Error('Bu tarayıcı bildirim göndermiyor. Telefonda Chrome\'dan /app adresini açın.');
            if ((await Notification.requestPermission()) !== 'granted') throw new Error('Bildirim izni kapalı. Tarayıcı ayarlarından bu siteye izin verin.');
            await navigator.serviceWorker.register('/sw.js'); const reg = await navigator.serviceWorker.ready;
            const { publicKey } = await call(token, 'GET'); let sub = await reg.pushManager.getSubscription();
            const cur = sub?.options?.applicationServerKey; if (sub && cur && String(new Uint8Array(cur)) !== String(bytes(publicKey))) { await sub.unsubscribe(); sub = null; }
            sub ||= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bytes(publicKey) });
            const d = await call(token, 'POST', { subscription: sub.toJSON(), label: navigator.userAgent.slice(0, 60) });
            if (!d.sent) throw new Error('Cihaz kaydedildi ama deneme bildirimi gönderilemedi. Biraz sonra yeniden deneyin.');
        },
        async disable(token) {
            const reg = await navigator.serviceWorker.getRegistration('/'), sub = await reg?.pushManager.getSubscription(); if (!sub) return;
            await call(token, 'DELETE', { endpoint: sub.endpoint }); await sub.unsubscribe();
        },
    };
})();
