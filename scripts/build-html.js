/**
 * templates + partials + site.config.json ile kök dizindeki HTML sayfalarını üretir.
 * Kullanım: npm run build:html
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const INCLUDE_RE = /<!--\s*@include\s+([^\s]+)\s*-->/g;
const GENERATED_BANNER =
    '<!-- Otomatik üretilir — düzenlemek için templates/ ve partials/ kullanın; npm run build:html -->\n';

function assemble(html, stack = []) {
    return html.replace(INCLUDE_RE, (_, rel) => {
        const normalized = rel.trim().replace(/\\/g, '/');
        if (stack.includes(normalized)) {
            throw new Error(`Döngüsel include: ${stack.join(' → ')} → ${normalized}`);
        }
        const full = path.join(root, normalized);
        if (!fs.existsSync(full)) {
            throw new Error(`Partial bulunamadı: ${normalized}`);
        }
        const content = fs.readFileSync(full, 'utf8');
        return assemble(content, [...stack, normalized]);
    });
}

const config = JSON.parse(fs.readFileSync(path.join(root, 'site.config.json'), 'utf8'));
config.yil = String(new Date().getFullYear());

/** {{alan}} değişkenleri ve {{#alan}}...{{/alan}} (alan doluysa göster) blokları */
function fill(html) {
    const vars = { ...config };
    html = html.replace(/[ \t]*<!--\s*@set\s+(\w+)\s+(.*?)\s*-->\n?/g, (_, k, v) => { vars[k] = v; return ''; });
    const safe = (v) => String(v ?? '').replace(/&(?!\w+;)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    html = html.replace(/{{#(\w+)}}([\s\S]*?){{\/\1}}/g, (_, k, inner) => (vars[k] ? inner : ''));
    html = html.replace(/{{\^(\w+)}}([\s\S]*?){{\/\1}}/g, (_, k, inner) => (vars[k] ? '' : inner));   // alan boşsa göster
    return html.replace(/{{(\w+)}}/g, (_, k) => {
        if (!(k in vars)) throw new Error(`Bilinmeyen değişken: ${k}`);
        return safe(vars[k]);
    });
}

function build(templateFile, outputFile) {
    const tplPath = path.join(root, 'templates', templateFile);
    const outPath = path.join(root, outputFile);
    if (!fs.existsSync(tplPath)) {
        throw new Error(`Şablon yok: templates/${templateFile}`);
    }
    const html = GENERATED_BANNER + fill(assemble(fs.readFileSync(tplPath, 'utf8')));
    fs.writeFileSync(outPath, html);
    const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
    console.log(`✓ ${outputFile} (${kb} KB)`);
}

for (const file of fs.readdirSync(path.join(root, 'templates')).filter((f) => f.endsWith('.html')).sort()) {
    build(file, file);
}
