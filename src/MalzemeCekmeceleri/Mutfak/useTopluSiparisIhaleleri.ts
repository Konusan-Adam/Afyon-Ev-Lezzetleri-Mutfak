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
  mariadbTopluSiparisTalepleriDetayliGetir,
} from '@/src/veritabani/MariaDBApiServisi';
import { mutfakYasalBelgeOzetiGetir } from '@/src/MalzemeCekmeceleri/MutfakYonetimi/BelgelerVeIzinler';
import {
  ihaleSusturulduMu,
  susturulanIhaleleriYukle,
  topluIhaleAlarmiCal,
  topluIhaleAlarmiSustur,
} from './topluIhaleAlarmYardimcisi';
import {
  ODEME_ONAYI_UYARI_METNI,
  payHakedisGetir,
  payMiktariGetir,
  topluOdemeOnaylandiMi,
} from './topluPayYardimcilari';
import {
  gercekOlcuBirimiSec,
  gercekUrunAdiSec,
} from './topluDetayYardimcisi';
import { kesintisizZilCaliyorMu, mutfakZiliCal } from './MutfakZilServisi';
import { androidKopruMevcutMu } from './AndroidKopruServisi';
import { mutfakSesliAnonsYap } from './MutfakSesliAsistanServisi';

const ODEME_ONAY_BILDIRILEN_ONEKI = 'afyon_toplu_odeme_onay_bildirilen_';

function odemeBildirilenleriYukle(mutfakId: string): Set<string> {
  if (typeof window === 'undefined' || !mutfakId) return new Set();
  try {
    const ham = window.localStorage.getItem(`${ODEME_ONAY_BILDIRILEN_ONEKI}${mutfakId}`);
    if (!ham) return new Set();
    const liste = JSON.parse(ham);
    if (Array.isArray(liste)) {
      return new Set(liste.filter((x) => typeof x === 'string' && x.trim().length > 0));
    }
  } catch {}
  return new Set();
}

function odemeBildirilenleriKaydet(mutfakId: string, set: Set<string>): void {
  if (typeof window === 'undefined' || !mutfakId) return;
  try {
    const kirpilmis = Array.from(set).slice(-200);
    window.localStorage.setItem(
      `${ODEME_ONAY_BILDIRILEN_ONEKI}${mutfakId}`,
      JSON.stringify(kirpilmis)
    );
  } catch {}
}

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
  const [odemeOnayUyarisi, setOdemeOnayUyarisi] = useState<TopluSiparisPayiTipi | null>(null);

  const bilinenIhaleIdleriRef = useRef<Set<string>>(new Set());
  const susturulanIhaleIdleriRef = useRef<Set<string>>(susturulanIhaleleriYukle());
  const aktifUyariIhaleIdRef = useRef<string | null>(null);
  const ilkYuklemeRef = useRef<boolean>(true);
  const odemeBildirilenIdlerRef = useRef<Set<string>>(odemeBildirilenleriYukle(mutfakId));

  const gecerliKimlikler = useMemo(() => {
    const ekler = ekKimlikAnahtari ? ekKimlikAnahtari.split('|') : [];
    return Array.from(new Set([mutfakId, ...ekler].filter(Boolean) as string[]));
  }, [mutfakId, ekKimlikAnahtari]);

  const belgeOzeti = useMemo(
    () => mutfakYasalBelgeOzetiGetir(mutfakKaydi),
    [mutfakKaydi]
  );
  const ucBelgeTamOnayliMi = belgeOzeti.tumuOnayliMi;

  const ihaleUyarisiKapat = useCallback(() => {
    const susturulanId = aktifUyariIhaleIdRef.current;
    aktifUyariIhaleIdRef.current = null;
    setYeniIhaleUyarisi(null);
    topluIhaleAlarmiSustur(susturulanIhaleIdleriRef.current, susturulanId);
  }, []);

  const odemeOnayUyarisiKapat = useCallback(() => {
    setOdemeOnayUyarisi(null);
  }, []);

  const verileriGetir = useCallback(
    async (sessiz = false) => {
      if (!aktifMi || !mutfakId) {
        setYukleniyor(false);
        return;
      }
      if (!sessiz) setYenileniyor(true);
      try {
        const [{ acikIhaleler: ihaleListesi, talepHaritasi }, payListesi] = await Promise.all([
          mariadbTopluSiparisTalepleriDetayliGetir(),
          mariadbMutfakTopluPaylariGetir(gecerliKimlikler),
        ]);

        const siraliIhaleler = [...ihaleListesi].sort((a, b) =>
          String(a.teslim_tarihi || '').localeCompare(String(b.teslim_tarihi || ''))
        );
        const birlesikPaylar = payListesi.map((pay): TopluSiparisPayiTipi => {
          const talep = pay.talep_id ? talepHaritasi[pay.talep_id] : undefined;
          const birimFiyat = pay.birim_fiyat > 0 ? pay.birim_fiyat : talep?.birim_fiyat || 0;
          const alinanMiktar = payMiktariGetir(pay);
          const guncelPay: TopluSiparisPayiTipi = {
            ...pay,
            urun_adi: gercekUrunAdiSec(pay.urun_adi, talep?.urun_adi) || 'Toplu Sipariş',
            kategori: pay.kategori || talep?.kategori,
            olcu_birimi:
              gercekOlcuBirimiSec(talep?.olcu_birimi, pay.olcu_birimi) || 'Porsiyon',
            min_gramaj: pay.min_gramaj ?? talep?.min_gramaj,
            standart_aciklama: pay.standart_aciklama || talep?.standart_aciklama,
            aciklama: pay.aciklama || talep?.aciklama,
            siparis_notu: pay.siparis_notu || talep?.siparis_notu,
            kalemler:
              pay.kalemler && pay.kalemler.length > 0 ? pay.kalemler : talep?.kalemler,
            toplam_miktar: pay.toplam_miktar ?? talep?.toplam_miktar,
            teslim_tarihi: pay.teslim_tarihi || talep?.teslim_tarihi || '',
            teslim_saati: pay.teslim_saati || talep?.teslim_saati,
            mahalle:
              pay.mahalle && pay.mahalle !== 'Afyonkarahisar (Merkez)'
                ? pay.mahalle
                : talep?.mahalle || pay.mahalle,
            birim_fiyat: birimFiyat,
            alinan_miktar: alinanMiktar,
            odeme_durumu: talep?.odeme_durumu || pay.odeme_durumu || '',
          };
          const hakedis = payHakedisGetir(guncelPay);
          return {
            ...guncelPay,
            toplam_hakedis: hakedis,
            hakedis_tutari: hakedis,
          };
        });
        const siraliPaylar = [...birlesikPaylar].sort((a, b) =>
          String(b.olusturma_tarihi || b.id).localeCompare(String(a.olusturma_tarihi || a.id))
        );

        setAcikIhaleler(siraliIhaleler);
        setUstlenilenPaylar(siraliPaylar);

        // Ödeme onayı yeni gelen ve henüz hazırlığa başlanmamış paylar için müjde uyarısı + kısa zil
        const odemeOnaylananPay = siraliPaylar.find(
          (p) =>
            p.durum === 'ustlenildi' &&
            topluOdemeOnaylandiMi(p.odeme_durumu) &&
            !odemeBildirilenIdlerRef.current.has(p.id)
        );
        if (odemeOnaylananPay) {
          odemeBildirilenIdlerRef.current.add(odemeOnaylananPay.id);
          odemeBildirilenleriKaydet(mutfakId, odemeBildirilenIdlerRef.current);
          setOdemeOnayUyarisi(odemeOnaylananPay);
          if (!kesintisizZilCaliyorMu()) {
            mutfakZiliCal(
              '✅ TOPLU SİPARİŞ ÖDEMESİ ONAYLANDI',
              `${odemeOnaylananPay.urun_adi} (${odemeOnaylananPay.alinan_miktar} ${odemeOnaylananPay.olcu_birimi}) için artık hazırlığa başlayabilirsiniz!`,
              { sureSn: 4, kesintisiz: false, siparisId: `odeme:${odemeOnaylananPay.id}` }
            );
            if (!androidKopruMevcutMu()) {
              mutfakSesliAnonsYap(
                `Toplu sipariş ödemesi onaylandı! ${odemeOnaylananPay.urun_adi} için hazırlığa başlayabilirsiniz.`
              );
            }
          }
        }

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
    odemeBildirilenIdlerRef.current = odemeBildirilenleriYukle(mutfakId);
    setOdemeOnayUyarisi(null);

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
        const mesaj = belgeOzeti.ticariMi
          ? 'Toplu sipariş ihalesinden pay alabilmek için ticari mutfakların 5 zorunlu belgesinin (Hijyen, Vergi Levhası, Gıda İşletme, Çalışma Ruhsatı ve Yetkili İmza) tamamı onaylı olmalıdır.'
          : 'Toplu sipariş ihalesinden pay alabilmek için Hijyen, GVK Muafiyet ve Gıda Kayıt belgelerinizin tamamı onaylı olmalıdır.';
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
            mesaj:
              sonuc.mesaj ||
              'Pay başarıyla kilitlendi. Ödeme onayı gelmeden hazırlığa başlamayın.',
          };
        }
        const hataMesaji = sonuc.mesaj || 'Pay kilitlenemedi.';
        setSonHata(hataMesaji);
        return { basarili: false, mesaj: hataMesaji };
      } finally {
        setIslemdekiTalepId(null);
      }
    },
    [ucBelgeTamOnayliMi, belgeOzeti.ticariMi, mutfakId, mutfakAdi, verileriGetir]
  );

  const payDurumuGuncelle = useCallback(
    async (
      payId: string,
      yeniDurum: TopluSiparisPayDurumu
    ): Promise<{ basarili: boolean; mesaj?: string }> => {
      setSonHata(null);

      const hedefPay = ustlenilenPaylar.find((p) => p.id === payId);
      if (yeniDurum !== 'ustlenildi' && !topluOdemeOnaylandiMi(hedefPay?.odeme_durumu)) {
        setSonHata(ODEME_ONAYI_UYARI_METNI);
        return { basarili: false, mesaj: ODEME_ONAYI_UYARI_METNI };
      }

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
    [ustlenilenPaylar, verileriGetir]
  );

  const ozet = useMemo(() => {
    let bekleyenHakedis = 0;
    let tamamlananHakedis = 0;
    let aktifPaySayisi = 0;

    ustlenilenPaylar.forEach((pay) => {
      const tutar = payHakedisGetir(pay);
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
    belgeOzeti,
    yukleniyor,
    yenileniyor,
    islemdekiTalepId,
    islemdekiPayId,
    sonHata,
    yeniIhaleUyarisi,
    ihaleUyarisiKapat,
    odemeOnayUyarisi,
    odemeOnayUyarisiKapat,
    ozet,
    verileriYenile: () => verileriGetir(false),
    payKilitle,
    payDurumuGuncelle,
  };
}
