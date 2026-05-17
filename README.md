# WhatsApp Gemini Bot

WhatsApp üzerinden Google Gemini 2.0 Flash ile konuşmanı sağlayan bir bot. `whatsapp-web.js` ile WhatsApp Web'e bağlanır, gelen mesajları Gemini AI'ya iletir ve yanıtı otomatik olarak geri gönderir.

## Özellikler

- Gemini 2.0 Flash modeli ile AI destekli sohbet
- Her sohbet için ayrı oturum ve konuşma geçmişi
- Rate limit koruma: otomatik throttle ve exponential backoff retry
- QR kod ile kolay giriş, oturum yerel olarak kaydedilir (tekrar QR gerekmez)
- Bağlantı kesilirse otomatik yeniden bağlanma
- Prefix tabanlı komut sistemi

## Kurulum

### Gereksinimler

- Node.js 18+
- Google Chrome (yüklü olması gerekiyor)
- Gemini API anahtarı — [Google AI Studio](https://aistudio.google.com/app/apikey)

### Adımlar

```bash
git clone https://github.com/enesfarukgencer/whatsapp-gemini-bot.git
cd whatsapp-gemini-bot
npm install
```

`.env.example` dosyasını kopyalayıp düzenle:

```bash
cp .env.example .env
```

`.env` içine Gemini API anahtarını ekle:

```env
GEMINI_API_KEY=your_gemini_api_key_here
BOT_PREFIX=!
MAX_HISTORY=10
```

## Kullanım

```bash
npm start
```

İlk çalıştırmada terminalde bir QR kodu görünür. WhatsApp'ı aç → Bağlı cihazlar → QR kodu okut. Bağlantı kurulduktan sonra bot mesaj almaya başlar.

### Komutlar

| Komut | Açıklama |
|-------|----------|
| `!yardim` | Komut listesini gösterir |
| `!sifirla` | O sohbete ait konuşma geçmişini temizler |
| `!durum` | Botun çalışıp çalışmadığını ve geçmiş uzunluğunu gösterir |

Komut olmayan her mesaj doğrudan Gemini AI'ya iletilir.

## Yapılandırma

| Değişken | Varsayılan | Açıklama |
|----------|-----------|----------|
| `GEMINI_API_KEY` | — | Zorunlu. Google AI Studio'dan alınır |
| `BOT_PREFIX` | `!` | Komutları tetikleyen önek karakter |
| `MAX_HISTORY` | `10` | Kaç mesaj sonra oturumun sıfırlanacağı |

## Proje Yapısı

```
src/
├── index.js      # Giriş noktası, env doğrulama
├── bot.js        # WhatsApp client kurulumu ve olaylar
├── claude.js     # Gemini API entegrasyonu, oturum yönetimi
└── handlers.js   # Mesaj ve komut işleyicisi
```

## Notlar

- Gemini 2.0 Flash ücretsiz kotası dakikada 15 istek ile sınırlıdır. Bot bunu aşmamak için istekler arasına otomatik bekleme ekler.
- Chrome'un kurulu olduğu yol `src/bot.js` içinde `executablePath` ile belirtilmiştir. Farklı bir konumda kuruluysa güncelle.
- `.wwebjs_auth/` klasörü oturum bilgisini saklar, paylaşma.
