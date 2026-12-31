import { corsHeaders } from '../lib/db.js';
import { groqChat, getGroqApiKey, GROQ_MODELS } from '../lib/groq.js';
import { buildSiteKnowledge } from '../lib/site-knowledge.js';
import { parseAgentCommands } from '../lib/agent-commands.js';
import { rateLimit } from '../lib/auth.js';
import { offlineAnswer } from '../lib/offline-answers.js';
import { loadPricingData } from '../lib/routes/orders.js';
import { isCardPaymentReady } from '../lib/paytr.js';
import { buildMrKartonSystemPrompt } from '../lib/mr-karton-prompt.js';

const reply = (res, content, actions = [], extra = {}) => res.status(200).json({ choices: [{ message: { content } }], actions, ...extra });
const OFFLINE = 'Bunu tam anlayamadım. Fiyat, boy, kargo, ödeme ve iade sorularını yanıtlayabilir, bardağınızı hazırlayabilir, siparişinizi bulabilirim. Dilerseniz WhatsApp hattımıza da yazabilirsiniz: 0530 464 01 20.';
/** Yapay zekâ kapalıysa ya da yanıt vermezse mağaza verisiyle yanıtla. */
async function fallback(res, text) {
    const a = await loadPricingData().then((d) => offlineAnswer(text, { ...d, card: isCardPaymentReady() })).catch((e) => { console.error('offline', e.message); return null; });
    return a ? reply(res, a.content, a.actions) : reply(res, OFFLINE, [], { offline: true });
}

export default async function handler(req, res) {
    corsHeaders(res);
    if (req.method === 'OPTIONS') { res.status(200).end(); return; }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    if (!rateLimit(req, 'ai', 20, 60000)) return res.status(429).json({ error: 'Çok hızlı yazdınız, bir dakika sonra tekrar deneyin.' });

    const { prompt, chatHistory = [], cart = '', page = '' } = req.body || {};
    const text = String(prompt || '').trim().slice(0, 1000);
    if (!text) return res.status(400).json({ error: 'Mesaj boş' });
    if (!getGroqApiKey()) return fallback(res, text);

    const system = buildMrKartonSystemPrompt({ siteKnowledgeText: (await buildSiteKnowledge()).text, cart: String(cart).slice(0, 600), page: String(page).slice(0, 60) });
    const messages = [
        ...(Array.isArray(chatHistory) ? chatHistory : []).slice(-12).map((h) => ({ role: h?.role === 'assistant' ? 'assistant' : 'user', content: String(h?.content || '').slice(0, 1200) })).filter((m) => m.content),
        { role: 'user', content: text },
    ];
    for (const model of [GROQ_MODELS.primary, GROQ_MODELS.fast]) {   // ana model yanıt vermezse yedek model
        try {
            const { content } = await groqChat({ system, messages, maxTokens: 700, temperature: 0.3, model });
            const { actions, cleanText } = parseAgentCommands(content);
            return reply(res, cleanText || (actions.some((a) => a.type === 'start_cup') ? 'Hemen birlikte hazırlayalım.' : 'Size nasıl yardımcı olabilirim?'), actions);
        } catch (e) { console.error('Groq chat', model, e.message); }
    }
    return fallback(res, text);
}
