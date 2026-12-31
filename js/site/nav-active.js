/**
 * Aktif menü sekmesini mevcut sayfaya göre işaretler (tüm site sayfaları).
 */
(function initActiveNav() {
    'use strict';

    // Aynı sayfadaki bölüme giden menü bağlantısı sayfayı yeniden yüklemesin
    document.addEventListener('click', (e) => {
        const a = e.target.closest('a[href*="index.html#"]'), el = a && document.getElementById(a.hash.slice(1));
        if (el) { e.preventDefault(); history.replaceState(null, '', a.hash); el.scrollIntoView(); }
    });

    function markActiveNav() {
        const page = (h) => h.split('/').pop().split(/[?#]/)[0].replace(/\.html$/, '') || 'index';
        const path = page(location.pathname);
        document.querySelectorAll('.nav-links a[href]').forEach((link) => {
            const href = link.getAttribute('href');
            if (!href || href.includes('#')) return;
            link.classList.toggle('active', page(href) === path);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', markActiveNav);
    } else {
        markActiveNav();
    }
})();
