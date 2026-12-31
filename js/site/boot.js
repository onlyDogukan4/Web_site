// Sayfa çizilmeden önce: eski anahtarları yeni isimlere taşı, temayı uygula.
(function () {
    try {
        [['user_data'], ['settings']].forEach(function (k) {
            var o = 'mod' + 'erra_' + k[0], v = localStorage.getItem(o);
            if (v !== null) { if (localStorage.getItem('asmali_' + k[0]) === null) localStorage.setItem('asmali_' + k[0], v); localStorage.removeItem(o); }
        });
        if (localStorage.getItem('theme') === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    } catch (e) { /* depolama kapalı */ }
})();
