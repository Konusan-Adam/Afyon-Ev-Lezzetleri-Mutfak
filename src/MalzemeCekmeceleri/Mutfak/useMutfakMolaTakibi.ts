import { useEffect, useRef, useState } from 'react';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import { belgeKaydet } from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { mutfakZiliCal, mutfakZiliDurdur } from './MutfakZilServisi';
import { androidZilSustur } from './AndroidKopruServisi';
import { mutfakSesliAnonsYap } from './MutfakSesliAsistanServisi';
import { sekmeAlarmiBaslat, sekmeAlarmiDurdur } from '@/src/MalzemeCekmeceleri/SekmeAlarmi';

function sureFormatla(kalanMs: number): string {
  const toplamSn = Math.max(0, Math.ceil(kalanMs / 1000));
  const saat = Math.floor(toplamSn / 3600);
  const dk = Math.floor((toplamSn % 3600) / 60);
  const sn = toplamSn % 60;
  const iki = (n: number) => String(n).padStart(2, '0');
  return saat > 0 ? `${iki(saat)}:${iki(dk)}:${iki(sn)}` : `${iki(dk)}:${iki(sn)}`;
}

interface MutfakMolaTakibiSecenekleri {
  aktifMi: boolean;
  mutfakId: string;
  mutfakKaydi: any;
  onDukkanAcildi: () => void;
}

export function useMutfakMolaTakibi({
  aktifMi,
  mutfakId,
  mutfakKaydi,
  onDukkanAcildi,
}: MutfakMolaTakibiSecenekleri) {
  const [molaBitisAlarmiAcik, setMolaBitisAlarmiAcik] = useState(false);
  const [molaBitisSaatiMetni, setMolaBitisSaatiMetni] = useState('');
  const [kalanSureMetni, setKalanSureMetni] = useState<string>('');
  const tetiklenenBitisIsoRef = useRef<string | null>(null);
  const islemdeRef = useRef(false);

  const alarmiSustur = () => {
    mutfakZiliDurdur();
    sekmeAlarmiDurdur();
    androidZilSustur();
    setMolaBitisAlarmiAcik(false);
  };

  useEffect(() => {
    const moladaMi = mutfakKaydi?.mola_durumu === true;
    const bitisIso =
      typeof mutfakKaydi?.mola_bitis_zamani === 'string' ? mutfakKaydi.mola_bitis_zamani : '';

    if (!aktifMi || !moladaMi || !bitisIso) {
      setKalanSureMetni('');
      return;
    }

    const bitisMs = Date.parse(bitisIso);
    if (!Number.isFinite(bitisMs)) {
      setKalanSureMetni('');
      return;
    }

    const kontrolEt = async () => {
      const kalanMs = bitisMs - Date.now();
      if (kalanMs > 0) {
        setKalanSureMetni(sureFormatla(kalanMs));
        return;
      }

      setKalanSureMetni('00:00');
      if (tetiklenenBitisIsoRef.current === bitisIso || islemdeRef.current) return;
      tetiklenenBitisIsoRef.current = bitisIso;
      islemdeRef.current = true;

      try {
        const hedefId = mutfakKaydi?.id || mutfakKaydi?.kimlik || mutfakId;
        if (canliFirebaseAktifMi() && hedefId && hedefId !== 'yonetici_patron_01') {
          await belgeKaydet('mutfaklar', hedefId, {
            mola_durumu: false,
            mola_bitis_zamani: null,
            acik_mi: true,
          });
        }
        onDukkanAcildi();
      } catch (hata) {
        console.warn('Otomatik mola bitiş güncelleme hatası:', hata);
      } finally {
        islemdeRef.current = false;
      }

      setMolaBitisSaatiMetni(
        new Date(bitisMs).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
      );
      setMolaBitisAlarmiAcik(true);

      mutfakZiliCal(
        'Mola Süresi Doldu — Dükkan Açıldı!',
        'Mola süreniz tamamlandı ve mutfağınız otomatik olarak siparişe açıldı. Alarmı durdurmak için dokunun.',
        { kesintisiz: true }
      );
      sekmeAlarmiBaslat('MOLA BİTTİ — DÜKKAN OTOMATİK AÇILDI!');
      mutfakSesliAnonsYap(
        'Dikkat! Mola süreniz doldu, mutfağınız otomatik olarak siparişe açıldı!',
        { anindaKonus: true, gongCal: true }
      );
    };

    kontrolEt();
    const zamanlayici = setInterval(kontrolEt, 1000);
    const odakKontrol = () => {
      if (document.visibilityState === 'visible') kontrolEt();
    };
    window.addEventListener('focus', kontrolEt);
    document.addEventListener('visibilitychange', odakKontrol);

    return () => {
      clearInterval(zamanlayici);
      window.removeEventListener('focus', kontrolEt);
      document.removeEventListener('visibilitychange', odakKontrol);
    };
  }, [
    aktifMi,
    mutfakId,
    mutfakKaydi?.id,
    mutfakKaydi?.kimlik,
    mutfakKaydi?.mola_durumu,
    mutfakKaydi?.mola_bitis_zamani,
  ]);

  return {
    molaBitisAlarmiAcik,
    molaBitisSaatiMetni,
    kalanSureMetni,
    alarmiSustur,
  };
}
