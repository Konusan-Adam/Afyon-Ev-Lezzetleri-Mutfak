import { useCallback, useEffect, useMemo, useState } from 'react';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import { belgeCanliDinle } from '@/src/veritabani/FirebaseKoleksiyonServisi';
import {
  YemekAboneligiAyarlari,
  YemekAbonelikProgrami,
  abonelikDurumGuncelle,
  abonelikProgramlariniGetir,
  gunlukUretimTakvimiOlustur,
} from './yemekAboneligiServisi';

interface UseMutfakAbonelikleriSecenekler {
  aktifMi?: boolean;
}

export function useMutfakAbonelikleri(
  mutfakId: string,
  secenekler: UseMutfakAbonelikleriSecenekler = {}
) {
  const { aktifMi = true } = secenekler;

  const [modulAyarlari, setModulAyarlari] = useState<YemekAboneligiAyarlari | null>(null);
  const [programlar, setProgramlar] = useState<YemekAbonelikProgrami[]>([]);
  const [yukleniyor, setYukleniyor] = useState<boolean>(true);
  const [yenileniyor, setYenileniyor] = useState<boolean>(false);
  const [islemdekiProgramId, setIslemdekiProgramId] = useState<string | null>(null);
  const [hataMesaji, setHataMesaji] = useState<string | null>(null);

  useEffect(() => {
    if (!canliFirebaseAktifMi()) return;
    const durdur = belgeCanliDinle<YemekAboneligiAyarlari>(
      'genel_ayarlar',
      'yemek_aboneligi_ayarlari',
      (kayit) => {
        setModulAyarlari(kayit || null);
      }
    );
    return () => durdur();
  }, []);

  const modulAktifMi = useMemo(() => {
    if (!modulAyarlari || modulAyarlari.aktif_mi === undefined) return true;
    const d = modulAyarlari.aktif_mi;
    return !(d === false || d === 0 || d === '0' || d === 'false');
  }, [modulAyarlari]);

  const listeyiYenile = useCallback(
    async (sessiz = false) => {
      if (!aktifMi || !mutfakId) {
        setYukleniyor(false);
        return;
      }
      if (!sessiz) setYenileniyor(true);

      const sonuc = await abonelikProgramlariniGetir(mutfakId);
      if (sonuc.basarili) {
        setProgramlar(sonuc.programlar);
        setHataMesaji(null);
      } else if (!sessiz) {
        setHataMesaji(sonuc.hata || 'Abonelik programları yüklenemedi.');
      }

      setYukleniyor(false);
      setYenileniyor(false);
    },
    [aktifMi, mutfakId]
  );

  useEffect(() => {
    void listeyiYenile(false);
    if (!aktifMi || !mutfakId) return;

    const zamanlayici = setInterval(() => {
      void listeyiYenile(true);
    }, 20_000);

    return () => clearInterval(zamanlayici);
  }, [aktifMi, mutfakId, listeyiYenile]);

  const onayBekleyenler = useMemo(
    () => programlar.filter((p) => p.durum === 'mutfak_onayi_bekliyor'),
    [programlar]
  );

  const odemeBekleyenler = useMemo(
    () => programlar.filter((p) => p.durum === 'odeme_bekliyor'),
    [programlar]
  );

  const aktifProgramlar = useMemo(
    () => programlar.filter((p) => p.durum === 'aktif'),
    [programlar]
  );

  const uretimTakvimi = useMemo(
    () => gunlukUretimTakvimiOlustur(aktifProgramlar),
    [aktifProgramlar]
  );

  const programOnayla = useCallback(
    async (programId: string, mutfakNotu?: string) => {
      setIslemdekiProgramId(programId);
      const sonuc = await abonelikDurumGuncelle({
        program_id: programId,
        durum: 'odeme_bekliyor',
        mutfak_notu: mutfakNotu,
      });
      if (sonuc.basarili) {
        await listeyiYenile(true);
      }
      setIslemdekiProgramId(null);
      return sonuc;
    },
    [listeyiYenile]
  );

  const programReddet = useCallback(
    async (programId: string, redGerekcesi: string) => {
      const temizGerekce = redGerekcesi.trim();
      if (!temizGerekce) {
        return { basarili: false, mesaj: 'Lütfen reddetme gerekçesini yazınız.' };
      }
      setIslemdekiProgramId(programId);
      const sonuc = await abonelikDurumGuncelle({
        program_id: programId,
        durum: 'reddedildi',
        mutfak_notu: temizGerekce,
      });
      if (sonuc.basarili) {
        await listeyiYenile(true);
      }
      setIslemdekiProgramId(null);
      return sonuc;
    },
    [listeyiYenile]
  );

  return {
    modulAktifMi,
    modulKapatmaMesaji:
      modulAyarlari?.mesaj || 'Yemek Aboneliği modülü yönetim tarafından geçici olarak kapatıldı.',
    programlar,
    onayBekleyenler,
    odemeBekleyenler,
    aktifProgramlar,
    uretimTakvimi,
    yukleniyor,
    yenileniyor,
    islemdekiProgramId,
    hataMesaji,
    listeyiYenile: () => listeyiYenile(false),
    programOnayla,
    programReddet,
  };
}

export type AbonelikYonetimiSonucu = ReturnType<typeof useMutfakAbonelikleri>;
