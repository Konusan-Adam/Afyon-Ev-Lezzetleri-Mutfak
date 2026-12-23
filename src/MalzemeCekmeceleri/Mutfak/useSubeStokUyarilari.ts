import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Yemek } from '@/src/veritabani/VeriTipleri';
import {
  SubeStokKaydiTipi,
  mariadbDegisiklikDinle,
  mariadbSubeStoklariGetir,
} from '@/src/veritabani/MariaDBApiServisi';
import { kesintisizZilCaliyorMu, mutfakZiliCal } from './MutfakZilServisi';

export const SUBE_STOK_UYARI_METNI =
  'Şube bu ürüne stok girdi, mutfak stoğunu gözden geçirin.';

export interface SubeStokUyarisi {
  yemekId: string;
  yemekBaslik: string;
  subeAdi: string;
  subeStokAdedi: number;
  imza: string;
  guncellenmeZamani: string;
  mesaj: string;
}

interface UseSubeStokUyarilariSecenekler {
  aktifMi?: boolean;
  ekMutfakKimlikleri?: string[];
}

const GORULEN_SUBE_STOK_ON_EKI = 'afyon_gorulen_sube_stok_';
const SES_SUBE_STOK_ON_EKI = 'afyon_ses_sube_stok_';

function baslikNormalizeEt(metin?: string): string {
  return String(metin || '')
    .trim()
    .toLocaleLowerCase('tr-TR')
    .replace(/\s+/g, ' ');
}

function sozlukYukle(anahtar: string): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const ham = window.localStorage.getItem(anahtar);
    if (!ham) return {};
    const veri = JSON.parse(ham);
    return veri && typeof veri === 'object' && !Array.isArray(veri) ? veri : {};
  } catch {
    return {};
  }
}

function sozlukKaydet(anahtar: string, veri: Record<string, string>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(anahtar, JSON.stringify(veri));
  } catch {}
}

function stokKaydiImzasi(kayit: SubeStokKaydiTipi): string {
  const zaman =
    kayit.guncellenme_zamani ||
    kayit.guncellenme_tarihi ||
    kayit.olusturma_tarihi ||
    '';
  return `${kayit.id}|${kayit.stok_adedi}|${zaman}`;
}

function mutfakYemegiBul(
  subeKaydi: SubeStokKaydiTipi,
  mutfakYemekleri: Yemek[]
): Yemek | undefined {
  const adayIdler = [subeKaydi.yemek_id, subeKaydi.urun_id, subeKaydi.belge_id]
    .map((x) => String(x || '').trim())
    .filter(Boolean);

  for (const id of adayIdler) {
    const idIle = mutfakYemekleri.find((y) => y.id === id);
    if (idIle) return idIle;
  }

  const adayBaslik = baslikNormalizeEt(subeKaydi.urun_adi || subeKaydi.baslik);
  if (adayBaslik) {
    return mutfakYemekleri.find(
      (y) => baslikNormalizeEt(y.baslik) === adayBaslik
    );
  }
  return undefined;
}

/**
 * Şube tezgah stoklarını (sube_stoklari) salt-okunur dinleyerek
 * ortak bir ürüne şube stok girdiğinde/güncellediğinde mutfağa uyarı üretir.
 * Mutfak stoğunu (yemekler.kalan_stok) asla değiştirmez; tam izolasyon korunur.
 */
export function useSubeStokUyarilari(
  mutfakId: string,
  mutfakYemekleri: Yemek[],
  secenekler: UseSubeStokUyarilariSecenekler = {}
) {
  const { aktifMi = true, ekMutfakKimlikleri } = secenekler;
  const gorulenAnahtar = `${GORULEN_SUBE_STOK_ON_EKI}${mutfakId || 'genel'}`;
  const sesAnahtar = `${SES_SUBE_STOK_ON_EKI}${mutfakId || 'genel'}`;

  const [subeStoklari, setSubeStoklari] = useState<SubeStokKaydiTipi[]>([]);
  const [gorulenImzalar, setGorulenImzalar] = useState<Record<string, string>>(
    () => sozlukYukle(gorulenAnahtar)
  );
  const sesCalinanRef = useRef<Record<string, string>>(sozlukYukle(sesAnahtar));
  const ilkYuklemeTamamRef = useRef(false);

  const gecerliMutfakIdler = useMemo(() => {
    return new Set(
      [mutfakId, ...(ekMutfakKimlikleri || [])]
        .map((x) => String(x || '').trim())
        .filter(Boolean)
    );
  }, [mutfakId, ekMutfakKimlikleri]);

  useEffect(() => {
    setGorulenImzalar(sozlukYukle(gorulenAnahtar));
    sesCalinanRef.current = sozlukYukle(sesAnahtar);
    ilkYuklemeTamamRef.current = false;
  }, [gorulenAnahtar, sesAnahtar]);

  const yenile = useCallback(async () => {
    if (!aktifMi || !mutfakId) return;
    const kayitlar = await mariadbSubeStoklariGetir();
    setSubeStoklari(kayitlar);
  }, [aktifMi, mutfakId]);

  useEffect(() => {
    if (!aktifMi || !mutfakId) {
      setSubeStoklari([]);
      return;
    }

    void yenile();
    const zamanlayici = window.setInterval(() => {
      void yenile();
    }, 20_000);

    const fcmDinleyici = () => {
      void yenile();
    };
    window.addEventListener('afyon_fcm_bildirim', fcmDinleyici);

    const degisiklikAbonesi = mariadbDegisiklikDinle('sube_stoklari', () => {
      void yenile();
    });

    return () => {
      window.clearInterval(zamanlayici);
      window.removeEventListener('afyon_fcm_bildirim', fcmDinleyici);
      degisiklikAbonesi();
    };
  }, [aktifMi, mutfakId, yenile]);

  const uyariHaritasi = useMemo(() => {
    const harita: Record<string, SubeStokUyarisi> = {};
    if (!aktifMi || mutfakYemekleri.length === 0 || subeStoklari.length === 0) {
      return harita;
    }

    for (const kayit of subeStoklari) {
      if (kayit.mutfak_id && gecerliMutfakIdler.size > 0) {
        if (!gecerliMutfakIdler.has(String(kayit.mutfak_id).trim())) {
          continue;
        }
      }

      const eslesenYemek = mutfakYemegiBul(kayit, mutfakYemekleri);
      if (!eslesenYemek) continue;

      const imza = stokKaydiImzasi(kayit);
      if (gorulenImzalar[eslesenYemek.id] === imza) continue;

      const mevcut = harita[eslesenYemek.id];
      const yeniZaman =
        kayit.guncellenme_zamani ||
        kayit.guncellenme_tarihi ||
        kayit.olusturma_tarihi ||
        '';

      if (!mevcut || String(yeniZaman) >= String(mevcut.guncellenmeZamani)) {
        harita[eslesenYemek.id] = {
          yemekId: eslesenYemek.id,
          yemekBaslik: eslesenYemek.baslik || kayit.urun_adi || kayit.baslik || 'Ürün',
          subeAdi: kayit.sube_adi || 'Şube Tezgahı',
          subeStokAdedi: kayit.stok_adedi,
          imza,
          guncellenmeZamani: yeniZaman,
          mesaj: SUBE_STOK_UYARI_METNI,
        };
      }
    }

    return harita;
  }, [aktifMi, mutfakYemekleri, subeStoklari, gecerliMutfakIdler, gorulenImzalar]);

  const uyarilar = useMemo(
    () =>
      Object.values(uyariHaritasi).sort((a, b) =>
        String(b.guncellenmeZamani).localeCompare(String(a.guncellenmeZamani))
      ),
    [uyariHaritasi]
  );

  // Yeni şube stok girişi geldiğinde tek seferlik kısa bildirim sesi çal
  useEffect(() => {
    if (!aktifMi || uyarilar.length === 0) return;

    const yeniUyari = uyarilar.find(
      (u) => sesCalinanRef.current[u.yemekId] !== u.imza
    );
    if (!yeniUyari) {
      ilkYuklemeTamamRef.current = true;
      return;
    }

    const sonrakiSes = { ...sesCalinanRef.current };
    uyarilar.forEach((u) => {
      sonrakiSes[u.yemekId] = u.imza;
    });
    sesCalinanRef.current = sonrakiSes;
    sozlukKaydet(sesAnahtar, sonrakiSes);

    if (ilkYuklemeTamamRef.current && !kesintisizZilCaliyorMu()) {
      mutfakZiliCal(
        'Şube Stok Uyarısı',
        `${yeniUyari.yemekBaslik}: ${SUBE_STOK_UYARI_METNI}`,
        {
          sureSn: 3,
          kesintisiz: false,
          siparisId: `sube_stok:${yeniUyari.yemekId}:${yeniUyari.imza}`,
        }
      );
    }
    ilkYuklemeTamamRef.current = true;
  }, [aktifMi, uyarilar, sesAnahtar]);

  const uyariyiOnayla = useCallback(
    (yemekId: string) => {
      const uyari = uyariHaritasi[yemekId];
      if (!uyari) return;
      setGorulenImzalar((onceki) => {
        const guncel = { ...onceki, [yemekId]: uyari.imza };
        sozlukKaydet(gorulenAnahtar, guncel);
        return guncel;
      });
    },
    [uyariHaritasi, gorulenAnahtar]
  );

  const tumUyarilariOnayla = useCallback(() => {
    if (uyarilar.length === 0) return;
    setGorulenImzalar((onceki) => {
      const guncel = { ...onceki };
      uyarilar.forEach((u) => {
        guncel[u.yemekId] = u.imza;
      });
      sozlukKaydet(gorulenAnahtar, guncel);
      return guncel;
    });
  }, [uyarilar, gorulenAnahtar]);

  return {
    uyarilar,
    uyariHaritasi,
    uyariSayisi: uyarilar.length,
    uyariyiOnayla,
    tumUyarilariOnayla,
    yenile,
  };
}
