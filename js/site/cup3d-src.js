// Üç boyutlu karton bardak: logo ve yazı kâğıda basılmış gibi sarılır, parmakla ya da fareyle çevrilir.
import { WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, LatheGeometry, CircleGeometry, PlaneGeometry, Vector2, MeshStandardMaterial, MeshBasicMaterial, CanvasTexture, SRGBColorSpace, HemisphereLight, DirectionalLight, DoubleSide, PCFSoftShadowMap, NoToneMapping } from 'three';

// Boylar mm: üst yarıçap, alt yarıçap, yükseklik (yaklaşık, yalnızca görünüm için)
const DIM = { '4oz': [31, 22.5, 61], '6.5oz': [35, 24.5, 74], '7oz': [36.5, 25.5, 79], '8oz': [40, 28, 91], '12oz': [45, 29.5, 110] };
const W = 2048, FIT = { s: [0.2, 0.34], m: [0.28, 0.46], l: [0.36, 0.58] };

/** Logonun beyaz zeminini ve boş kenarlarını temizler; beyaz logo beyaz bardakta kaybolmasın diye koyultur. */
export async function prepareLogo(url) {
    const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
    const k = Math.min(1, 1000 / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.max(1, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h), p = d.data, edge = [];
    for (let x = 0; x < w; x++) edge.push(x, (h - 1) * w + x);
    for (let y = 0; y < h; y++) edge.push(y * w, y * w + w - 1);
    const white = (i) => p[i * 4 + 3] < 12 || Math.min(p[i * 4], p[i * 4 + 1], p[i * 4 + 2]) > 226;
    if (edge.filter((i) => p[i * 4 + 3] > 200).length > edge.length * 0.6 && edge.filter(white).length > edge.length * 0.75) {
        const seen = new Uint8Array(w * h), st = edge.filter(white); st.forEach((i) => { seen[i] = 1; });
        while (st.length) {
            const i = st.pop(), x = i % w; p[i * 4 + 3] = 0;
            for (const n of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (n >= 0 && n < w * h && !seen[n] && white(n)) { seen[n] = 1; st.push(n); }
        }
    }
    let x0 = w, y0 = h, x1 = -1, y1 = -1, sum = 0, cnt = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; if (p[i + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; sum += Math.min(p[i], p[i + 1], p[i + 2]); cnt++; } }
    if (x1 < 0) return { canvas: c, white: false };
    const pale = sum / cnt > 236;
    if (pale) for (let i = 0; i < p.length; i += 4) if (p[i + 3]) { p[i] = 34; p[i + 1] = 48; p[i + 2] = 27; }
    g.putImageData(d, 0, 0);
    const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext('2d').drawImage(c, x0, y0, o.width, o.height, 0, 0, o.width, o.height);
    return { canvas: o, white: pale };
}

function wrapText(g, text, max) {
    const out = [];
    for (const para of text.split(/\n+/)) { let line = ''; for (const word of para.trim().split(/\s+/)) { const t = line ? line + ' ' + word : word; if (line && g.measureText(t).width > max) { out.push(line); line = word; } else line = t; } if (line) out.push(line); }
    return out;
}

const wave = (g, H, y0, amp, n, color) => { g.fillStyle = color; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 16) g.lineTo(x, H * y0 + Math.sin((x / W) * Math.PI * 2 * n) * H * amp); g.lineTo(W, H); g.fill(); };
const around = (g, text, H, y, px, color, n) => { g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${Math.round(H * px)}px Figtree, system-ui, sans-serif`; for (let i = 0; i <= n; i++) g.fillText(text, (W / n) * i, H * y); };
const rnd = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
function gear(g, x, y, r, a) { g.beginPath(); for (let i = 0; i < 40; i++) { const t = (i / 40) * Math.PI * 2 + a, q = i % 4 < 2 ? r : r * 0.78; g.lineTo(x + Math.cos(t) * q, y + Math.sin(t) * q); } g.closePath(); g.moveTo(x + r * 0.34, y); g.arc(x, y, r * 0.34, 0, 7); g.stroke(); }
/** Hazır tasarımların bardak çevresindeki deseni. Logo alanı (üst-orta) boş bırakılır. */
const THEME = {
    ofis(g, H) { wave(g, H, 0.74, 0.035, 3, '#c9d6e6'); wave(g, H, 0.79, 0.035, 3, '#1f3a5f'); g.fillStyle = '#1f3a5f'; g.fillRect(0, H * 0.055, W, H * 0.012); around(g, 'iyi çalışmalar', H, 0.915, 0.062, '#fff', 4); },
    fuar(g, H) { const y = H * 0.76, w = W / 32; g.fillStyle = '#b3261e'; g.fillRect(0, y, W, H); g.fillStyle = '#ecd08a'; for (let i = -1; i < 33; i += 2) { g.beginPath(); g.moveTo(i * w, y + H * 0.075); g.lineTo(i * w + w, y); g.lineTo(i * w + w * 2, y); g.lineTo(i * w + w, y + H * 0.075); g.fill(); } g.fillStyle = '#b3261e'; g.fillRect(0, H * 0.05, W, H * 0.03); around(g, 'standımıza hoş geldiniz', H, 0.915, 0.055, '#fff', 4); },
    sanayi(g, H) { g.strokeStyle = 'rgba(60,66,72,.2)'; g.lineWidth = 7; for (let i = 0; i < 4; i++) { gear(g, (i + 0.5) * (W / 4), H * 0.24, H * 0.12, i); gear(g, (i + 0.5) * (W / 4) + H * 0.15, H * 0.42, H * 0.085, i + 0.2); } const y = H * 0.75, w = W / 40; g.fillStyle = '#23272b'; g.fillRect(0, y, W, H); g.fillStyle = '#f2b705'; g.fillRect(0, y, W, H * 0.07); g.fillStyle = '#23272b'; for (let i = 0; i < 42; i += 2) { g.beginPath(); g.moveTo(i * w - w, y + H * 0.07); g.lineTo(i * w, y); g.lineTo(i * w + w, y); g.lineTo(i * w, y + H * 0.07); g.fill(); } around(g, 'kolay gelsin', H, 0.91, 0.066, '#f2b705', 4); },
    kafe(g, H) { const r = rnd(7); for (let i = 0; i < 64; i++) { const x = (i + 0.5) * (W / 64), y = H * (i % 2 ? 0.07 : 0.7) + (r() - 0.5) * H * 0.05; g.save(); g.translate(x, y); g.rotate(r() * 3); g.fillStyle = '#d9c3ad'; g.beginPath(); g.ellipse(0, 0, 15, 22, 0, 0, 7); g.fill(); g.strokeStyle = '#fefefc'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -18); g.quadraticCurveTo(8, 0, 0, 18); g.stroke(); g.restore(); } wave(g, H, 0.8, 0.028, 5, '#5b3a24'); around(g, 'afiyet olsun', H, 0.92, 0.066, '#f3e4d2', 4); },
    restoran(g, H) { const n = 64, w = W / n, y = H * 0.75; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const k = (i % 2) + (j % 2); if (k) { g.fillStyle = `rgba(63,115,48,${k * 0.4})`; g.fillRect(i * w, y + j * w, w, w); } } const b = y + 3 * w; g.fillStyle = '#3f7330'; g.fillRect(0, b, W, H - b); g.fillRect(0, H * 0.055, W, H * 0.02); around(g, 'yine bekleriz', H, (b / H + 1) / 2, 0.058, '#fff', 4); },
    acilis(g, H) { const r = rnd(11), c = ['#b3261e', '#ecd08a', '#3f7330', '#e58a7f']; for (let i = 0; i < 190; i++) { const x = r() * W, top = r() < 0.55, y = H * (top ? 0.03 + r() * 0.13 : 0.64 + r() * 0.12); g.save(); g.translate(x, y); g.rotate(r() * 3); g.fillStyle = c[i % 4]; if (i % 3) g.fillRect(-10, -5, 20, 10); else { g.beginPath(); g.arc(0, 0, 8, 0, 7); g.fill(); } g.restore(); } g.fillStyle = '#b3261e'; g.fillRect(0, H * 0.79, W, H); g.fillStyle = '#ecd08a'; g.fillRect(0, H * 0.79, W, H * 0.014); around(g, 'açılışımıza hoş geldiniz', H, 0.905, 0.053, '#fff', 4); },
};

/** Bir yüzün baskısı: logo, altında yazı. Boşsa silik yer tutucu. */
function artwork(s, H, mark) {
    const [fw, fh] = FIT[s.logoSize] || FIT.m, bw = Math.round(W * fw * 1.12), c = document.createElement('canvas'), g = c.getContext('2d');
    c.width = bw; c.height = H;
    const text = String(s.text || '').trim().slice(0, 160), top = H * (s.theme ? 0.12 : 0.13), avail = H * (s.theme ? 0.54 : 0.72);
    let lines = [], fs = 0;
    const font = (n, wgt = 700) => { g.font = `${wgt} ${n}px Figtree, system-ui, sans-serif`; };
    if (text) { fs = Math.round(H * (s.logo ? 0.08 : 0.13)); do { font(fs); lines = wrapText(g, text, bw * 0.9); fs -= 2; } while (fs > 26 && (lines.length * fs * 1.2 > avail * (s.logo ? 0.3 : 0.9) || lines.some((l) => g.measureText(l).width > bw * 0.9))); lines = lines.slice(0, 5); }
    const th = lines.length * fs * 1.2;
    let lw = 0, lh = 0;
    if (s.logo) { const k = Math.min((W * fw) / s.logo.width, Math.min(H * fh, avail - th - (th ? H * 0.04 : 0)) / s.logo.height); lw = s.logo.width * k; lh = s.logo.height * k; }
    let y = top + (avail - lh - th - (lh && th ? H * 0.04 : 0)) / 2;
    if (s.logo) { g.imageSmoothingQuality = 'high'; g.drawImage(s.logo, (bw - lw) / 2, y, lw, lh); y += lh + H * 0.04; }
    g.textAlign = 'center'; g.textBaseline = 'top'; g.fillStyle = '#22301b';
    lines.forEach((l, i) => { font(fs); g.fillText(l, bw / 2, y + i * fs * 1.2); });
    if (!s.logo && !text && mark) {
        g.strokeStyle = g.fillStyle = 'rgba(63,115,48,.42)'; g.lineWidth = 5; g.setLineDash([20, 15]); g.beginPath(); g.roundRect(bw * 0.12, H * (s.theme ? 0.22 : 0.3), bw * 0.76, H * 0.36, 28); g.stroke();
        font(H * 0.09); g.fillText('Logonuz', bw / 2, H * (s.theme ? 0.305 : 0.385)); font(H * 0.065, 600); g.fillText('burada', bw / 2, H * (s.theme ? 0.425 : 0.505));
    }
    return c;
}

export function createCup(host, init = {}) {
    const s = { size: '6.5oz', lid: 'nolid', logo: null, text: '', sides: 1, logoSize: 'm', mark: true, theme: '', ...init };
    const canvas = document.createElement('canvas'); canvas.className = 'cup3d'; host.appendChild(canvas);
    const r = new WebGLRenderer({ canvas, antialias: true, alpha: true });
    r.outputColorSpace = SRGBColorSpace; r.toneMapping = NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = PCFSoftShadowMap;
    const scene = new Scene(), cam = new PerspectiveCamera(24, 1, 10, 2000), cup = new Group(); scene.add(cup);
    scene.add(new HemisphereLight(0xffffff, 0xd3dbd0, 1.75));
    const key = new DirectionalLight(0xffffff, 1.9); key.position.set(-120, 170, 190); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 5; key.shadow.normalBias = 1.2;
    Object.assign(key.shadow.camera, { left: -130, right: 130, top: 150, bottom: -90, near: 20, far: 600 }); scene.add(key);
    const fill = new DirectionalLight(0xffffff, 0.3); fill.position.set(200, 60, 80); scene.add(fill);

    const tex = document.createElement('canvas'); tex.width = W; tex.height = 860;
    const map = new CanvasTexture(tex); map.colorSpace = SRGBColorSpace; map.anisotropy = r.capabilities.getMaxAnisotropy();
    const paper = new MeshStandardMaterial({ map, roughness: 0.62 }), plain = new MeshStandardMaterial({ color: 0xfbfbf8, roughness: 0.7 }), inner = new MeshStandardMaterial({ color: 0xf1f1ec, roughness: 0.8, side: DoubleSide }), plastic = new MeshStandardMaterial({ color: 0xfafafa, roughness: 0.32 });
    // Yumuşak zemin gölgesi
    const sh = document.createElement('canvas'); sh.width = sh.height = 256; const sg = sh.getContext('2d'), gr = sg.createRadialGradient(128, 128, 20, 128, 128, 128); gr.addColorStop(0, 'rgba(27,36,23,.42)'); gr.addColorStop(0.45, 'rgba(27,36,23,.16)'); gr.addColorStop(1, 'rgba(27,36,23,0)'); sg.fillStyle = gr; sg.fillRect(0, 0, 256, 256);
    const floor = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: new CanvasTexture(sh), transparent: true, depthWrite: false })); floor.rotation.x = -Math.PI / 2; scene.add(floor);

    let shape = '', raf = 0, vel = 0, drag = null, auto = 0, dead = false, tween = null;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const lathe = (pts, mat, cast) => { const m = new Mesh(new LatheGeometry(pts.map(([x, y]) => new Vector2(x, y)), 128), mat); m.castShadow = !!cast; cup.add(m); return m; };

    function build() {
        const id = s.size + s.lid; if (id === shape) return; shape = id;
        cup.children.slice().forEach((m) => { m.geometry.dispose(); cup.remove(m); });
        const [rt, rb, h] = DIM[s.size] || DIM['6.5oz'];
        const wall = lathe([[rb, 0], [rt, h]], paper, true); wall.receiveShadow = true;   // u çevre, v yükseklik
        lathe([[rb - 1.5, 5], [rt - 1, h - 0.5]], inner); lathe([[rb, 0], [rb - 1.6, 0], [rb - 1.6, 5]], plain);
        const base = new Mesh(new CircleGeometry(rb - 1, 64), inner); base.rotation.x = -Math.PI / 2; base.position.y = 5; cup.add(base);
        const rim = []; for (let i = 0; i <= 16; i++) { const a = (i / 16) * Math.PI * 2; rim.push([rt + 0.5 + Math.cos(a) * 1.55, h + Math.sin(a) * 1.55]); } lathe(rim, plain, s.lid !== 'lid');
        if (s.lid === 'lid') lathe([[rt + 1.2, h - 4], [rt + 3, h - 4], [rt + 3.2, h - 0.5], [rt + 2.6, h + 2.4], [rt - 0.6, h + 3.2], [rt - 1.6, h + 4.4], [rt - 3.2, h + 11.6], [rt - 4.6, h + 13], [rt - 6.6, h + 13], [rt - 7.6, h + 11.4], [rt - 9, h + 10.6], [0.01, h + 10.6]], plastic, true);
        const top = h + (s.lid === 'lid' ? 13 : 1.5), k = Math.pow(112 / h, 0.62); cup.scale.setScalar(k); cup.userData = { top: top * k };
        floor.scale.setScalar(rb * k * 3.5); floor.position.y = -0.4;
        frame();
    }
    function frame() {
        const mid = cup.userData.top * 0.47, asp = cam.aspect || 1, dist = Math.max(355, 330 / Math.max(asp, 0.4));
        cam.position.set(0, mid + dist * 0.235, dist * 0.97); cam.lookAt(0, mid - 1, 0);
    }
    function paint() {
        const [rt, rb, h] = DIM[s.size] || DIM['6.5oz'], rm = (rt + rb) / 2, H = Math.round((Math.hypot(h, rt - rb) / (2 * Math.PI * rm)) * W);
        if (tex.height !== H) { tex.height = H; map.dispose(); }
        const g = tex.getContext('2d'); g.fillStyle = '#fefefc'; g.fillRect(0, 0, W, H);
        THEME[s.theme]?.(g, H);
        const seam = g.createLinearGradient(0, 0, 14, 0); seam.addColorStop(0, 'rgba(60,70,50,.26)'); seam.addColorStop(1, 'rgba(60,70,50,0)'); g.fillStyle = seam; g.fillRect(0, 0, 14, H);
        const put = (art, u) => { // koninin daralmasını satır satır dengeler: logo eğilmeden durur
            for (let y = 0; y < H; y += 2) { const rad = rt + (rb - rt) * (y / H), w = (art.width * rm) / rad; g.drawImage(art, 0, y, art.width, 2, W * u - w / 2, y, w, 2); }
        };
        put(artwork(s, H, s.mark), s.sides === 2 ? 0.25 : 0.5); if (s.sides === 2) put(artwork(s, H, s.mark), 0.75);
        map.needsUpdate = true;
    }
    // Ön yüz kameraya baksın: Lathe'de u=0 noktası +z yönündedir
    const front = () => (s.sides === 2 ? -Math.PI / 2 : Math.PI);
    function size() {
        const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
        r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); frame(); kick();
    }
    function tick(t) {
        raf = 0; if (dead) return; let more = false;
        if (tween) { const q = Math.min(1, (t - tween.t) / tween.d), e = 1 - Math.pow(1 - q, 3); if (tween.t > t) tween.t = t; cup.rotation.y = tween.a + (tween.b - tween.a) * e; if (q < 1) more = true; else tween = null; }
        else if (!drag && auto) { cup.rotation.y += auto; more = true; }
        else if (!drag && Math.abs(vel) > 0.0004) { cup.rotation.y += vel; vel *= 0.94; more = true; }
        r.render(scene, cam); if (more) kick();
    }
    const kick = () => { if (!raf && !dead) raf = requestAnimationFrame(tick); };
    const turn = (to, d = 650) => { vel = 0; auto = 0; if (calm) { cup.rotation.y = to; kick(); return; } tween = { a: cup.rotation.y, b: to, t: performance.now(), d }; kick(); };

    canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX }; tween = null; auto = 0; vel = 0; canvas.setPointerCapture(e.pointerId); host.classList.add('is-turned'); });
    canvas.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - drag.x; drag.x = e.clientX; vel = dx * 0.0095; cup.rotation.y += vel; kick(); });
    ['pointerup', 'pointercancel'].forEach((n) => canvas.addEventListener(n, () => { if (drag) { drag = null; kick(); } }));
    canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); host.dispatchEvent(new Event('cuplost')); });
    const ro = new ResizeObserver(size); ro.observe(host);

    cup.rotation.y = front(); build(); paint(); size();
    document.fonts?.ready.then(() => { if (!dead) { paint(); kick(); } });
    return {
        set(next) { const f = front(); Object.assign(s, next); build(); paint(); if (front() !== f) turn(front(), 500); kick(); },
        step(dir) { host.classList.add('is-turned'); turn((tween ? tween.b : cup.rotation.y) + (dir * Math.PI) / 3, 420); },
        showOff() { if (calm) { cup.rotation.y = front(); kick(); return; } cup.rotation.y = front() - Math.PI * 2; turn(front(), 2300); },
        spin(v = 0.008) { auto = calm ? 0 : v; kick(); },
        snapshot(px = 420) {
            const y = cup.rotation.y, a = cam.aspect, w = host.clientWidth, h = host.clientHeight; cup.rotation.y = front() + 0.12;
            r.setPixelRatio(1); r.setSize(px, px, false); cam.aspect = 1; cam.updateProjectionMatrix(); frame(); r.render(scene, cam);
            const out = canvas.toDataURL('image/webp', 0.85); cup.rotation.y = y; cam.aspect = a; if (w && h) size(); r.render(scene, cam); return out;
        },
        destroy() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); map.dispose(); cup.children.forEach((m) => m.geometry.dispose()); r.dispose(); r.forceContextLoss(); canvas.remove(); },
    };
}
