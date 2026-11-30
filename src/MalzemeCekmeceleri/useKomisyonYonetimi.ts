import { useState, useEffect } from 'react';
import { KomisyonAyarTipi } from '@/src/veritabani/VeriTipleri';
import { koleksiyonuCanliDinle } from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import {
  komisyonHesapla as servisKomisyonHesapla,
  mutfakFinansKuraliCoz,
} from './komisyonServisi';

export const useKomisyonYonetimi = () => {
  const [ayarlar, setAyarlar] = useState<KomisyonAyarTipi[]>([]);

  useEffect(() => {
    if (canliFirebaseAktifMi()) {
      return koleksiyonuCanliDinle<KomisyonAyarTipi>('komisyon_ayarlari', (guncel) => {
        setAyarlar(guncel);
      });
    }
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
