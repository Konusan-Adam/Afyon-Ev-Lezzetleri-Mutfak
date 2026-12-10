import { useState, useEffect } from 'react';
import { KomisyonAyarTipi } from '@/src/veritabani/VeriTipleri';
import { koleksiyonGetir } from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import {
  komisyonHesapla as servisKomisyonHesapla,
  mutfakFinansKuraliCoz,
} from './komisyonServisi';

const KOMISYON_ONBELLEK_SURESI_MS = 5 * 60 * 1000;
let komisyonOnbellek: { veriler: KomisyonAyarTipi[]; zaman: number } | null = null;
let devamEdenKomisyonIstegi: Promise<KomisyonAyarTipi[]> | null = null;

async function komisyonAyarlariniGetir(): Promise<KomisyonAyarTipi[]> {
  const simdi = Date.now();
  if (komisyonOnbellek && simdi - komisyonOnbellek.zaman < KOMISYON_ONBELLEK_SURESI_MS) {
    return komisyonOnbellek.veriler;
  }
  if (devamEdenKomisyonIstegi) {
    return devamEdenKomisyonIstegi;
  }
  const istek = koleksiyonGetir<KomisyonAyarTipi>('komisyon_ayarlari', 50)
    .then((liste) => {
      komisyonOnbellek = { veriler: liste || [], zaman: Date.now() };
      return komisyonOnbellek.veriler;
    })
    .finally(() => {
      devamEdenKomisyonIstegi = null;
    });
  devamEdenKomisyonIstegi = istek;
  return istek;
}

export const useKomisyonYonetimi = () => {
  const [ayarlar, setAyarlar] = useState<KomisyonAyarTipi[]>(() => komisyonOnbellek?.veriler || []);

  useEffect(() => {
    let aktif = true;
    if (canliFirebaseAktifMi()) {
      komisyonAyarlariniGetir()
        .then((guncel) => {
          if (aktif) setAyarlar(guncel);
        })
        .catch(() => {});
    }
    return () => {
      aktif = false;
    };
  }, []);

  const komisyonHesapla = (
    mutfakId: string,
    toplamTutar: number,
    mutfakKaydi?: any
  ) => {
    return servisKomisyonHesapla(toplamTutar, ayarlar, mutfakId, mutfakKaydi);
  };

  const finansKuraliGetir = (
    mutfakId: string,
    mutfakKaydi?: any,
    ekKimlikler: string[] = []
  ) => {
    return mutfakFinansKuraliCoz(ayarlar, mutfakId, mutfakKaydi, ekKimlikler);
  };

  return { ayarlar, komisyonHesapla, finansKuraliGetir };
};
