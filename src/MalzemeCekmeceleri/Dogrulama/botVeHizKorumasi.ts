import { useEffect, useState, useCallback } from 'react';

export type FormKorumaAnahtari =
  | 'mutfak_giris'
  | 'mutfak_kayit'
  | 'sifre_soru_getir'
  | 'sifre_sifirla';

export const DENEME_PENCERESI_MS = 60_000;
export const MAKS_DENEME_HAKKI = 5;
export const KILIT_BEKLEME_MS = 60_000;
export const MIN_FORM_SURESI_MS = 1000;

const DEPOLAMA_ONEKI = 'afyon_form_koruma_v1_';

interface KorumaKaydi {
  denemeler: number[];
  kilitBitisZamani: number;
}

export interface KilitDurumu {
  kilitliMi: boolean;
  kalanSaniye: number;
  denemeSayisi: number;
  kalanHak: number;
}

export interface GuvenlikKontrolSonucu {
  izinVerildi: boolean;
  sebep?: 'kilitli' | 'bot_tuzagi' | 'cok_hizli';
  kalanSaniye: number;
  mesaj?: string;
}

const bellekDeposu = new Map<FormKorumaAnahtari, KorumaKaydi>();

function kayitOku(anahtar: FormKorumaAnahtari): KorumaKaydi {
  const simdi = Date.now();
  let kayit: KorumaKaydi | undefined = bellekDeposu.get(anahtar);

  if (!kayit && typeof localStorage !== 'undefined') {
    try {
      const ham = localStorage.getItem(`${DEPOLAMA_ONEKI}${anahtar}`);
      if (ham) {
        const parsed = JSON.parse(ham);
        if (parsed && Array.isArray(parsed.denemeler)) {
          kayit = {
            denemeler: parsed.denemeler.filter((z: unknown) => typeof z === 'number'),
            kilitBitisZamani: Number(parsed.kilitBitisZamani) || 0,
          };
        }
      }
    } catch {
      // Depolama okunamazsa bellekten devam et
    }
  }

  const gecerliDenemeler = (kayit?.denemeler || []).filter(
    (zaman) => simdi - zaman < DENEME_PENCERESI_MS
  );
  const gecerliKilit =
    kayit && kayit.kilitBitisZamani > simdi ? kayit.kilitBitisZamani : 0;

  return {
    denemeler: gecerliDenemeler,
    kilitBitisZamani: gecerliKilit,
  };
}

function kayitYaz(anahtar: FormKorumaAnahtari, kayit: KorumaKaydi): void {
  bellekDeposu.set(anahtar, kayit);
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(`${DEPOLAMA_ONEKI}${anahtar}`, JSON.stringify(kayit));
    } catch {
      // Depolama yazma hatası sessizce geçilir
    }
  }
}

export function kilitDurumunuGetir(anahtar: FormKorumaAnahtari): KilitDurumu {
  const simdi = Date.now();
  const kayit = kayitOku(anahtar);
  const kilitliMi = kayit.kilitBitisZamani > simdi;
  const kalanSaniye = kilitliMi
    ? Math.max(1, Math.ceil((kayit.kilitBitisZamani - simdi) / 1000))
    : 0;

  return {
    kilitliMi,
    kalanSaniye,
    denemeSayisi: kayit.denemeler.length,
    kalanHak: kilitliMi ? 0 : Math.max(0, MAKS_DENEME_HAKKI - kayit.denemeler.length),
  };
}

export function denemeKaydiEkle(anahtar: FormKorumaAnahtari): KilitDurumu {
  const simdi = Date.now();
  const mevcut = kayitOku(anahtar);

  if (mevcut.kilitBitisZamani > simdi) {
    return kilitDurumunuGetir(anahtar);
  }

  const yeniDenemeler = [...mevcut.denemeler, simdi];
  const yeniKilitBitis =
    yeniDenemeler.length >= MAKS_DENEME_HAKKI ? simdi + KILIT_BEKLEME_MS : 0;

  kayitYaz(anahtar, {
    denemeler: yeniKilitBitis > 0 ? [] : yeniDenemeler,
    kilitBitisZamani: yeniKilitBitis,
  });

  return kilitDurumunuGetir(anahtar);
}

export function denemeKaydiniSifirla(anahtar: FormKorumaAnahtari): void {
  bellekDeposu.delete(anahtar);
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.removeItem(`${DEPOLAMA_ONEKI}${anahtar}`);
    } catch {
      // Depolama silme hatası sessizce geçilir
    }
  }
}

export function formGuvenlikKontrolu(param: {
  anahtar: FormKorumaAnahtari;
  tuzakDegeri: string;
  formAcilisZamani: number;
  sonGonderimZamani?: number;
}): GuvenlikKontrolSonucu {
  const durum = kilitDurumunuGetir(param.anahtar);
  if (durum.kilitliMi) {
    return {
      izinVerildi: false,
      sebep: 'kilitli',
      kalanSaniye: durum.kalanSaniye,
      mesaj: `Çok fazla tekrarlı veya hatalı deneme yapıldı. Güvenlik nedeniyle ${durum.kalanSaniye} saniye bekleyiniz.`,
    };
  }

  if (param.tuzakDegeri.trim() !== '') {
    const yeniDurum = denemeKaydiEkle(param.anahtar);
    return {
      izinVerildi: false,
      sebep: 'bot_tuzagi',
      kalanSaniye: yeniDurum.kalanSaniye,
      mesaj: 'Güvenlik doğrulaması başarısız oldu. Lütfen formu yenileyip tekrar deneyiniz.',
    };
  }

  const simdi = Date.now();
  const acilistanBeri = simdi - param.formAcilisZamani;
  const sonGonderimdenBeri = param.sonGonderimZamani
    ? simdi - param.sonGonderimZamani
    : Infinity;

  if (acilistanBeri < MIN_FORM_SURESI_MS || sonGonderimdenBeri < MIN_FORM_SURESI_MS) {
    const yeniDurum = denemeKaydiEkle(param.anahtar);
    return {
      izinVerildi: false,
      sebep: 'cok_hizli',
      kalanSaniye: yeniDurum.kalanSaniye,
      mesaj: yeniDurum.kilitliMi
        ? `Çok hızlı ve tekrarlı gönderim algılandı. ${yeniDurum.kalanSaniye} saniye bekleyiniz.`
        : 'Çok hızlı gönderim algılandı. Lütfen bilgilerinizi kontrol edip 1 saniye sonra tekrar deneyiniz.',
    };
  }

  return {
    izinVerildi: true,
    kalanSaniye: 0,
  };
}

export function useFormKilitSayaci(anahtar: FormKorumaAnahtari) {
  const [durum, setDurum] = useState<KilitDurumu>(() => kilitDurumunuGetir(anahtar));

  const durumuYenile = useCallback(() => {
    setDurum(kilitDurumunuGetir(anahtar));
  }, [anahtar]);

  useEffect(() => {
    durumuYenile();
  }, [durumuYenile]);

  useEffect(() => {
    if (!durum.kilitliMi) return;
    const zamanlayici = setInterval(() => {
      const guncel = kilitDurumunuGetir(anahtar);
      setDurum(guncel);
    }, 1000);
    return () => clearInterval(zamanlayici);
  }, [anahtar, durum.kilitliMi]);

  return {
    ...durum,
    durumuYenile,
  };
}
