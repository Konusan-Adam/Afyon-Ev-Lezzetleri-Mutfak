import {
  MARIADB_API_URL,
  phpApiBasliklariOlustur,
} from '@/src/veritabani/MariaDBApiServisi';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import { belgeGetir } from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { urunSeoTetikleArkaPlanda } from './Seo/mutfakSeoTetikleyici';

export interface SeoUrunDetayVerisi {
  id: string;
  baslik: string;
  aciklama: string;
  fiyat: number;
  birim: string;
  malzemeler: string[];
  alerjenler: string[];
  kategori: string;
}

export interface SeoMutfakDetayVerisi {
  id: string;
  ilce?: string;
  mahalle?: string;
}

export interface SeoWebhookUrunPaketi {
  urun: SeoUrunDetayVerisi;
  mutfak: {
    id: string;
    ilce: string;
    mahalle: string;
  };
}

export interface SeoWebhookSonucu {
  basarili: boolean;
  durum: 'gonderildi' | 'kilitli' | 'eksik_parametre' | 'hata';
  mesaj?: string;
}

export const VARSAYILAN_SEO_WEBHOOK_URL =
  'https://ais-dev-ixp2vkhfb35yhfpjwym6ig-546261314622.europe-west2.run.app/api/seo/webhook-urun';

function seoWebhookUrlGetir(): string {
  const ozel = (import.meta as any).env?.VITE_SEO_WEBHOOK_URL;
  return typeof ozel === 'string' && ozel.trim() ? ozel.trim() : VARSAYILAN_SEO_WEBHOOK_URL;
}

function seoWebhookAnahtariGetir(): string {
  const ozel =
    (import.meta as any).env?.VITE_SEO_WEBHOOK_ANAHTARI ||
    (import.meta as any).env?.VITE_PHP_API_GIZLI_ANAHTARI ||
    '5v2rJMA9-afyonevlezzetleri-5v2rJMA9';
  return String(ozel).trim();
}

function kilitliMiKontrolEt(deger: unknown): boolean {
  return (
    deger === true ||
    deger === 1 ||
    deger === '1' ||
    deger === 'true' ||
    deger === 'evet'
  );
}

/**
 * urun_seo_kayitlari tablosunda veya Firestore koleksiyonunda kilitli_mi durumunu denetler.
 * Eğer kilitli_mi === true ise SEO otopilotu mevcut metne dokunmaz.
 */
export async function urunSeoKilitliMi(urunId: string): Promise<boolean> {
  const temizId = String(urunId || '').trim();
  if (!temizId) return false;

  // 1) MariaDB üzerinden urun_seo_kayitlari kontrolü
  try {
    const arama = new URLSearchParams({
      islem: 'belge_getir',
      koleksiyon: 'urun_seo_kayitlari',
      belge_id: temizId,
    });
    const yanit = await fetch(`${MARIADB_API_URL}?${arama.toString()}`, {
      method: 'GET',
      headers: phpApiBasliklariOlustur(false, 'mutfak'),
    });
    if (yanit.ok) {
      const sonuc = await yanit.json().catch(() => null);
      if (sonuc?.durum === 'basarili' && sonuc?.veri) {
        if (kilitliMiKontrolEt(sonuc.veri.kilitli_mi)) return true;
      }
    }
  } catch (hata) {
    console.warn('MariaDB urun_seo_kayitlari sorgu hatası:', hata);
  }

  // 2) Firestore üzerinden yedek kilit kontrolü
  if (canliFirebaseAktifMi()) {
    try {
      const fbKayit = await belgeGetir<any>('urun_seo_kayitlari', temizId).catch(() => null);
      if (fbKayit && kilitliMiKontrolEt(fbKayit.kilitli_mi)) {
        return true;
      }
    } catch {
      // Sessizce geç
    }
  }

  return false;
}

/**
 * Tekli yemek veya çoklu menü kaydedildiğinde Admin SEO Otopilotuna webhook gönderir.
 */
export async function mutfakUrunSeoWebhookGonder(
  urun: SeoUrunDetayVerisi,
  mutfak: SeoMutfakDetayVerisi
): Promise<SeoWebhookSonucu> {
  const urunId = String(urun.id || '').trim();
  const mutfakId = String(mutfak.id || '').trim();

  if (!urunId || !mutfakId) {
    return {
      basarili: false,
      durum: 'eksik_parametre',
      mesaj: 'Ürün veya Mutfak kimliği eksik.',
    };
  }

  // 1. Kural: "urun_seo_kayitlari" tablosunda ürün "kilitli_mi === true" ise SEO otopilotu mevcut metne dokunmaz
  const kilitli = await urunSeoKilitliMi(urunId);
  if (kilitli) {
    return {
      basarili: false,
      durum: 'kilitli',
      mesaj: 'Ürün SEO kaydı kilitli (kilitli_mi === true); mevcut SEO metnine dokunulmadı.',
    };
  }

  const paket: SeoWebhookUrunPaketi = {
    urun: {
      id: urunId,
      baslik: String(urun.baslik || '').trim(),
      aciklama: String(urun.aciklama || '').trim(),
      fiyat: Math.max(0, Number(urun.fiyat) || 0),
      birim: String(urun.birim || 'Porsiyon').trim(),
      malzemeler: Array.isArray(urun.malzemeler)
        ? urun.malzemeler.map((m) => String(m).trim()).filter(Boolean)
        : [],
      alerjenler: Array.isArray(urun.alerjenler)
        ? urun.alerjenler.map((a) => String(a).trim()).filter(Boolean)
        : [],
      kategori: String(urun.kategori || 'Genel').trim(),
    },
    mutfak: {
      id: mutfakId,
      ilce: String(mutfak.ilce || 'Merkez').trim(),
      mahalle: String(mutfak.mahalle || 'Afyonkarahisar (Merkez)').trim(),
    },
  };

  const webhookUrl = seoWebhookUrlGetir();
  const webhookAnahtar = seoWebhookAnahtariGetir();

  try {
    const yanit = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-seo-anahtar': webhookAnahtar,
      },
      body: JSON.stringify(paket),
      keepalive: true,
    });

    if (yanit.ok) {
      return {
        basarili: true,
        durum: 'gonderildi',
        mesaj: 'Admin SEO otopilot webhook bildirimi başarıyla iletildi.',
      };
    }

    const metin = await yanit.text().catch(() => '');
    return {
      basarili: false,
      durum: 'hata',
      mesaj: `HTTP ${yanit.status}: ${metin.slice(0, 150)}`,
    };
  } catch (hata: any) {
    return {
      basarili: false,
      durum: 'hata',
      mesaj: hata?.message || 'Webhook sunucusuna ulaşılamadı.',
    };
  }
}

/**
 * Form kaydını aksatmayacak şekilde tamamen arka planda SEO otopilotunu tetikler.
 */
export function mutfakSeoOtopilotTetikleArkaPlanda(
  urun: SeoUrunDetayVerisi,
  mutfak: SeoMutfakDetayVerisi,
  yeniUrunMu = true
): void {
  // 1) Yeni Admin SEO Webhook Otopilotuna haber ver
  void mutfakUrunSeoWebhookGonder(urun, mutfak)
    .then((sonuc) => {
      if (typeof window !== 'undefined' && sonuc.basarili) {
        window.dispatchEvent(
          new CustomEvent('afyon_seo_webhook_tamamlandi', {
            detail: { urunId: urun.id, mutfakId: mutfak.id, durum: sonuc.durum },
          })
        );
      }
    })
    .catch((err) => {
      console.warn('SEO Webhook arka plan uyarısı (ürün kaydı etkilenmedi):', err);
    });

  // 2) Mevcut MariaDB SEO kuyruk sistemini de yedek olarak tetikle
  urunSeoTetikleArkaPlanda({
    urunId: urun.id,
    mutfakId: mutfak.id,
    yeniUrunMu,
    yeniVeri: {
      id: urun.id,
      baslik: urun.baslik,
      aciklama: urun.aciklama,
      fiyat: urun.fiyat,
      birim: urun.birim,
      malzemeler: urun.malzemeler,
      alerjenler: urun.alerjenler,
      kategori: urun.kategori,
    },
  });
}
