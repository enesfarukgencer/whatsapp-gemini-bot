import 'dotenv/config';
import { createBot } from './bot.js';

if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
  console.error('HATA: .env dosyasına geçerli bir GEMINI_API_KEY ekleyin.');
  process.exit(1);
}

const bot = createBot();
bot.initialize();
