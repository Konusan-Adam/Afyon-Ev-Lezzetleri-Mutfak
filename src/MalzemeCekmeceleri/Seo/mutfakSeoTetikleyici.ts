import {
  MARIADB_API_URL,
  mariadbDegisiklikBildir,
  phpApiBasliklariOlustur,
} from '@/src/veritabani/MariaDBApiServisi';
import {
  SeoDegisiklikAlani,
  SeoTetiklemeIstegi,
  SeoTetiklemeSonucu,
  UrunSeoKaydiTipi,
  kilitliMiDegeri,
  seoIcinDegisiklikAnalizEt,
} from './seoDegisiklikKontrolu';

export type { SeoDegisiklikAlani, SeoTetiklemeIstegi, SeoTetiklemeSonucu, UrunSeoKaydiTipi };

const URUN_SEO_KOLEKSIYONU = 'urun_seo_kayitlari';
const VARSAYILAN_SEO_KUYRUK_KOLEKSIYONU = 'seo_kuyrugu';
const SEO_ISTEK_ZAMAN_ASIMI_MS = 6000;
const TEKRAR_ENGELLEME_SURESI_MS = 3000;

const sonTetiklemeler = new Map<string, number>();

function seoZamanAsimiSinyali(): AbortSignal | undefined {
  if (typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal) {
    return (AbortSignal as any).timeout(SEO_ISTEK_ZAMAN_ASIMI_MS);
  }
  return undefined;
}

function adminSeoTetikleAdresiGetir(): string {
  const ozelAdres = (import.meta as any).env?.VITE_ADMIN_SEO_TETIKLE_URL;
  return typeof ozelAdres === 'string' ? ozelAdres.trim() : '';
}

function seoKuyrukKoleksiyonuGetir(): string {
  const ozel = (import.meta as any).env?.VITE_SEO_KUYRUK_KOLEKSIYONU;
  return typeof ozel === 'string' && ozel.trim() ? ozel.trim() : VARSAYILAN_SEO_KUYRUK_KOLEKSIYONU;
}

function tabloBulunamadiHatasiMi(status: number, mesaj: string): boolean {
  const kucuk = mesaj.toLowerCase();
  return (
    status === 404 ||
    (status === 400 && (kucuk.includes('tablo') || kucuk.includes('koleksiyon'))) ||
    kucuk.includes('tanimsiz tablo') ||
    kucuk.includes('tanımsız tablo')
  );
}

async function urunSeoKaydiSorgula(
  urunId: string
): Promise<{ basarili: boolean; kayit: UrunSeoKaydiTipi | null; mesaj?: string }> {
  const arama = new URLSearchParams({
    islem: 'belge_getir',
    koleksiyon: URUN_SEO_KOLEKSIYONU,
    belge_id: urunId,
  });

  try {
    const yanit = await fetch(`${MARIADB_API_URL}?${arama.toString()}`, {
      method: 'GET',
      headers: phpApiBasliklariOlustur(false, 'mutfak'),
      signal: seoZamanAsimiSinyali(),
    });

    if (yanit.ok) {
      const sonuc = await yanit.json();
      if (sonuc?.durum === 'basarili' && sonuc?.veri && typeof sonuc.veri === 'object') {
        return { basarili: true, kayit: { id: urunId, ...sonuc.veri } };
      }
      if (sonuc?.durum === 'basarili' && !sonuc?.veri) {
        return await urunIdIleSeoKaydiBul(urunId);
      }
      return {
        basarili: false,
        kayit: null,
        mesaj: typeof sonuc?.mesaj === 'string' ? sonuc.mesaj : 'SEO kaydı okunamadı.',
      };
    }

    const metin = await yanit.text().catch(() => '');
    if (tabloBulunamadiHatasiMi(yanit.status, metin)) {
      return { basarili: true, kayit: null };
    }
    return { basarili: false, kayit: null, mesaj: `HTTP ${yanit.status}` };
  } catch (hata: any) {
    return { basarili: false, kayit: null, mesaj: hata?.message || 'Bağlantı hatası.' };
  }
}

async function urunIdIleSeoKaydiBul(
  urunId: string
): Promise<{ basarili: boolean; kayit: UrunSeoKaydiTipi | null; mesaj?: string }> {
  try {
    const yanit = await fetch(`${MARIADB_API_URL}?islem=sorgula`, {
      method: 'POST',
      headers: phpApiBasliklariOlustur(true, 'mutfak'),
      body: JSON.stringify({
        koleksiyon: URUN_SEO_KOLEKSIYONU,
        alan: 'urun_id',
        deger: urunId,
        maks: 1,
      }),
      signal: seoZamanAsimiSinyali(),
    });

    if (!yanit.ok) {
      // İlk belge_getir başarılı olup kayıt bulamadığı için sorgula hatasında kayıtsız kabul et
      return { basarili: true, kayit: null };
    }

    const sonuc = await yanit.json();
    if (sonuc?.durum === 'basarili' && Array.isArray(sonuc.veriler) && sonuc.veriler.length > 0) {
      const kayit = sonuc.veriler[0];
      return { basarili: true, kayit: kayit && typeof kayit === 'object' ? kayit : null };
    }
    return { basarili: true, kayit: null };
  } catch {
    return { basarili: true, kayit: null };
  }
}

async function adminSunucusunaHaberVer(govde: Record<string, unknown>): Promise<boolean> {
  const adminUrl = adminSeoTetikleAdresiGetir();
  if (!adminUrl) return false;

  try {
    const yanit = await fetch(adminUrl, {
      method: 'POST',
      headers: phpApiBasliklariOlustur(true, 'mutfak'),
      body: JSON.stringify(govde),
      signal: seoZamanAsimiSinyali(),
      keepalive: true,
    });
    return yanit.ok;
  } catch {
    return false;
  }
}

async function mariadbSeoKuyrugunaYaz(
  koleksiyon: string,
  belgeId: string,
  veri: Record<string, unknown>
): Promise<{ basarili: boolean; tabloEksik: boolean }> {
  try {
    const yanit = await fetch(`${MARIADB_API_URL}?islem=belge_kaydet`, {
      method: 'POST',
      headers: phpApiBasliklariOlustur(true, 'mutfak'),
      body: JSON.stringify({
        koleksiyon,
        belge_id: belgeId,
        veri,
        merge: true,
      }),
      signal: seoZamanAsimiSinyali(),
      keepalive: true,
    });

    if (!yanit.ok) {
      const metin = await yanit.text().catch(() => '');
      return { basarili: false, tabloEksik: tabloBulunamadiHatasiMi(yanit.status, metin) };
    }

    const sonuc = await yanit.json().catch(() => null);
    if (sonuc?.durum === 'basarili') {
      mariadbDegisiklikBildir(koleksiyon);
      return { basarili: true, tabloEksik: false };
    }

    const mesaj = String(sonuc?.mesaj || sonuc?.hata || '');
    return { basarili: false, tabloEksik: tabloBulunamadiHatasiMi(200, mesaj) };
  } catch {
    return { basarili: false, tabloEksik: false };
  }
}

function tekrarMi(urunId: string, degisenAlanlar: SeoDegisiklikAlani[]): boolean {
  const imza = `${urunId}:${degisenAlanlar.join(',')}`;
  const simdi = Date.now();
  const oncekiZaman = sonTetiklemeler.get(imza);
  if (oncekiZaman && simdi - oncekiZaman < TEKRAR_ENGELLEME_SURESI_MS) {
    return true;
  }
  sonTetiklemeler.set(imza, simdi);
  if (sonTetiklemeler.size > 200) {
    sonTetiklemeler.forEach((zaman, anahtar) => {
      if (simdi - zaman >= TEKRAR_ENGELLEME_SURESI_MS * 2) {
        sonTetiklemeler.delete(anahtar);
      }
    });
  }
  return false;
}

export async function urunSeoTetikle(istek: SeoTetiklemeIstegi): Promise<SeoTetiklemeSonucu> {
  const urunId = String(istek.urunId || '').trim();
  const mutfakId = String(istek.mutfakId || '').trim();

  if (!urunId || !mutfakId) {
    return { tetiklendi: false, durum: 'gecersiz_parametre', degisenAlanlar: [] };
  }

  const degisenAlanlar = seoIcinDegisiklikAnalizEt(istek);
  if (degisenAlanlar.length === 0) {
    return { tetiklendi: false, durum: 'degisiklik_yok', degisenAlanlar };
  }

  if (tekrarMi(urunId, degisenAlanlar)) {
    return { tetiklendi: false, durum: 'tekrar_engellendi', degisenAlanlar };
  }

  try {
    const seoSorgu = await urunSeoKaydiSorgula(urunId);
    if (!seoSorgu.basarili) {
      console.warn('SEO kilit kontrolü yapılamadı, mevcut veri korundu:', seoSorgu.mesaj);
      return {
        tetiklendi: false,
        durum: 'hata',
        degisenAlanlar,
        mesaj: seoSorgu.mesaj,
      };
    }

    if (seoSorgu.kayit && kilitliMiDegeri(seoSorgu.kayit.kilitli_mi)) {
      return { tetiklendi: false, durum: 'kilitli', degisenAlanlar };
    }

    const simdiIso = new Date().toISOString();
    const olayTuru = degisenAlanlar.includes('yeni_urun') ? 'yeni_urun' : 'urun_guncelleme';
    const bildirimGovdesi = {
      urun_id: urunId,
      mutfak_id: mutfakId,
      olay_turu: olayTuru,
      degisen_alanlar: degisenAlanlar,
      tetikleyen_panel: 'mutfak',
      istek_zamani: simdiIso,
    };

    const adminUrlBasarili = await adminSunucusunaHaberVer(bildirimGovdesi);
    let kanal: SeoTetiklemeSonucu['kanal'] = adminUrlBasarili ? 'admin_url' : undefined;

    if (!adminUrlBasarili) {
      const kuyrukKoleksiyonu = seoKuyrukKoleksiyonuGetir();
      const kuyrukSonuc = await mariadbSeoKuyrugunaYaz(kuyrukKoleksiyonu, urunId, {
        id: urunId,
        ...bildirimGovdesi,
        durum: 'beklemede',
        guncellenme_zamani: simdiIso,
      });

      if (kuyrukSonuc.basarili) {
        kanal = 'seo_kuyrugu';
      } else if (kuyrukSonuc.tabloEksik) {
        const hedefKayitId = String(seoSorgu.kayit?.id || urunId).trim() || urunId;
        const bayrakSonuc = await mariadbSeoKuyrugunaYaz(URUN_SEO_KOLEKSIYONU, hedefKayitId, {
          id: hedefKayitId,
          urun_id: urunId,
          mutfak_id: mutfakId,
          yenileme_bekliyor: 1,
          son_degisiklik_nedeni: degisenAlanlar.join(','),
          son_urun_guncelleme_zamani: simdiIso,
        });
        if (bayrakSonuc.basarili) {
          kanal = 'urun_seo_kayitlari';
        }
      }
    }

    if (typeof window !== 'undefined' && kanal) {
      window.dispatchEvent(
        new CustomEvent('afyon_seo_tetiklendi', {
          detail: { ...bildirimGovdesi, kanal },
        })
      );
    }

    return {
      tetiklendi: Boolean(kanal),
      durum: kanal ? 'tetiklendi' : 'hata',
      degisenAlanlar,
      kanal,
    };
  } catch (hata: any) {
    console.warn('SEO tetikleme hatası (ürün kaydı etkilenmedi):', hata?.message || hata);
    return {
      tetiklendi: false,
      durum: 'hata',
      degisenAlanlar,
      mesaj: hata?.message,
    };
  }
}

export function urunSeoTetikleArkaPlanda(istek: SeoTetiklemeIstegi): void {
  void urunSeoTetikle(istek).catch(() => {
    // Arka plan tetikleme hataları ürün kaydetme akışını asla engellemez
  });
}
