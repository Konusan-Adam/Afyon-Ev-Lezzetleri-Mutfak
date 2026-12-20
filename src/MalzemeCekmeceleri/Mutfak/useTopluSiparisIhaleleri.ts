import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  TopluSiparisPayDurumu,
  TopluSiparisPayiTipi,
  TopluSiparisTalebiTipi,
} from '@/src/veritabani/VeriTipleri';
import {
  mariadbDegisiklikDinle,
  mariadbMutfakTopluPaylariGetir,
  mariadbTopluPayDurumGuncelle,
  mariadbTopluSiparisPayAl,
  mariadbTopluSiparisTalepleriGetir,
} from '@/src/veritabani/MariaDBApiServisi';
import { mutfakUcBelgeOnayliMi } from '@/src/MalzemeCekmeceleri/MutfakYonetimi/BelgelerVeIzinler';
import {
  ihaleSusturulduMu,
  susturulanIhaleleriYukle,
  topluIhaleAlarmiCal,
  topluIhaleAlarmiSustur,
} from './topluIhaleAlarmYardimcisi';

interface UseTopluSiparisIhaleleriSecenekler {
  aktifMi?: boolean;
  ekMutfakKimlikleri?: string[];
}

export function useTopluSiparisIhaleleri(
  mutfakId: string,
  mutfakAdi: string,
  mutfakKaydi?: any,
  secenekler: UseTopluSiparisIhaleleriSecenekler = {}
) {
  const { aktifMi = true, ekMutfakKimlikleri } = secenekler;
  const ekKimlikAnahtari = (ekMutfakKimlikleri || []).filter(Boolean).join('|');

  const [acikIhaleler, setAcikIhaleler] = useState<TopluSiparisTalebiTipi[]>([]);
  const [ustlenilenPaylar, setUstlenilenPaylar] = useState<TopluSiparisPayiTipi[]>([]);
  const [yukleniyor, setYukleniyor] = useState<boolean>(true);
  const [yenileniyor, setYenileniyor] = useState<boolean>(false);
  const [islemdekiTalepId, setIslemdekiTalepId] = useState<string | null>(null);
  const [islemdekiPayId, setIslemdekiPayId] = useState<string | null>(null);
  const [sonHata, setSonHata] = useState<string | null>(null);
  const [yeniIhaleUyarisi, setYeniIhaleUyarisi] = useState<TopluSiparisTalebiTipi | null>(null);

  const bilinenIhaleIdleriRef = useRef<Set<string>>(new Set());
  const susturulanIhaleIdleriRef = useRef<Set<string>>(susturulanIhaleleriYukle());
  const aktifUyariIhaleIdRef = useRef<string | null>(null);
  const ilkYuklemeRef = useRef<boolean>(true);

  const gecerliKimlikler = useMemo(() => {
    const ekler = ekKimlikAnahtari ? ekKimlikAnahtari.split('|') : [];
    return Array.from(new Set([mutfakId, ...ekler].filter(Boolean) as string[]));
  }, [mutfakId, ekKimlikAnahtari]);

  const ucBelgeTamOnayliMi = useMemo(
    () => mutfakUcBelgeOnayliMi(mutfakKaydi),
    [mutfakKaydi]
  );

  const ihaleUyarisiKapat = useCallback(() => {
    const susturulanId = aktifUyariIhaleIdRef.current;
    aktifUyariIhaleIdRef.current = null;
    setYeniIhaleUyarisi(null);
    topluIhaleAlarmiSustur(susturulanIhaleIdleriRef.current, susturulanId);
  }, []);

  const verileriGetir = useCallback(
    async (sessiz = false) => {
      if (!aktifMi || !mutfakId) {
        setYukleniyor(false);
        return;
      }
      if (!sessiz) setYenileniyor(true);
      try {
        const [ihaleListesi, payListesi] = await Promise.all([
          mariadbTopluSiparisTalepleriGetir(),
          mariadbMutfakTopluPaylariGetir(gecerliKimlikler),
        ]);

        const siraliIhaleler = [...ihaleListesi].sort((a, b) =>
          String(a.teslim_tarihi || '').localeCompare(String(b.teslim_tarihi || ''))
        );
        const siraliPaylar = [...payListesi].sort((a, b) =>
          String(b.olusturma_tarihi || b.id).localeCompare(String(a.olusturma_tarihi || a.id))
        );

        setAcikIhaleler(siraliIhaleler);
        setUstlenilenPaylar(siraliPaylar);

        const ustlenilenTalepIdleri = new Set(siraliPaylar.map((p) => p.talep_id));
        const yeniGelenIhaleler = siraliIhaleler.filter((ihale) => {
          if (ilkYuklemeRef.current) {
            bilinenIhaleIdleriRef.current.add(ihale.id);
          } else if (bilinenIhaleIdleriRef.current.has(ihale.id)) {
            return false;
          } else {
            bilinenIhaleIdleriRef.current.add(ihale.id);
          }
          if (ustlenilenTalepIdleri.has(ihale.id)) return false;
          return !ihaleSusturulduMu(susturulanIhaleIdleriRef.current, ihale.id);
        });

        ilkYuklemeRef.current = false;

        if (yeniGelenIhaleler.length > 0) {
          const hedefIhale = yeniGelenIhaleler[0];
          aktifUyariIhaleIdRef.current = hedefIhale.id;
          setYeniIhaleUyarisi(hedefIhale);
          topluIhaleAlarmiCal(hedefIhale);
        } else if (aktifUyariIhaleIdRef.current) {
          const halaAcikMi = siraliIhaleler.some(
            (x) => x.id === aktifUyariIhaleIdRef.current
          );
          if (!halaAcikMi) {
            ihaleUyarisiKapat();
          }
        }
      } catch {
        // Ağ hatası sessizce tutulur, mevcut liste korunur
      } finally {
        setYukleniyor(false);
        setYenileniyor(false);
      }
    },
    [aktifMi, mutfakId, gecerliKimlikler, ihaleUyarisiKapat]
  );

  useEffect(() => {
    bilinenIhaleIdleriRef.current = new Set();
    ilkYuklemeRef.current = true;

    if (!aktifMi || !mutfakId) {
      ihaleUyarisiKapat();
      setYukleniyor(false);
      return;
    }

    void verileriGetir(true);

    const zamanlayici = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      void verileriGetir(true);
    }, 5000);

    const talepAbonelik = mariadbDegisiklikDinle('toplu_siparis_talepleri', () => {
      void verileriGetir(true);
    });
    const payAbonelik = mariadbDegisiklikDinle('toplu_siparis_paylari', () => {
      void verileriGetir(true);
    });

    return () => {
      window.clearInterval(zamanlayici);
      talepAbonelik();
      payAbonelik();
    };
  }, [aktifMi, mutfakId, verileriGetir, ihaleUyarisiKapat]);

  const payKilitle = useCallback(
    async (
      talepId: string,
      alinanMiktar: number,
      standartOnaylandiMi: boolean
    ): Promise<{ basarili: boolean; mesaj: string }> => {
      setSonHata(null);

      if (!ucBelgeTamOnayliMi) {
        const mesaj =
          'Toplu sipariş ihalesinden pay alabilmek için Hijyen, Esnaf Muafiyeti ve Gıda Kayıt belgelerinizin tamamı onaylı olmalıdır.';
        setSonHata(mesaj);
        return { basarili: false, mesaj };
      }

      if (!standartOnaylandiMi) {
        const mesaj =
          'Lütfen "Standart gramaj ve tek tip ambalaj şartını kabul ediyorum" onay kutusunu işaretleyin.';
        setSonHata(mesaj);
        return { basarili: false, mesaj };
      }

      const temizMiktar = Math.floor(Number(alinanMiktar) || 0);
      if (temizMiktar <= 0) {
        const mesaj = 'Lütfen geçerli bir miktar girin.';
        setSonHata(mesaj);
        return { basarili: false, mesaj };
      }

      setIslemdekiTalepId(talepId);
      try {
        const sonuc = await mariadbTopluSiparisPayAl({
          talep_id: talepId,
          mutfak_id: mutfakId,
          mutfak_adi: mutfakAdi,
          alinan_miktar: temizMiktar,
          standart_onaylandi_mi: true,
        });

        if (sonuc.basarili) {
          topluIhaleAlarmiSustur(susturulanIhaleIdleriRef.current, talepId);
          if (aktifUyariIhaleIdRef.current === talepId) {
            aktifUyariIhaleIdRef.current = null;
            setYeniIhaleUyarisi(null);
          }
          await verileriGetir(true);
          return {
            basarili: true,
            mesaj: sonuc.mesaj || 'Pay başarıyla kilitlendi ve iş listenize eklendi.',
          };
        }
        const hataMesaji = sonuc.mesaj || 'Pay kilitlenemedi.';
        setSonHata(hataMesaji);
        return { basarili: false, mesaj: hataMesaji };
      } finally {
        setIslemdekiTalepId(null);
      }
    },
    [ucBelgeTamOnayliMi, mutfakId, mutfakAdi, verileriGetir]
  );

  const payDurumuGuncelle = useCallback(
    async (
      payId: string,
      yeniDurum: TopluSiparisPayDurumu
    ): Promise<{ basarili: boolean; mesaj?: string }> => {
      setSonHata(null);
      setIslemdekiPayId(payId);
      try {
        const sonuc = await mariadbTopluPayDurumGuncelle(payId, yeniDurum);
        if (sonuc.basarili) {
          await verileriGetir(true);
          return { basarili: true };
        }
        const hataMesaji = sonuc.mesaj || 'Durum güncellenemedi.';
        setSonHata(hataMesaji);
        return { basarili: false, mesaj: hataMesaji };
      } finally {
        setIslemdekiPayId(null);
      }
    },
    [verileriGetir]
  );

  const ozet = useMemo(() => {
    let bekleyenHakedis = 0;
    let tamamlananHakedis = 0;
    let aktifPaySayisi = 0;

    ustlenilenPaylar.forEach((pay) => {
      const tutar = Number(pay.hakedis_tutari || pay.toplam_tutar || 0);
      if (pay.durum === 'teslim_edildi') {
        tamamlananHakedis += tutar;
      } else {
        bekleyenHakedis += tutar;
        aktifPaySayisi += 1;
      }
    });

    return {
      acikIhaleSayisi: acikIhaleler.length,
      aktifPaySayisi,
      toplamPaySayisi: ustlenilenPaylar.length,
      bekleyenHakedis: Math.round(bekleyenHakedis * 100) / 100,
      tamamlananHakedis: Math.round(tamamlananHakedis * 100) / 100,
    };
  }, [acikIhaleler, ustlenilenPaylar]);

  return {
    acikIhaleler,
    ustlenilenPaylar,
    ucBelgeTamOnayliMi,
    yukleniyor,
    yenileniyor,
    islemdekiTalepId,
    islemdekiPayId,
    sonHata,
    yeniIhaleUyarisi,
    ihaleUyarisiKapat,
    ozet,
    verileriYenile: () => verileriGetir(false),
    payKilitle,
    payDurumuGuncelle,
  };
}
