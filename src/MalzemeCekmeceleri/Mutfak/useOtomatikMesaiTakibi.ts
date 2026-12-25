import { useEffect, useRef } from 'react';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import { belgeKaydet } from '@/src/veritabani/FirebaseKoleksiyonServisi';
import {
  calismaSaatleriniCoze,
  mesaiSaatleriIcindeMi,
} from './calismaSaatleriYardimcisi';

interface UseOtomatikMesaiTakibiAyarlar {
  mutfakId: string;
  mutfakKaydi: any;
  mutfakAcik: boolean;
  satisKilitliMi: boolean;
  otomatikAktifMi: boolean;
  manuelDurumDegisimiSonZamanRef: React.MutableRefObject<number>;
  onYerelDurumGuncelle: (yeniAcikMi: boolean) => void;
}

export function useOtomatikMesaiTakibi({
  mutfakId,
  mutfakKaydi,
  mutfakAcik,
  satisKilitliMi,
  otomatikAktifMi,
  manuelDurumDegisimiSonZamanRef,
  onYerelDurumGuncelle,
}: UseOtomatikMesaiTakibiAyarlar): void {
  const sonIslemZamaniRef = useRef<number>(0);

  useEffect(() => {
    if (!otomatikAktifMi || satisKilitliMi || !mutfakId || mutfakId === 'yonetici_patron_01') {
      return;
    }
    if (mutfakKaydi?.mola_durumu === true) return;
    if (!calismaSaatleriniCoze(mutfakKaydi?.calisma_saatleri)) return;

    const kontrolEt = async () => {
      const simdiMs = Date.now();
      // Son manuel anahtar değişiminin üzerinden 2 saat geçmeden kullanıcı kararına müdahale etme
      if (simdiMs - manuelDurumDegisimiSonZamanRef.current < 2 * 60 * 60 * 1000) {
        return;
      }
      if (simdiMs - sonIslemZamaniRef.current < 55_000) {
        return;
      }

      const mesaiIcinde = mesaiSaatleriIcindeMi(mutfakKaydi?.calisma_saatleri);
      const hedefId = mutfakKaydi?.id || mutfakKaydi?.kimlik || mutfakId;

      if (!mesaiIcinde && mutfakAcik) {
        sonIslemZamaniRef.current = simdiMs;
        onYerelDurumGuncelle(false);
        if (canliFirebaseAktifMi()) {
          await belgeKaydet('mutfaklar', hedefId, {
            acik_mi: false,
            otomatik_kapandi_mi: true,
            son_otomatik_islem: new Date().toISOString(),
          }).catch(() => {});
        }
      } else if (mesaiIcinde && !mutfakAcik && mutfakKaydi?.otomatik_kapandi_mi === true) {
        sonIslemZamaniRef.current = simdiMs;
        onYerelDurumGuncelle(true);
        if (canliFirebaseAktifMi()) {
          await belgeKaydet('mutfaklar', hedefId, {
            acik_mi: true,
            otomatik_kapandi_mi: false,
            son_otomatik_islem: new Date().toISOString(),
          }).catch(() => {});
        }
      }
    };

    void kontrolEt();
    const zamanlayici = setInterval(() => {
      void kontrolEt();
    }, 60_000);

    return () => clearInterval(zamanlayici);
  }, [
    otomatikAktifMi,
    satisKilitliMi,
    mutfakId,
    mutfakAcik,
    mutfakKaydi?.id,
    mutfakKaydi?.kimlik,
    mutfakKaydi?.calisma_saatleri,
    mutfakKaydi?.mola_durumu,
    mutfakKaydi?.otomatik_kapandi_mi,
    manuelDurumDegisimiSonZamanRef,
    onYerelDurumGuncelle,
  ]);
}
