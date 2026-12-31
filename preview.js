// Önizleme modu: admin panelinden "Önizle" ile açılınca taslak veriyi gösterir (müşteriler görmez).
(function () {
    var q = new URLSearchParams(location.search);
    if (q.get('preview') === '1') sessionStorage.setItem('asmali_preview', '1');
    if (q.get('preview') === '0') sessionStorage.removeItem('asmali_preview');
    var tok = sessionStorage.getItem('adm_token');
    if (!sessionStorage.getItem('asmali_preview') || !tok) return;
    var DRAFTS = /^\/api\/(products|campaigns|packages|concepts|settings|slides|references|stories)(\?|$)/;
    var _f = window.fetch.bind(window);
    window.fetch = function (u, o) {
        if (typeof u === 'string' && DRAFTS.test(u)) {
            u += (u.indexOf('?') > -1 ? '&' : '?') + 'draft=1';
            o = Object.assign({}, o, { headers: Object.assign({}, o && o.headers, { Authorization: 'Bearer ' + tok }) });
        }
        return _f(u, o);
    };
    document.addEventListener('DOMContentLoaded', function () {
        var b = document.createElement('div');
        b.style.cssText = 'position:fixed;top:0;left:0;right:0;z-index:2147483647;background:#f59e0b;color:#111;font:700 14px sans-serif;text-align:center;padding:8px;box-shadow:0 2px 10px rgba(0,0,0,.3)';
        b.innerHTML = '👀 ÖNİZLEME — Bu değişiklikler henüz YAYINDA DEĞİL. <a href="/admin" style="color:#111;text-decoration:underline">Panele dön</a>';
        document.body.appendChild(b); document.body.style.paddingTop = '38px';
    });
})();
