import { useEffect, useRef, useState } from 'react';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import { belgeGetir, belgeKaydet, koleksiyonFiltreliGetir } from '@/src/veritabani/FirebaseKoleksiyonServisi';

export interface MutfakKapakAyarlari {
  gorsel_url: string;
  kapak_konum_x: number;
  kapak_konum_y: number;
  kapak_yakinlastirma: number;
}

const ESKI_UYGULAMA_LOGOLARI = [
  '/assets/aistudio/image_48081a60_bc73ebae.jpg',
  '/assets/aistudio/marka_logosu_1790121920202_ee006d7b.jpg',
];

export function gecerliMutfakKapakUrl(url: unknown): string {
  const temiz = String(url || '').trim();
  if (!temiz) return '';
  const eslesenLogo = ESKI_UYGULAMA_LOGOLARI.some(
    (logo) => temiz === logo || temiz.endsWith(logo)
  );
  if (eslesenLogo) return '';
  return temiz;
}

export function sinirlaYuzde(deger: unknown, varsayilan = 50): number {
  const sayi = Number(deger);
  if (!Number.isFinite(sayi)) return varsayilan;
  return Math.min(100, Math.max(0, Math.round(sayi)));
}

export function sinirlaYakinlastirma(deger: unknown, varsayilan = 1): number {
  const sayi = Number(deger);
  if (!Number.isFinite(sayi)) return varsayilan;
  return Math.min(2, Math.max(1, Math.round(sayi * 100) / 100));
}

function yerelKapakAnahtarlari(mutfakId?: string, mutfakKaydi?: any, aktifKullanici?: any): string[] {
  const adaylar = [
    mutfakId,
    mutfakKaydi?.id,
    mutfakKaydi?.kimlik,
    mutfakKaydi?.sahip_id,
    aktifKullanici?.kimlik,
    aktifKullanici?.id,
    aktifKullanici?.telefon,
  ]
    .map((v) => String(v || '').trim())
    .filter(Boolean);
  return Array.from(new Set(adaylar)).map((id) => `mutfak_kapak_${id}`);
}

export function yerelKapakAyariniOku(
  mutfakId?: string,
  mutfakKaydi?: any,
  aktifKullanici?: any
): MutfakKapakAyarlari | null {
  if (typeof localStorage === 'undefined') return null;
  for (const anahtar of yerelKapakAnahtarlari(mutfakId, mutfakKaydi, aktifKullanici)) {
    try {
      const ham = localStorage.getItem(anahtar);
      if (!ham) continue;
      const cozum = JSON.parse(ham);
      const url = gecerliMutfakKapakUrl(cozum?.gorsel_url);
      if (url) {
        return {
          gorsel_url: url,
          kapak_konum_x: sinirlaYuzde(cozum?.kapak_konum_x, 50),
          kapak_konum_y: sinirlaYuzde(cozum?.kapak_konum_y, 50),
          kapak_yakinlastirma: sinirlaYakinlastirma(cozum?.kapak_yakinlastirma, 1),
        };
      }
    } catch {}
  }
  return null;
}

export function mutfakKaydindanKapakOku(
  mutfakKaydi: any,
  aktifKullanici?: any,
  mutfakId?: string
): MutfakKapakAyarlari {
  const uzakUrl = gecerliMutfakKapakUrl(
    mutfakKaydi?.gorsel_url ||
      mutfakKaydi?.kapak_gorsel_url ||
      mutfakKaydi?.kapak_fotografi ||
      aktifKullanici?.kapak_gorsel_url
  );
  if (uzakUrl) {
    return {
      gorsel_url: uzakUrl,
      kapak_konum_x: sinirlaYuzde(mutfakKaydi?.kapak_konum_x, 50),
      kapak_konum_y: sinirlaYuzde(mutfakKaydi?.kapak_konum_y, 50),
      kapak_yakinlastirma: sinirlaYakinlastirma(mutfakKaydi?.kapak_yakinlastirma, 1),
    };
  }

  const yerel = yerelKapakAyariniOku(mutfakId, mutfakKaydi, aktifKullanici);
  if (yerel) return yerel;

  return {
    gorsel_url: '',
    kapak_konum_x: sinirlaYuzde(mutfakKaydi?.kapak_konum_x, 50),
    kapak_konum_y: sinirlaYuzde(mutfakKaydi?.kapak_konum_y, 50),
    kapak_yakinlastirma: sinirlaYakinlastirma(mutfakKaydi?.kapak_yakinlastirma, 1),
  };
}

export function useMutfakKapakFotografi(
  mutfakId: string,
  mutfakKaydi: any,
  aktifKullanici?: any
) {
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const iyilestirildiRef = useRef(false);

  const mevcutAyarlar = mutfakKaydindanKapakOku(mutfakKaydi, aktifKullanici, mutfakId);

  const hedefMutfakIdBul = async (): Promise<string> => {
    const kayitId = mutfakKaydi?.id || mutfakKaydi?.kimlik;
    if (kayitId) return kayitId;
    if (!canliFirebaseAktifMi()) return mutfakId;

    const dogrudan = await belgeGetir<any>('mutfaklar', mutfakId);
    if (dogrudan?.id || dogrudan?.kimlik) {
      return dogrudan.id || dogrudan.kimlik;
    }

    const sahipAdayi = aktifKullanici?.kimlik || aktifKullanici?.id || mutfakId;
    const eslesenler = await koleksiyonFiltreliGetir<any>('mutfaklar', 'sahip_id', '==', sahipAdayi, 5);
    const eslesen = eslesenler.find((m) => (m.id || m.kimlik) !== 'yonetici_patron_01');
    return eslesen?.id || eslesen?.kimlik || mutfakId;
  };

  // Uzak Firestore dokümanında kapak görseli boşsa ama kullanıcı/yerel önbellekte kayıtlıysa otomatik geri yükle
  useEffect(() => {
    if (!canliFirebaseAktifMi() || !mutfakKaydi || iyilestirildiRef.current) return;
    const uzakUrl = gecerliMutfakKapakUrl(
      mutfakKaydi?.gorsel_url || mutfakKaydi?.kapak_gorsel_url
    );
    if (uzakUrl) return;
    const yedekUrl = gecerliMutfakKapakUrl(aktifKullanici?.kapak_gorsel_url) || yerelKapakAyariniOku(mutfakId, mutfakKaydi, aktifKullanici)?.gorsel_url || '';
    const hedefId = mutfakKaydi?.id || mutfakKaydi?.kimlik || mutfakId;
    if (yedekUrl && hedefId && hedefId !== 'yonetici_patron_01') {
      iyilestirildiRef.current = true;
      belgeKaydet('mutfaklar', hedefId, {
        gorsel_url: yedekUrl,
        kapak_gorsel_url: yedekUrl,
      }).catch(() => {});
    }
  }, [mutfakId, mutfakKaydi, aktifKullanici]);

  const kapakKaydet = async (girdi: MutfakKapakAyarlari): Promise<boolean> => {
    if (!mutfakId) return false;
    setKaydediliyor(true);

    const temizUrl = gecerliMutfakKapakUrl(girdi.gorsel_url);
    const guncelVeri = {
      gorsel_url: temizUrl,
      kapak_gorsel_url: temizUrl,
      kapak_konum_x: sinirlaYuzde(girdi.kapak_konum_x, 50),
      kapak_konum_y: sinirlaYuzde(girdi.kapak_konum_y, 50),
      kapak_yakinlastirma: sinirlaYakinlastirma(girdi.kapak_yakinlastirma, 1),
    };

    try {
      for (const anahtar of yerelKapakAnahtarlari(mutfakId, mutfakKaydi, aktifKullanici)) {
        try {
          if (temizUrl) {
            localStorage.setItem(anahtar, JSON.stringify(guncelVeri));
          } else {
            localStorage.removeItem(anahtar);
          }
        } catch {}
      }

      if (canliFirebaseAktifMi()) {
        const hedefId = await hedefMutfakIdBul();
        if (!hedefId || hedefId === 'yonetici_patron_01') return false;
        const ok = await belgeKaydet('mutfaklar', hedefId, guncelVeri);
        if (!ok) return false;

        const kullaniciId =
          mutfakKaydi?.sahip_id || aktifKullanici?.kimlik || aktifKullanici?.id || hedefId;
        if (kullaniciId) {
          const kullaniciDoc = await belgeGetir<any>('kullanicilar', kullaniciId).catch(() => null);
          if (kullaniciDoc) {
            await belgeKaydet('kullanicilar', kullaniciId, {
              kapak_gorsel_url: temizUrl,
            }).catch(() => {});
          }
        }
      }
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('afyon_mutfak_kapak_guncellendi'));
      }
      return true;
    } catch (err) {
      console.warn('Mutfak kapak fotoğrafı kaydedilemedi:', err);
      return false;
    } finally {
      setKaydediliyor(false);
    }
  };

  return {
    mevcutAyarlar,
    kaydediliyor,
    kapakKaydet,
  };
}
