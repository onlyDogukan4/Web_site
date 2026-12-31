/**
 * E2E testleri için yerel sunucu.
 * Statik dosyalar + birleşik API route'ları (mock modda).
 */
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { resetMemoryDb } from '../lib/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const PORT = process.env.TEST_PORT || 3099;

process.env.USE_MEMORY_DB = 'true';
process.env.PAYTR_MOCK = 'true';
process.env.SITE_URL = `http://localhost:${PORT}`;

resetMemoryDb();

/** Eski URL'ler → birleşik handler + query */
const routes = {
    '/api/products': { mod: () => import('../api/data.js'), query: { resource: 'products' } },
    '/api/packages': { mod: () => import('../api/data.js'), query: { resource: 'packages' } },
    '/api/concepts': { mod: () => import('../api/data.js'), query: { resource: 'concepts' } },
    '/api/campaigns': { mod: () => import('../api/data.js'), query: { resource: 'campaigns' } },
    '/api/slides': { mod: () => import('../api/data.js'), query: { resource: 'slides' } },
    '/api/references': { mod: () => import('../api/data.js'), query: { resource: 'references' } },
    '/api/stories': { mod: () => import('../api/data.js'), query: { resource: 'stories' } },
    '/api/push': { mod: () => import('../api/data.js'), query: { resource: 'push' } },
    '/api/upload': { mod: () => import('../api/data.js'), query: { resource: 'upload' } },
    '/api/publish': { mod: () => import('../api/data.js'), query: { resource: 'publish' } },
    '/api/img': { mod: () => import('../api/data.js'), query: { resource: 'img' } },
    '/api/login': { mod: () => import('../api/data.js'), query: { resource: 'login' } },
    '/api/settings': { mod: () => import('../api/data.js'), query: { resource: 'settings' } },
    '/api/orders': { mod: () => import('../api/data.js'), query: { resource: 'orders' } },
    '/api/paytr-token': { mod: () => import('../api/paytr.js'), query: { action: 'token' } },
    '/api/paytr-callback': { mod: () => import('../api/paytr.js'), query: { action: 'callback' } },
    '/api/paytr-installments': { mod: () => import('../api/paytr.js'), query: { action: 'installments' } },
    '/api/payment-requests': { mod: () => import('../api/paytr.js'), query: { action: 'payment-requests' } },
    '/api/chat': { mod: () => import('../api/chat.js'), query: {} },
};

const MIME = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.woff2': 'font/woff2',
    '.jpeg': 'image/jpeg',
};

function parseBody(req) {
    return new Promise((resolve) => {
        let data = '';
        req.on('data', (chunk) => (data += chunk));
        req.on('end', () => {
            if (!data) return resolve({});
            const ct = req.headers['content-type'] || '';
            if (ct.includes('application/json')) {
                try {
                    resolve(JSON.parse(data));
                } catch {
                    resolve({});
                }
            } else if (ct.includes('application/x-www-form-urlencoded')) {
                resolve(Object.fromEntries(new URLSearchParams(data)));
            } else {
                try {
                    resolve(JSON.parse(data));
                } catch {
                    resolve({});
                }
            }
        });
    });
}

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
        end(d) {
            nodeRes.statusCode = res.statusCode;
            nodeRes.end(d);
        },
    };
    return res;
}

function serveStatic(urlPath, nodeRes) {
    let filePath = path.join(ROOT, urlPath === '/' ? 'index.html' : decodeURIComponent(urlPath));
    if (!filePath.startsWith(ROOT)) {
        nodeRes.statusCode = 403;
        nodeRes.end('Forbidden');
        return;
    }
    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
        filePath = path.join(filePath, 'index.html');
    }
    if (!fs.existsSync(filePath)) {
        nodeRes.statusCode = 404;
        nodeRes.end('Not Found');
        return;
    }
    const ext = path.extname(filePath);
    nodeRes.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
    nodeRes.end(fs.readFileSync(filePath));
}

const server = http.createServer(async (nodeReq, nodeRes) => {
    const url = new URL(nodeReq.url, `http://localhost:${PORT}`);
    const pathname = url.pathname;

    const route = routes[pathname];
    if (route) {
        try {
            const mod = await route.mod();
            const handler = mod.default;
            const body = await parseBody(nodeReq);
            const req = {
                method: nodeReq.method,
                headers: nodeReq.headers,
                body,
                query: { ...Object.fromEntries(url.searchParams), ...route.query },
                socket: { remoteAddress: nodeReq.socket.remoteAddress },
            };
            const res = createVercelRes(nodeRes);
            await handler(req, res);
        } catch (e) {
            console.error('API hata:', pathname, e);
            nodeRes.statusCode = 500;
            nodeRes.end(JSON.stringify({ error: e.message }));
        }
        return;
    }

    serveStatic(pathname, nodeRes);
});

server.listen(PORT, () => {
    console.log(`Test sunucusu: http://localhost:${PORT} (3 API fn + bellek DB)`);
});
