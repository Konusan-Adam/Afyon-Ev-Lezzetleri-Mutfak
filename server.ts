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

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

  // JSON ve URL form gövdesi limitleri
  app.use(express.json({ limit: '30mb' }));
  app.use(express.urlencoded({ extended: true, limit: '30mb' }));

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

  // 1. Görsel Yükleme Köprüsü (/api/gorsel-yukle)
  app.post('/api/gorsel-yukle', async (req: Request, res: Response) => {
    try {
      const { resimBase64, dosyaAdi, klasor = 'yemekler' } = req.body;

      if (typeof resimBase64 !== 'string' || !resimBase64) {
        return res.status(400).json({ basarili: false, hata: 'Resim verisi bulunamadı.' });
      }

      const guvenliKlasor =
        typeof klasor === 'string' && IZINLI_GORSEL_KLASORLERI.has(klasor.trim())
          ? klasor.trim()
          : 'yemekler';
      const temizDosyaAdi =
        typeof dosyaAdi === 'string' && dosyaAdi.trim()
          ? path.basename(dosyaAdi.trim()).replace(/[^a-zA-Z0-9._-]/g, '_')
          : `resim_${Date.now()}.webp`;

      // cPanel sunucusuna iletmeyi dene (yedek.pazarafyon.com.tr)
      try {
        const matches = resimBase64.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
        const buffer = matches ? Buffer.from(matches[2], 'base64') : Buffer.from(resimBase64, 'base64');
        const mimeType = matches ? matches[1] : 'image/webp';

        const formData = new FormData();
        const blob = new Blob([buffer], { type: mimeType });
        formData.append('dosya', blob, temizDosyaAdi);
        formData.append('klasor', guvenliKlasor);

        const disSunucuYaniti = await fetch('https://yedek.pazarafyon.com.tr/yukle.php', {
          method: 'POST',
          body: formData,
        });

        if (disSunucuYaniti.ok) {
          const veri: any = await disSunucuYaniti.json();
          if (veri?.basarili && veri?.url) {
            return res.json({
              basarili: true,
              url: veri.url,
              klasor,
              dosyaAdi: veri.dosyaAdi || dosyaAdi,
            });
          }
        }
      } catch (disHata) {
        // Doğrudan yükleme başarısızsa base64 fallback ile devam et
      }

      // Güvenli yerel veri URL fallback
      return res.json({
        basarili: true,
        yerelUrl: resimBase64,
        url: resimBase64,
        klasor,
        dosyaAdi: dosyaAdi || `afyon_${klasor}_${Date.now()}.webp`,
      });
    } catch (hata: any) {
      console.error('Görsel yükleme hatası:', hata);
      return res.status(500).json({ basarili: false, hata: hata?.message || 'Görsel yüklenemedi' });
    }
  });

  // 2. Hukuki Zaman Damgası Üretici (/api/zaman-damgasi/damgala)
  app.post('/api/zaman-damgasi/damgala', async (req: Request, res: Response) => {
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

      if (typeof sozlesmeTuru !== 'string' || !sozlesmeTuru.trim()) {
        return res.status(400).json({ basarili: false, hata: 'sozlesmeTuru zorunludur.' });
      }
      if (typeof islemTuru !== 'string' || !islemTuru.trim()) {
        return res.status(400).json({ basarili: false, hata: 'islemTuru zorunludur.' });
      }

      const damga = await zamanDamgasiUret(req, {
        sozlesmeTuru,
        sozlesmeVersiyonu: typeof sozlesmeVersiyonu === 'string' && sozlesmeVersiyonu.trim() ? sozlesmeVersiyonu : '1.0.0',
        islemTuru,
        ilgiliKayitId: typeof ilgiliKayitId === 'string' ? ilgiliKayitId : undefined,
        kullaniciKimlik: typeof kullaniciKimlik === 'string' ? kullaniciKimlik : undefined,
        kullaniciTelefon: typeof kullaniciTelefon === 'string' ? kullaniciTelefon : undefined,
        kullaniciAdSoyad: typeof kullaniciAdSoyad === 'string' ? kullaniciAdSoyad : undefined,
        sozlesmeIcerigi: typeof sozlesmeIcerigi === 'string' ? sozlesmeIcerigi : undefined,
        sozlesmeMetinHash: typeof sozlesmeMetinHash === 'string' ? sozlesmeMetinHash : undefined,
        ekDetay: ekDetay && typeof ekDetay === 'object' && !Array.isArray(ekDetay) ? ekDetay : undefined,
      });

      return res.json({ basarili: true, damga });
    } catch (hata: any) {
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
