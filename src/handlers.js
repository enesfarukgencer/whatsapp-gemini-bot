import { askClaude, clearHistory, getHistoryLength } from './claude.js';

const PREFIX = process.env.BOT_PREFIX || '!';

// Komutlar: !yardim, !sifirla, !durum
async function handleCommand(msg, command, args) {
  switch (command) {
    case 'yardim':
    case 'help':
      return [
        `*WhatsApp Claude Bot — Komutlar*`,
        `${PREFIX}yardim — Bu menüyü gösterir`,
        `${PREFIX}sifirla — Konuşma geçmişini siler`,
        `${PREFIX}durum — Bot durumunu gösterir`,
        ``,
        `Komut olmadan yazılan her mesaj Claude AI'ya iletilir.`,
      ].join('\n');

    case 'sifirla':
    case 'reset':
      clearHistory(msg.from);
      return 'Konuşma geçmişi silindi.';

    case 'durum':
    case 'status': {
      const histLen = getHistoryLength(msg.from);
      return `Bot çalışıyor. Geçmişteki mesaj sayısı: ${histLen}`;
    }

    default:
      return `Bilinmeyen komut: *${command}*\n${PREFIX}yardim yazarak komutları görebilirsin.`;
  }
}

export async function handleMessage(msg) {
  const body = msg.body?.trim();
  if (!body) return;

  // Sadece kendi mesajlarımızı, durum güncellemelerini atla
  if (msg.fromMe) return;
  if (msg.isStatus) return;

  // Komut mu?
  if (body.startsWith(PREFIX)) {
    const [command, ...args] = body.slice(PREFIX.length).trim().toLowerCase().split(/\s+/);
    const reply = await handleCommand(msg, command, args);
    await msg.reply(reply);
    return;
  }

  // Claude'a ilet
  try {
    const reply = await askClaude(msg.from, body);
    await msg.reply(reply);
  } catch (err) {
    const isRateLimit =
      err?.status === 429 ||
      err?.message?.includes('429') ||
      err?.message?.toLowerCase().includes('too many requests') ||
      err?.message?.toLowerCase().includes('resource_exhausted');

    console.error('Gemini hatası:', err.message);

    if (isRateLimit) {
      await msg.reply('API kotası doldu, lütfen birkaç dakika bekleyip tekrar dene.');
    } else {
      await msg.reply('Bir hata oluştu, lütfen tekrar dene.');
    }
  }
}
