import React from 'react';
import { useSistemDurumu } from '@/src/MalzemeCekmeceleri/sistemDurumuServisi';
import { BakimEkrani } from './BakimEkrani';

interface BakimModuBekcisiProps {
  children: React.ReactNode;
}

export const BakimModuBekcisi: React.FC<BakimModuBekcisiProps> = ({ children }) => {
  const { durum, bakimAktifMi, yukleniyor, yenidenKontrolEt } = useSistemDurumu();

  if (bakimAktifMi) {
    return (
      <BakimEkrani
        baslik={durum?.baslik}
        mesaj={durum?.mesaj}
        tahminiSure={durum?.tahmini_sure}
        kontrolEdiliyor={yukleniyor}
        onYenidenDene={() => {
          void yenidenKontrolEt();
        }}
      />
    );
  }

  return <>{children}</>;
};
