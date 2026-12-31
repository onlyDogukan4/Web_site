/**
 * Aktif menü sekmesini mevcut sayfaya göre işaretler (tüm site sayfaları).
 */
(function initActiveNav() {
    'use strict';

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
