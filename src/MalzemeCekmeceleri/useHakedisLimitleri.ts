import { useEffect, useState } from 'react';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import { canliFirebaseAktifMi, firebaseVeritabani } from '@/src/veritabani/FirebaseIstemcisi';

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
    const belgeRef = doc(firebaseVeritabani, 'genel_ayarlar', 'hakedis_limitleri');

    getDoc(belgeRef)
      .then((snap) => {
        if (!aktif) return;
        if (snap.exists()) {
          setMutfakAltLimit(mutfakAltLimitDegeriCoz(snap.data()));
        } else {
          setMutfakAltLimit(VARSAYILAN_MUTFAK_ALT_LIMIT);
        }
        setYukleniyor(false);
      })
      .catch((hata) => {
        console.warn('Hakediş limitleri başlangıç okuma hatası:', hata);
        if (aktif) setYukleniyor(false);
      });

    const abonelikDurdur = onSnapshot(
      belgeRef,
      (snap) => {
        if (!aktif) return;
        if (snap.exists()) {
          setMutfakAltLimit(mutfakAltLimitDegeriCoz(snap.data()));
        } else {
          setMutfakAltLimit(VARSAYILAN_MUTFAK_ALT_LIMIT);
        }
        setYukleniyor(false);
      },
      (hata) => {
        console.warn('Hakediş limitleri canlı dinleme hatası:', hata);
        if (aktif) setYukleniyor(false);
      }
    );

    return () => {
      aktif = false;
      abonelikDurdur();
    };
  }, []);

  return { mutfakAltLimit, yukleniyor };
}
