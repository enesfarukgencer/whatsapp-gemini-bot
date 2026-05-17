import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const MAX_HISTORY = parseInt(process.env.MAX_HISTORY || '10');

const SYSTEM_PROMPT = `Sen yardımcı bir WhatsApp asistanısın. Türkçe konuşanlarla Türkçe, İngilizce konuşanlarla İngilizce yanıt ver. Kısa, net ve samimi ol. WhatsApp mesajlaşma ortamına uygun yaz — uzun paragraflardan kaçın.`;

const sessions = new Map();

// Ücretsiz kota: Gemini 2.0 Flash dakikada max 15 istek → her istek arası en az 4 sn
let lastRequestTime = 0;
const MIN_INTERVAL_MS = 4000;

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function throttle() {
  const wait = MIN_INTERVAL_MS - (Date.now() - lastRequestTime);
  if (wait > 0) await sleep(wait);
  lastRequestTime = Date.now();
}

function isRateLimit(err) {
  return (
    err?.status === 429 ||
    err?.message?.includes('429') ||
    err?.message?.toLowerCase().includes('too many requests') ||
    err?.message?.toLowerCase().includes('resource_exhausted')
  );
}

async function sendWithRetry(chat, message, retries = 3) {
  let delay = 10_000;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      await throttle();
      return await chat.sendMessage(message);
    } catch (err) {
      if (!isRateLimit(err) || attempt === retries) throw err;
      console.warn(`[Gemini] Rate limit. ${delay / 1000}s bekleniyor... (${attempt + 1}/${retries})`);
      await sleep(delay);
      delay *= 2;
    }
  }
}

export async function askClaude(chatId, userMessage) {
  if (!sessions.has(chatId)) {
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.0-flash',
      systemInstruction: SYSTEM_PROMPT,
    });
    sessions.set(chatId, { chat: model.startChat({ history: [] }), count: 0 });
  }

  const session = sessions.get(chatId);
  const result = await sendWithRetry(session.chat, userMessage);
  session.count++;

  if (session.count >= MAX_HISTORY) {
    sessions.delete(chatId);
  }

  return result.response.text();
}

export function clearHistory(chatId) {
  sessions.delete(chatId);
}

export function getHistoryLength(chatId) {
  return sessions.get(chatId)?.count ?? 0;
}
