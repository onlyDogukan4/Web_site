import { MongoClient } from 'mongodb';
import dotenv from 'dotenv';
import { withExtraConcepts } from './default-concepts.js';
import { FALLBACK as NEW_PRODUCTS, isOldSeed } from './default-products.js';
dotenv.config();
const fresh = (key, d) => (key === 'products' && isOldSeed(d) ? NEW_PRODUCTS : key === 'concepts' ? withExtraConcepts(d) : d);

/** Test/E2E sunucusu için bellek içi depolama (USE_MEMORY_DB=true) */
const memoryStore = new Map();

export function resetMemoryDb() {
    memoryStore.clear();
}

const uri = process.env.MONGODB_URI;
let client;
let clientPromise;

// Depolama: Upstash Redis (REST) varsa o kullanılır; yoksa MongoDB. DB_BACKEND=mongo ile MongoDB zorlanabilir.
const UP_URL = process.env.KV_REST_API_URL;
const UP_TOKEN = process.env.KV_REST_API_TOKEN;
const useUpstash = !!(UP_URL && UP_TOKEN) && process.env.DB_BACKEND !== 'mongo' && process.env.USE_MEMORY_DB !== 'true';

async function upGet(key) {
    const r = await fetch(`${UP_URL}/get/${encodeURIComponent(key)}`, { headers: { Authorization: `Bearer ${UP_TOKEN}` } });
    if (!r.ok) throw new Error('Upstash ' + r.status);
    const d = await r.json();
    if (d.error) throw new Error(d.error);
    return d.result == null ? null : (typeof d.result === 'string' ? JSON.parse(d.result) : d.result);
}
async function upSet(key, value) {
    const r = await fetch(`${UP_URL}/pipeline`, {
        method: 'POST', headers: { Authorization: `Bearer ${UP_TOKEN}`, 'Content-Type': 'application/json' },
        body: JSON.stringify([['SET', key, JSON.stringify(value)]]),
    });
    if (!r.ok) throw new Error('Upstash ' + r.status);
    const d = await r.json();
    if (d[0]?.error) throw new Error(d[0].error);
    return true;
}

if (!useUpstash && uri && process.env.USE_MEMORY_DB !== 'true') {
    client = new MongoClient(uri);
    clientPromise = client.connect();
    clientPromise.catch((e) => console.error('MongoDB bağlantı hatası:', e.message)); // işlenmemiş hata fonksiyonu çökertmesin
} else if (!uri && !useUpstash) {
    console.warn('⚠️ MONGODB_URI tanımlanmamış. Yerel JSON moduna geçiliyor (Vercel\'de çalışmaz).');
}

export async function getCollection(name) {
    if (!clientPromise) return null;
    const conn = await clientPromise;
    return conn.db('moderra_db').collection(name);
}

export const readData = async (filename, fallback = []) => fresh(filename, await readRaw(filename, fallback));
async function readRaw(filename, fallback) {
    if (process.env.USE_MEMORY_DB === 'true') {
        return memoryStore.has(filename) ? memoryStore.get(filename) : fallback;
    }
    if (useUpstash) {
        try {
            const d = await upGet('col:' + filename);
            if (d === null || d === undefined) return fallback;
            if (Array.isArray(d) ? d.length === 0 : false) return fallback;
            return d;
        } catch (e) { console.error(`readData(${filename}) hata:`, e.message); return fallback; }
    }
    try {
        const col = await getCollection(filename);
        if (!col) return fallback;
        const data = await col.find({}, { projection: { _id: 0 } }).toArray();
        return data.length ? data : fallback;
    } catch (e) {
        console.error(`readData(${filename}) hata:`, e);
        return fallback;
    }
}

/** Üzerine yazılacak listeler için: okuma hatasında boş liste DÖNMEZ, hata fırlatır (kayıtlar silinmesin). */
export async function readDataStrict(filename, fallback = []) {
    if (process.env.USE_MEMORY_DB === 'true') return memoryStore.has(filename) ? memoryStore.get(filename) : fallback;
    if (useUpstash) return (await upGet('col:' + filename)) ?? fallback;
    const col = await getCollection(filename);
    if (!col) throw new Error('Veritabanı bağlı değil');
    const data = await col.find({}, { projection: { _id: 0 } }).toArray();
    return data.length ? data : fallback;
}

/** Aynı anda gelen iki sipariş birbirini ezmesin diye oku-değiştir-yaz bloklarını sıraya koyar. */
export async function withLock(name, fn) {
    if (!useUpstash) return fn();
    const key = 'lock:' + name, me = Math.random().toString(36).slice(2);
    const cmd = async (c) => {
        const r = await fetch(UP_URL, { method: 'POST', headers: { Authorization: `Bearer ${UP_TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify(c) });
        if (!r.ok) throw new Error('Upstash ' + r.status);
        return (await r.json()).result;
    };
    let got = false;
    for (let i = 0; i < 40 && !got; i++) {
        got = (await cmd(['SET', key, me, 'NX', 'PX', '10000'])) === 'OK';
        if (!got) await new Promise((r) => setTimeout(r, 150));
    }
    if (!got) throw new Error('Sistem yoğun, lütfen tekrar deneyin');
    try { return await fn(); }
    finally { try { await cmd(['EVAL', "if redis.call('get',KEYS[1])==ARGV[1] then return redis.call('del',KEYS[1]) end return 0", '1', key, me]); } catch { /* süre dolunca düşer */ } }
}

export async function writeData(filename, data) {
    if (process.env.USE_MEMORY_DB === 'true') {
        memoryStore.set(filename, JSON.parse(JSON.stringify(data)));
        return true;
    }
    if (useUpstash) {
        try { return await upSet('col:' + filename, data); } catch (e) { console.error(`writeData(${filename}) hata:`, e.message); return false; }
    }
    try {
        const col = await getCollection(filename);
        if (!col) return false;

        await col.deleteMany({});
        if (Array.isArray(data) && data.length > 0) {
            await col.insertMany(data);
        } else if (!Array.isArray(data) && data) {
            await col.insertOne(data);
        }
        return true;
    } catch (e) {
        console.error(`writeData(${filename}) hata:`, e);
        return false;
    }
}

export function corsHeaders(res) {
    res.setHeader('Access-Control-Allow-Credentials', true);
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST,PUT,DELETE');
    res.setHeader(
        'Access-Control-Allow-Headers',
        'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
    );
}

// ---- Taslak (draft) ve görsel depolama ----
const DRAFT_COL = 'drafts', IMG_COL = 'images';
export const DRAFT_KEYS = ['products', 'campaigns', 'packages', 'concepts', 'settings', 'slides', 'references', 'stories'];

export const readDraft = async (key) => fresh(key, await readDraftRaw(key));
async function readDraftRaw(key) {
    if (process.env.USE_MEMORY_DB === 'true') return memoryStore.has('draft:' + key) ? memoryStore.get('draft:' + key) : null;
    if (useUpstash) { try { return await upGet('draft:' + key); } catch (e) { console.error('readDraft', e.message); return null; } }
    try {
        const col = await getCollection(DRAFT_COL);
        const doc = col && (await col.findOne({ _id: key }));
        return doc ? doc.data : null;
    } catch (e) { console.error('readDraft', e); return null; }
}
export async function writeDraft(key, data) {
    if (process.env.USE_MEMORY_DB === 'true') { memoryStore.set('draft:' + key, JSON.parse(JSON.stringify(data))); return true; }
    if (useUpstash) { try { return await upSet('draft:' + key, data); } catch (e) { console.error('writeDraft', e.message); return false; } }
    try {
        const col = await getCollection(DRAFT_COL);
        if (!col) return false;
        await col.replaceOne({ _id: key }, { _id: key, data }, { upsert: true });
        return true;
    } catch (e) { console.error('writeDraft', e); return false; }
}
export async function saveImage(hash, data) {
    if (process.env.USE_MEMORY_DB === 'true') { memoryStore.set('img:' + hash, data); return true; }
    if (useUpstash) { try { return await upSet('img:' + hash, data); } catch (e) { console.error('saveImage', e.message); return false; } }
    try {
        const col = await getCollection(IMG_COL);
        if (!col) return false;
        await col.replaceOne({ _id: hash }, { _id: hash, data }, { upsert: true });
        return true;
    } catch (e) { console.error('saveImage', e); return false; }
}
export async function loadImage(hash) {
    if (process.env.USE_MEMORY_DB === 'true') return memoryStore.get('img:' + hash) || null;
    if (useUpstash) { try { return await upGet('img:' + hash); } catch { return null; } }
    try {
        const col = await getCollection(IMG_COL);
        const doc = col && (await col.findOne({ _id: hash }));
        return doc ? doc.data : null;
    } catch { return null; }
}

// ---- Müşteri dosyaları: parçalı saklanır (tek kayıt sınırına takılmasın) ----
const PART = 700000, FILE_TTL = 45 * 86400;
async function upCmds(cmds) {
    const r = await fetch(`${UP_URL}/pipeline`, { method: 'POST', headers: { Authorization: `Bearer ${UP_TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify(cmds) });
    if (!r.ok) throw new Error('Upstash ' + r.status);
    const d = await r.json(); const bad = d.find((x) => x.error); if (bad) throw new Error(bad.error);
    return d.map((x) => x.result);
}
export async function putFile(id, type, b64) {
    try {
        if (!useUpstash) { if (process.env.USE_MEMORY_DB !== 'true') return saveImage('f' + id, `data:${type};base64,${b64}`); memoryStore.set('file:' + id, { type, b64 }); return true; }
        const n = Math.ceil(b64.length / PART);
        for (let i = 0; i < n; i++) await upCmds([['SET', `file:${id}:${i}`, b64.slice(i * PART, (i + 1) * PART), 'EX', FILE_TTL]]);
        await upCmds([['SET', `file:${id}`, JSON.stringify({ type, n }), 'EX', FILE_TTL]]);
        return true;
    } catch (e) { console.error('putFile', e.message); return false; }
}
export async function getFile(id) {
    try {
        if (!useUpstash) { if (process.env.USE_MEMORY_DB === 'true') return memoryStore.get('file:' + id) || null; const m = String(await loadImage('f' + id)).match(/^data:([^;]+);base64,(.+)$/); return m ? { type: m[1], b64: m[2] } : null; }
        const [raw] = await upCmds([['GET', `file:${id}`]]); if (!raw) return null;
        const { type, n } = typeof raw === 'string' ? JSON.parse(raw) : raw, parts = [];
        for (let i = 0; i < n; i++) parts.push((await upCmds([['GET', `file:${id}:${i}`]]))[0]);
        return parts.every(Boolean) ? { type, b64: parts.join('') } : null;
    } catch (e) { console.error('getFile', e.message); return null; }
}
/** Siparişe bağlanan dosyanın süresini kaldırır. */
export async function keepFile(id) {
    if (!useUpstash) return !!(await getFile(id));
    try { const [raw] = await upCmds([['GET', `file:${id}`]]); if (!raw) return false; const { n } = typeof raw === 'string' ? JSON.parse(raw) : raw; await upCmds([['PERSIST', `file:${id}`], ...Array.from({ length: n }, (_, i) => ['PERSIST', `file:${id}:${i}`])]); return true; } catch (e) { console.error('keepFile', e.message); return true; }
}
