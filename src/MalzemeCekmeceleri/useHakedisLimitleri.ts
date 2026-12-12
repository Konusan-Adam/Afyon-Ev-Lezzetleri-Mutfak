import { useEffect, useState } from 'react';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import { belgeCanliDinle } from '@/src/veritabani/FirebaseKoleksiyonServisi';

export const VARSAYILAN_MUTFAK_ALT_LIMIT = 500;

export function mutfakAltLimitDegeriCoz(data: unknown): number {
  if (!data || typeof data !== 'object') {
    return VARSAYILAN_MUTFAK_ALT_LIMIT;
  }
  const ham = (data as Record<string, unknown>).mutfakAltLimit;
  if (ham === undefined || ham === null || ham === '') {
    return VARSAYILAN_MUTFAK_ALT_LIMIT;
  }
  const sayi = Number(ham);
  if (Number.isFinite(sayi) && sayi >= 0) {
    return sayi;
  }
  return VARSAYILAN_MUTFAK_ALT_LIMIT;
}

export function useHakedisLimitleri() {
  const [mutfakAltLimit, setMutfakAltLimit] = useState<number>(VARSAYILAN_MUTFAK_ALT_LIMIT);
  const [yukleniyor, setYukleniyor] = useState<boolean>(true);

  useEffect(() => {
    if (!canliFirebaseAktifMi()) {
      setMutfakAltLimit(VARSAYILAN_MUTFAK_ALT_LIMIT);
      setYukleniyor(false);
      return;
    }

    let aktif = true;
    const abonelikDurdur = belgeCanliDinle<Record<string, unknown>>(
      'genel_ayarlar',
      'hakedis_limitleri',
      (veri) => {
        if (!aktif) return;
        if (veri) {
          setMutfakAltLimit(mutfakAltLimitDegeriCoz(veri));
        } else {
          setMutfakAltLimit(VARSAYILAN_MUTFAK_ALT_LIMIT);
        }
        setYukleniyor(false);
      }
    );

    return () => {
      aktif = false;
      abonelikDurdur();
    };
  }, []);

  return { mutfakAltLimit, yukleniyor };
}
