// Ortak davranışlar. Ana sayfa kendi dil/tema kodunu kullanır.
(function () {
    'use strict';
    const $ = (id) => document.getElementById(id);
    // Klavye: role="button" ikonları Enter/Boşluk ile de çalışsın
    document.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.nav-icons > i[role="button"]')) { e.preventDefault(); e.target.click(); }
    });
    // Alt sayfalardaki arama ana sayfadaki ürünlere götürür
    $('site-search')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = $('search-input').value.trim();
        if (q) location.href = 'index.html?ara=' + encodeURIComponent(q) + '#urunler';
    });
    if (document.querySelector('.slider')) return;

    let lang = localStorage.getItem('lang') || 'tr';
    const langBtn = $('lang-toggle');
    function applyLang() {
        document.querySelectorAll('[data-tr]').forEach((el) => { const v = el.getAttribute('data-' + lang); if (v) el.textContent = v; });
        document.querySelectorAll('[data-tr-placeholder]').forEach((el) => { const v = el.getAttribute(`data-${lang}-placeholder`); if (v) el.placeholder = v; });
        if (langBtn) langBtn.textContent = lang === 'tr' ? 'EN' : 'TR';
        document.documentElement.lang = lang;
    }
    langBtn?.addEventListener('click', (e) => { e.preventDefault(); lang = lang === 'tr' ? 'en' : 'tr'; localStorage.setItem('lang', lang); applyLang(); });
    applyLang();

    const theme = $('theme-toggle');
    const icon = () => { const d = document.documentElement.getAttribute('data-theme') === 'dark'; theme?.classList.toggle('fa-sun', d); theme?.classList.toggle('fa-moon', !d); };
    theme?.addEventListener('click', () => {
        const d = document.documentElement.getAttribute('data-theme') === 'dark';
        if (d) document.documentElement.removeAttribute('data-theme'); else document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('theme', d ? 'light' : 'dark'); icon();
    });
    icon();

    const ov = $('search-overlay');
    const closeSearch = () => ov?.classList.remove('active');
    $('open-search')?.addEventListener('click', () => { ov?.classList.add('active'); setTimeout(() => $('search-input')?.focus(), 80); });
    $('close-search')?.addEventListener('click', closeSearch);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSearch(); });
})();
