import { useCallback, useEffect, useState } from 'react';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import { belgeCanliDinle, belgeGetir } from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { MARIADB_API_URL, phpApiBasliklariOlustur } from '@/src/veritabani/MariaDBApiServisi';

export interface SistemDurumuKaydi {
  id?: string;
  bakim_modu_aktif?: boolean | number | string;
  baslik?: string;
  mesaj?: string;
  tahmini_sure?: string;
  guncellenme_tarihi?: string;
}

export interface SistemHatasiBildirimVerisi {
  hata_kodu: string;
  mesaj: string;
  kaynak: string;
  uygulama?: string;
}

const VARSAYILAN_UYGULAMA_ADI = 'afyon_mutfak';
const TEKRAR_ENGELLEME_MS = 30_000;
const OTURUM_MAKS_BILDIRIM = 10;

const gonderilenHataZamanlari = new Map<string, number>();
let oturumBildirimSayaci = 0;

export function bakimModuAktifMi(kayit: SistemDurumuKaydi | null | undefined): boolean {
  if (!kayit) return false;
  const deger = kayit.bakim_modu_aktif;
  return deger === true || deger === 1 || deger === '1' || deger === 'true';
}

export async function sistemHatasiBildir(
  veri: SistemHatasiBildirimVerisi
): Promise<boolean> {
  if (typeof window === 'undefined') return false;

  const temizKod = String(veri.hata_kodu || 'BILINMEYEN_HATA').trim().slice(0, 80);
  const temizMesaj = String(veri.mesaj || 'Beklenmeyen ekran hatası oluştu.')
    .trim()
    .slice(0, 1200);
  const temizKaynak = String(veri.kaynak || window.location?.href || 'bilinmiyor')
    .trim()
    .slice(0, 500);
  const temizUygulama = String(veri.uygulama || VARSAYILAN_UYGULAMA_ADI).trim().slice(0, 60);

  const imza = `${temizKod}|${temizMesaj.slice(0, 140)}|${temizKaynak.slice(0, 120)}`;
  const simdiMs = Date.now();
  const oncekiMs = gonderilenHataZamanlari.get(imza) || 0;

  if (oturumBildirimSayaci >= OTURUM_MAKS_BILDIRIM || simdiMs - oncekiMs < TEKRAR_ENGELLEME_MS) {
    return false;
  }

  gonderilenHataZamanlari.set(imza, simdiMs);
  oturumBildirimSayaci += 1;

  const hedefUrl = `${MARIADB_API_URL}?islem=sistem_hatasi_bildir`;
  try {
    const yanit = await fetch(hedefUrl, {
      method: 'POST',
      headers: phpApiBasliklariOlustur(true, 'mutfak'),
      keepalive: true,
      body: JSON.stringify({
        hata_kodu: temizKod,
        mesaj: temizMesaj,
        kaynak: temizKaynak,
        uygulama: temizUygulama,
      }),
    });
    return yanit.ok;
  } catch {
    return false;
  }
}

export function useSistemDurumu() {
  const [durum, setDurum] = useState<SistemDurumuKaydi | null>(null);
  const [yukleniyor, setYukleniyor] = useState<boolean>(() => canliFirebaseAktifMi());

  useEffect(() => {
    if (!canliFirebaseAktifMi()) {
      setYukleniyor(false);
      return;
    }

    let aktif = true;
    const durdur = belgeCanliDinle<SistemDurumuKaydi>('genel_ayarlar', 'sistem_durumu', (kayit) => {
      if (!aktif) return;
      setDurum(kayit || null);
      setYukleniyor(false);
    });

    return () => {
      aktif = false;
      durdur();
    };
  }, []);

  const yenidenKontrolEt = useCallback(async () => {
    if (!canliFirebaseAktifMi()) return;
    setYukleniyor(true);
    try {
      const kayit = await belgeGetir<SistemDurumuKaydi>('genel_ayarlar', 'sistem_durumu');
      setDurum(kayit || null);
    } finally {
      setYukleniyor(false);
    }
  }, []);

  return {
    durum,
    bakimAktifMi: bakimModuAktifMi(durum),
    yukleniyor,
    yenidenKontrolEt,
  };
}
