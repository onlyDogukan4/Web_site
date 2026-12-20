import { corsHeaders } from '../db.js';
import { rateLimit } from '../auth.js';
import { groqChat, getGroqApiKey } from '../groq.js';
import { buildSiteKnowledge } from '../site-knowledge.js';

export default async function handler(req, res) {
    corsHeaders(res);
    if (req.method === 'OPTIONS') {
        res.status(200).end();
        return;
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

    if (!rateLimit(req, 'ai', 20, 60000)) return res.status(429).json({ error: 'Çok fazla istek' });
    const { prompt: rawPrompt } = req.body || {};
    const prompt = String(rawPrompt || '').slice(0, 1000);

    const knowledge = await buildSiteKnowledge().catch(() => ({
        text: '',
        settings: { freeShipping: 1000 },
    }));

    const system = `Sen Asmalı Ambalaj'ın VIP sepet asistanısın (Mr. Karton ekibi üslubu).
- Her zaman "siz" hitabı kullan. Son derece nazik, profesyonel, akıcı ve kurallı Türkçe konuş.
- Asla İngilizce kelimeler sızdırma, bozuk cümle yapıları kullanma.
- Kısa ve net ol (1-2 cümle).
- Sepete uygun TEK bir tamamlayıcı ürün öner (bardağa karıştırıcı/kapak gibi; katalogda olanı adıyla an). Konsept (özel logolu) ürün varsa onun özel üretim değerini ve prestijini vurgula.
- Sepeti tamamlamaya teşvik et; ücretsiz kargo limitini (₺1000) hatırlat.
Mağaza: ${knowledge.text}`;

    if (!getGroqApiKey()) {
        return res.status(200).json({
            choices: [{ message: { content: 'Harika seçimler! Sepetiniz neredeyse hazır. ✨' } }],
        });
    }

    try {
        const { content } = await groqChat({
            system,
            messages: [{ role: 'user', content: prompt || 'Sepet önerisi' }],
            maxTokens: 400,
            temperature: 0.3,
        });
        return res.status(200).json({ choices: [{ message: { content } }] });
    } catch (e) {
        console.warn('cart-chat groq:', e.message);
        const fallbacks = [
            'Mükemmel bir seçim. Ücretsiz kargoya çok az kaldı.',
            'Sepetiniz harika görünüyor; onaylamaya hazırsınız.',
        ];
        return res.status(200).json({
            choices: [{ message: { content: fallbacks[Math.floor(Math.random() * fallbacks.length)] } }],
        });
    }
}
