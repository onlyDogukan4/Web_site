import { CUP_SIZES, QTY_MAX } from './cups.js';

/** Mr. Karton'un yanıtındaki komutları ayıklar ve doğrular. */
const PAGES = ['index.html', 'urunler.html', 'konsept-bardaklar.html', 'takip.html', 'sss.html', 'iptal-iade.html', 'iletisim.html', 'about.html'];
const NAMES = 'START_CUP|ADD_CART|OPEN_PAGE|SET_QTY|REMOVE_CART|OPEN_CART|CHECKOUT|OPEN_PROFILE|TRACK|THEME|LANG|STORY|SEARCH';
const TAG = new RegExp(`\\[(${NAMES})\\s*:?\\s*(\\{[^{}]*\\}|[^\\]]*)\\]`, 'gi');

export function parseAgentCommands(text) {
    const actions = [];
    for (const [, name, raw] of String(text).matchAll(TAG)) {
        const type = name.toUpperCase(), payload = raw.trim();
        if (type === 'ADD_CART' && payload) actions.push({ type: 'add_cart', productQuery: payload.slice(0, 120) });
        if (type === 'OPEN_PAGE' && PAGES.includes(payload)) actions.push({ type: 'open_page', url: payload });
        if (type === 'SET_QTY') { const [n, q] = payload.split('|').map((x) => x.trim()), v = Math.floor(Number(q)); if (n && v >= 1 && v <= QTY_MAX) actions.push({ type: 'set_qty', name: n.slice(0, 120), quantity: v }); }
        if (type === 'REMOVE_CART' && payload) actions.push({ type: 'remove_cart', name: payload.slice(0, 120) });
        if (['OPEN_CART', 'CHECKOUT', 'OPEN_PROFILE'].includes(type)) actions.push({ type: type.toLowerCase() });
        if (type === 'TRACK' && /^[A-Z0-9-]{6,20}$/i.test(payload)) actions.push({ type: 'track', id: payload.toUpperCase() });
        if (type === 'THEME' && ['dark', 'light'].includes(payload)) actions.push({ type: 'theme', value: payload });
        if (type === 'LANG' && ['tr', 'en'].includes(payload)) actions.push({ type: 'lang', value: payload });
        if (type === 'STORY') actions.push({ type: 'story', id: /^[a-z0-9-]{1,40}$/i.test(payload) ? payload : 'nasil' });
        if (type === 'SEARCH' && payload) actions.push({ type: 'search', q: payload.slice(0, 60) });
        if (type === 'START_CUP') {
            let d = {}; try { d = JSON.parse(payload || '{}'); } catch { /* boş başlar */ }
            const q = Math.floor(Number(d.quantity));
            actions.push({ type: 'start_cup', data: {
                ...(d.conceptId ? { conceptId: String(d.conceptId).slice(0, 60) } : {}),
                ...(CUP_SIZES.some((s) => s.id === d.size) ? { size: d.size } : {}),
                ...(['lid', 'nolid'].includes(d.lid) ? { lid: d.lid } : {}),
                ...(q >= 1 && q <= QTY_MAX ? { quantity: q } : {}),
                ...(d.note ? { note: String(d.note).slice(0, 300) } : {}),
            } });
        }
    }
    return { actions, cleanText: String(text).replace(TAG, '').replace(new RegExp(`\\[(${NAMES})[^\\]]*\\]?`, 'gi'), '').replace(/\n{3,}/g, '\n\n').trim() };
}
