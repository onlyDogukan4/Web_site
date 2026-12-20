import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { readData, writeData } from './lib/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = 3000;

// ── Yardımcılar ──────────────────────────────────────────────────────────────

function parseBody(req) {
    return new Promise((resolve) => {
        let body = '';
        req.on('data', chunk => { body += chunk.toString(); });
        req.on('end', () => {
            try { resolve(JSON.parse(body)); } catch { resolve({}); }
        });
    });
}

function json(res, data, status = 200) {
    res.writeHead(status, {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
        'Cache-Control': 'no-store'
    });
    res.end(JSON.stringify(data));
}

// ── Vercel API handler adaptörü ─────────────────────────────────────────────

function createVercelRes(nodeRes) {
    const res = {
        statusCode: 200,
        setHeader(k, v) {
            nodeRes.setHeader(k, v);
        },
        status(code) {
            res.statusCode = code;
            return res;
        },
        json(data) {
            nodeRes.statusCode = res.statusCode;
            nodeRes.setHeader('Content-Type', 'application/json');
            nodeRes.end(JSON.stringify(data));
        },
        send(data) {
            nodeRes.statusCode = res.statusCode;
            nodeRes.end(typeof data === 'string' ? data : String(data));
        },
        end(chunk) {
            nodeRes.statusCode = res.statusCode;
            nodeRes.end(chunk);
        },
    };
    return res;
}

async function runApiHandler(importPath, req, nodeRes) {
    const mod = await import(importPath);
    const handler = mod.default;
    const body = await parseBody(req);
    const vercelReq = {
        method: req.method,
        headers: req.headers,
        body,
        query: Object.fromEntries(new URL(req.url, 'http://localhost').searchParams),
    };
    const vercelRes = createVercelRes(nodeRes);
    await handler(vercelReq, vercelRes);
}

// ── Sunucu ───────────────────────────────────────────────────────────────────

const server = http.createServer(async (req, res) => {
    const url = req.url.split('?')[0];

    // CORS preflight
    if (req.method === 'OPTIONS') {
        res.writeHead(204, {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type'
        });
        res.end();
        return;
    }

    // ── Veri API'leri: Vercel'deki api/data.js ile aynı kod (yetki, taslak, fiyat doğrulama dahil) ──
    const RES = { products: 1, packages: 1, concepts: 1, campaigns: 1, settings: 1, orders: 1, slides: 1, references: 1, login: 1, publish: 1, img: 1, 'payment-hook': 1 };
    const m = url.match(/^\/api\/([a-z-]+)$/);
    const resource = m ? (m[1] === 'last-update' ? 'settings' : m[1]) : null;
    if (resource && RES[resource]) {
        try {
            const handler = (await import('./api/data.js')).default;
            const body = await parseBody(req);
            const q = Object.fromEntries(new URL(req.url, 'http://localhost').searchParams);
            if (m[1] === 'last-update') q.type = 'last-update';
            const vercelReq = { method: req.method, headers: req.headers, body, query: { ...q, resource }, socket: { remoteAddress: req.socket.remoteAddress } };
            const vres = createVercelRes(res);
            vres.setHeader = (k, v) => res.setHeader(k, v);
            await handler(vercelReq, vres);
            return;
        } catch (e) {
            return json(res, { error: 'API hatası: ' + e.message }, 500);
        }
    }

    // ── AI (Groq — api/chat.js, cart-chat.js) ──────────────────────────────

    const aiRoutes = {
        '/api/chat': { path: './api/chat.js', query: {} },
        '/api/cart-chat': { path: './api/chat.js', query: { mode: 'cart' } },
        '/api/site-context': { path: './api/chat.js', query: {} },
        '/api/paytr-installments': { path: './api/paytr.js', query: { action: 'installments' } },
        '/api/paytr-token': { path: './api/paytr.js', query: { action: 'token' } },
        '/api/paytr-callback': { path: './api/paytr.js', query: { action: 'callback' } },
        '/api/payment-requests': { path: './api/paytr.js', query: { action: 'payment-requests' } },
    };

    if (aiRoutes[url]) {
        try {
            const route = aiRoutes[url];
            const mod = await import(route.path);
            const handler = mod.default;
            const body = await parseBody(req);
            const vercelReq = {
                method: req.method,
                headers: req.headers,
                body,
                query: {
                    ...Object.fromEntries(new URL(req.url, 'http://localhost').searchParams),
                    ...route.query,
                },
                socket: { remoteAddress: req.socket.remoteAddress },
            };
            const vercelRes = createVercelRes(res);
            await handler(vercelReq, vercelRes);
            return;
        } catch (e) {
            return json(res, { error: 'API hatası: ' + e.message }, 500);
        }
    }

    // ── Statik dosyalar ─────────────────────────────────────────────────────

    let filePath = url === '/' ? '/index.html' : url;
    const ext = path.extname(filePath);
    const contentTypes = {
        '.html': 'text/html',
        '.js':   'text/javascript',
        '.css':  'text/css',
        '.json': 'application/json',
        '.png':  'image/png',
        '.jpg':  'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.svg':  'image/svg+xml',
        '.ico':  'image/x-icon',
        '.webp': 'image/webp'
    };

    // Güvenlik: klasör dışına çıkmayı ve gizli/sunucu dosyalarını engelle
    const fullPath = path.resolve(__dirname, '.' + decodeURIComponent(filePath));
    if (!fullPath.startsWith(__dirname + path.sep) || /^\/(\.|node_modules|lib|api|scripts|tests|e2e|templates|partials|server\.js|package|SECURITY|\.env)/i.test('/' + path.relative(__dirname, fullPath).replace(/\\/g, '/'))) {
        res.writeHead(404); return res.end('Dosya bulunamadı');
    }
    fs.readFile(fullPath, (err, content) => {
        if (err) {
            res.writeHead(err.code === 'ENOENT' ? 404 : 500);
            res.end(err.code === 'ENOENT' ? 'Dosya bulunamadı' : 'Sunucu hatası');
        } else {
            res.writeHead(200, { 'Content-Type': contentTypes[ext] || 'text/plain' });
            res.end(content);
        }
    });
});

server.listen(PORT, () => {
    console.log(`\n Asmalı Ambalaj Sunucu Başlatıldı`);
    console.log(`---------------------------`);
    console.log(` http://localhost:${PORT}`);
    console.log(`---------------------------\n`);
});
