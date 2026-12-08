import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { zamanDamgasiUret } from './src/SunucuIsleri/ZamanDamgasiServisi';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const IZINLI_GORSEL_KLASORLERI = new Set([
  'yemekler',
  'afisler',
  'logolar',
  'mutfaklar',
  'belgeler',
  'coklu_menuler',
  'genel',
]);

const IZINLI_GORSEL_MIME_TURLERI = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/bmp',
  'image/avif',
]);

const MAKSIMUM_GORSEL_BOYUT_BYTE = 8 * 1024 * 1024;
const PENCERE_SURESI_MS = 60_000;
const apiIstekKayitlari = new Map<string, number[]>();

function istemciIpAl(req: Request): string {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || 'bilinmiyor';
}

function hizLimitiMiddleware(maksimumIstek: number, anahtarOneki: string) {
  return (req: Request, res: Response, next: () => void) => {
    const simdi = Date.now();
    const sinir = simdi - PENCERE_SURESI_MS;
    const ip = istemciIpAl(req);
    const anahtar = `${anahtarOneki}:${ip}`;

    const onceki = apiIstekKayitlari.get(anahtar) || [];
    const guncel = onceki.filter((zaman) => zaman > sinir);

    if (guncel.length >= maksimumIstek) {
      apiIstekKayitlari.set(anahtar, guncel);
      return res.status(429).json({
        basarili: false,
        hata: 'Çok fazla istek gönderildi. Lütfen kısa süre sonra tekrar deneyin.',
      });
    }

    guncel.push(simdi);
    apiIstekKayitlari.set(anahtar, guncel);

    if (apiIstekKayitlari.size > 1500) {
      for (const [k, zamanlar] of apiIstekKayitlari.entries()) {
        const aktif = zamanlar.filter((z) => z > sinir);
        if (aktif.length === 0) {
          apiIstekKayitlari.delete(k);
        } else {
          apiIstekKayitlari.set(k, aktif);
        }
      }
    }

    next();
  };
}

function metinSinirla(deger: unknown, maksUzunluk: number): string | undefined {
  if (typeof deger !== 'string') return undefined;
  const temiz = deger.trim();
  return temiz ? temiz.slice(0, maksUzunluk) : undefined;
}

function sunucuPortunuCoz(): number {
  const arglar = process.argv.slice(2);
  for (let i = 0; i < arglar.length; i++) {
    const arg = arglar[i];
    if (arg === '--port' && arglar[i + 1]) {
      const cliPort = parseInt(arglar[i + 1], 10);
      if (Number.isFinite(cliPort) && cliPort > 0) return cliPort;
    } else if (arg.startsWith('--port=')) {
      const cliPort = parseInt(arg.slice('--port='.length), 10);
      if (Number.isFinite(cliPort) && cliPort > 0) return cliPort;
    }
  }
  const envPort = process.env.PORT ? parseInt(process.env.PORT, 10) : NaN;
  return Number.isFinite(envPort) && envPort > 0 ? envPort : 3000;
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', true);
  const PORT = sunucuPortunuCoz();

  // Temel güvenlik başlıkları (iframe uyumluluğu korunur)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // JSON ve URL form gövdesi limitleri
  app.use(express.json({ limit: '12mb' }));
  app.use(express.urlencoded({ extended: true, limit: '12mb' }));

  const IZINLI_APK_KAYNAKLARI = new Set([
    'https://appassets.androidplatform.net',
    'http://localhost',
    'https://localhost',
  ]);
  app.use('/api', (req, res, next) => {
    const origin = req.headers.origin;
    if (origin && IZINLI_APK_KAYNAKLARI.has(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    }
    if (req.method === 'OPTIONS') {
      return res.sendStatus(204);
    }
    next();
  });

  app.use('/api', hizLimitiMiddleware(100, 'genel'));

  // 1. Görsel Yükleme Köprüsü (/api/gorsel-yukle)
  app.post('/api/gorsel-yukle', hizLimitiMiddleware(30, 'gorsel'), async (req: Request, res: Response) => {
    try {
      const { resimBase64, dosyaAdi, klasor = 'yemekler' } = req.body || {};

      if (typeof resimBase64 !== 'string' || !resimBase64.trim()) {
        return res.status(400).json({ basarili: false, hata: 'Resim verisi bulunamadı.' });
      }

      const hamVeri = resimBase64.trim();
      const dataUrlEslesme = hamVeri.match(/^data:([^;]+);base64,([A-Za-z0-9+/=\s]+)$/);

      let mimeType = 'image/webp';
      let temizBase64 = '';

      if (hamVeri.startsWith('data:')) {
        if (!dataUrlEslesme) {
          return res.status(400).json({ basarili: false, hata: 'Geçersiz görsel veri biçimi.' });
        }
        mimeType = dataUrlEslesme[1].trim().toLowerCase();
        if (!IZINLI_GORSEL_MIME_TURLERI.has(mimeType)) {
          return res.status(400).json({ basarili: false, hata: 'Desteklenmeyen görsel türü.' });
        }
        temizBase64 = dataUrlEslesme[2].replace(/\s+/g, '');
      } else {
        if (!/^[A-Za-z0-9+/=\s]+$/.test(hamVeri)) {
          return res.status(400).json({ basarili: false, hata: 'Geçersiz görsel verisi.' });
        }
        temizBase64 = hamVeri.replace(/\s+/g, '');
      }

      const buffer = Buffer.from(temizBase64, 'base64');
      if (buffer.length === 0 || buffer.length > MAKSIMUM_GORSEL_BOYUT_BYTE) {
        return res.status(400).json({
          basarili: false,
          hata: 'Görsel boyutu geçersiz veya 8 MB sınırını aşıyor.',
        });
      }

      const guvenliKlasor =
        typeof klasor === 'string' && IZINLI_GORSEL_KLASORLERI.has(klasor.trim())
          ? klasor.trim()
          : 'yemekler';
      const temizDosyaAdi =
        typeof dosyaAdi === 'string' && dosyaAdi.trim()
          ? path.basename(dosyaAdi.trim()).replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 120)
          : `resim_${Date.now()}.webp`;

      const guvenliDataUrl = `data:${mimeType};base64,${temizBase64}`;

      // cPanel sunucusuna iletmeyi dene (yedek.pazarafyon.com.tr)
      try {
        const formData = new FormData();
        const blob = new Blob([buffer], { type: mimeType });
        formData.append('dosya', blob, temizDosyaAdi);
        formData.append('klasor', guvenliKlasor);

        const disSunucuYaniti = await fetch('https://yedek.pazarafyon.com.tr/yukle.php', {
          method: 'POST',
          body: formData,
          signal: AbortSignal.timeout(10000),
        });

        if (disSunucuYaniti.ok) {
          const veri: any = await disSunucuYaniti.json();
          if (veri?.basarili && veri?.url) {
            return res.json({
              basarili: true,
              url: veri.url,
              klasor: guvenliKlasor,
              dosyaAdi: typeof veri.dosyaAdi === 'string' && veri.dosyaAdi ? veri.dosyaAdi : temizDosyaAdi,
            });
          }
        }
      } catch {
        // Doğrudan yükleme başarısızsa doğrulanmış veri URL fallback ile devam et
      }

      // Doğrulanmış yerel veri URL fallback
      return res.json({
        basarili: true,
        yerelUrl: guvenliDataUrl,
        url: guvenliDataUrl,
        klasor: guvenliKlasor,
        dosyaAdi: temizDosyaAdi,
      });
    } catch (hata) {
      console.error('Görsel yükleme hatası:', hata);
      return res.status(500).json({ basarili: false, hata: 'Görsel yüklenemedi.' });
    }
  });

  // 2. Hukuki Zaman Damgası Üretici (/api/zaman-damgasi/damgala)
  app.post('/api/zaman-damgasi/damgala', hizLimitiMiddleware(40, 'damga'), async (req: Request, res: Response) => {
    try {
      const {
        sozlesmeTuru,
        sozlesmeVersiyonu,
        islemTuru,
        ilgiliKayitId,
        kullaniciKimlik,
        kullaniciTelefon,
        kullaniciAdSoyad,
        sozlesmeIcerigi,
        sozlesmeMetinHash,
        ekDetay,
      } = req.body || {};

      const temizSozlesmeTuru = metinSinirla(sozlesmeTuru, 120);
      const temizIslemTuru = metinSinirla(islemTuru, 120);

      if (!temizSozlesmeTuru) {
        return res.status(400).json({ basarili: false, hata: 'sozlesmeTuru zorunludur.' });
      }
      if (!temizIslemTuru) {
        return res.status(400).json({ basarili: false, hata: 'islemTuru zorunludur.' });
      }

      const damga = await zamanDamgasiUret(req, {
        sozlesmeTuru: temizSozlesmeTuru,
        sozlesmeVersiyonu: metinSinirla(sozlesmeVersiyonu, 40) || '1.0.0',
        islemTuru: temizIslemTuru,
        ilgiliKayitId: metinSinirla(ilgiliKayitId, 160),
        kullaniciKimlik: metinSinirla(kullaniciKimlik, 160),
        kullaniciTelefon: metinSinirla(kullaniciTelefon, 40),
        kullaniciAdSoyad: metinSinirla(kullaniciAdSoyad, 160),
        sozlesmeIcerigi: metinSinirla(sozlesmeIcerigi, 120000),
        sozlesmeMetinHash: metinSinirla(sozlesmeMetinHash, 128),
        ekDetay: ekDetay && typeof ekDetay === 'object' && !Array.isArray(ekDetay) ? ekDetay : undefined,
      });

      return res.json({ basarili: true, damga });
    } catch (hata) {
      console.error('Zaman damgası üretme hatası:', hata);
      return res.status(500).json({ basarili: false, hata: 'Zaman damgası üretilemedi.' });
    }
  });

  // Vite entegrasyonu (Development) veya Statik Dosya Sunumu (Production)
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Afyon Ev Lezzetleri Mutfak sunucusu http://localhost:${PORT} portunda çalışıyor.`);
  });
}

startServer().catch((hata) => {
  console.error('Sunucu başlatılırken hata oluştu:', hata);
  process.exit(1);
});
