import pkg from 'whatsapp-web.js';
import qrcode from 'qrcode-terminal';
import { handleMessage } from './handlers.js';

const { Client, LocalAuth } = pkg;

export function createBot() {
  const client = new Client({
    authStrategy: new LocalAuth(),
    webVersionCache: {
      type: 'local',
    },
    puppeteer: {
      headless: true,
      executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--disable-gpu',
        '--disable-features=IsolateOrigins,site-per-process',
      ],
    },
  });

  client.on('qr', (qr) => {
    console.log('\nWhatsApp\'a bağlanmak için QR kodu telefonunuzla okutun:\n');
    qrcode.generate(qr, { small: true });
  });

  client.on('authenticated', () => {
    console.log('Kimlik doğrulandı. Oturum kaydedildi.');
  });

  client.on('ready', () => {
    console.log(`\nBot hazır! Kullanıcı: ${client.info.pushname}`);
    console.log('Mesaj bekleniyor...\n');
  });

  client.on('auth_failure', (msg) => {
    console.error('Kimlik doğrulama başarısız:', msg);
  });

  client.on('disconnected', (reason) => {
    console.warn('Bağlantı kesildi:', reason);
    console.log('10 saniye sonra yeniden bağlanılıyor...');
    setTimeout(() => {
      client.initialize().catch((err) => {
        console.error('Yeniden bağlanma başarısız:', err.message);
        process.exit(1);
      });
    }, 10_000);
  });

  client.on('message', handleMessage);

  return client;
}
