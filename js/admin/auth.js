import { init } from './core.js';
import { mountPubBar } from './net.js';

export async function checkLogin() {
    try {
        const r = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password: document.getElementById('admin-pass')?.value ?? '' }) });
        const d = await r.json();
        if (r.ok && d.token) {
            sessionStorage.setItem('adm_token', d.token);
            sessionStorage.setItem('adm_logged', '1');
            document.getElementById('login-overlay').style.display = 'none';
            mountPubBar();
            init();
        } else alert(d.error || 'Hatalı şifre!');
    } catch { alert('Sunucuya ulaşılamadı.'); }
}

export function logout() {
    sessionStorage.removeItem('adm_logged');
    sessionStorage.removeItem('adm_token');
    location.reload();
}
