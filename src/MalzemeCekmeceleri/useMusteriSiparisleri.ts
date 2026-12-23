import { useState, useEffect, useCallback, useMemo } from 'react';
import { TEST_SIPARISLERI, TestSiparis } from '@/src/veritabani/CanliVeriYardimcisi';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import {
  aktifSiparisleriGetir,
  aktifSiparisleriCanliDinle,
} from '@/src/veritabani/FirebaseKoleksiyonServisi';

const SIPARIS_YEREL_DEPO_ANAHTARI = 'afyon_ev_lezzetleri_siparisleri_v1';

// Yerel depodan kayıtlı siparişleri çek
export function yerelSiparisleriGetir(): TestSiparis[] {
  try {
    const kayit = localStorage.getItem(SIPARIS_YEREL_DEPO_ANAHTARI);
    if (kayit) {
      const parsed = JSON.parse(kayit);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Hata toleransı
  }
  return [];
}

// Yerel depoya yeni sipariş kaydet / güncelle
export function yerelSiparisKaydet(siparis: TestSiparis) {
  try {
    const mevcutlar = yerelSiparisleriGetir();
    const index = mevcutlar.findIndex(s => s.id === siparis.id || s.siparis_kodu === siparis.siparis_kodu);
    if (index >= 0) {
      mevcutlar[index] = { ...mevcutlar[index], ...siparis };
    } else {
      mevcutlar.unshift(siparis);
    }
    localStorage.setItem(SIPARIS_YEREL_DEPO_ANAHTARI, JSON.stringify(mevcutlar));
    
    // TEST_SIPARISLERI dizisini de güncelle
    const testIndex = TEST_SIPARISLERI.findIndex(s => s.id === siparis.id || s.siparis_kodu === siparis.siparis_kodu);
    if (testIndex >= 0) {
      TEST_SIPARISLERI[testIndex] = { ...TEST_SIPARISLERI[testIndex], ...siparis };
    } else {
      TEST_SIPARISLERI.unshift(siparis);
    }
  } catch {
    // Depolama hatası toleransı
  }
}

// Tüm yerel depolama anahtarlarında sipariş durumunu güncelle
export function yerelSiparisDurumGuncelle(
  siparisKimligi: string,
  yeniDurum: string,
  durumAciklamasi?: string,
  hazirlanmaSuresiDakika?: number,
  ekSureDakikaEkle?: number
) {
  try {
    const anahtarlar = [
      SIPARIS_YEREL_DEPO_ANAHTARI,
      'afyon_aktif_siparisler_v1',
      'afyon_misafir_siparisleri_v1'
    ];
    anahtarlar.forEach(anahtar => {
      const kayit = localStorage.getItem(anahtar);
      if (kayit) {
        const liste = JSON.parse(kayit);
        if (Array.isArray(liste)) {
          const guncel = liste.map((s: any) => {
            if (s.id === siparisKimligi || s.kimlik === siparisKimligi || s.siparis_kodu === siparisKimligi || s.siparisKodu === siparisKimligi) {
              const obj: any = {
                ...s,
                durum: yeniDurum,
                durum_aciklamasi: durumAciklamasi || (yeniDurum === 'iptal' ? 'Sipariş İptal Edildi.' : s.durum_aciklamasi),
                durumAciklamasi: durumAciklamasi || (yeniDurum === 'iptal' ? 'Sipariş İptal Edildi.' : s.durumAciklamasi)
              };
              if (hazirlanmaSuresiDakika !== undefined && yeniDurum === 'hazirlaniyor') {
                obj.hazirlanmaSuresiDakika = hazirlanmaSuresiDakika;
                obj.hazirlanma_suresi_dakika = hazirlanmaSuresiDakika;
                if (!obj.ocaga_alinma_zamani) {
                  obj.ocaga_alinma_zamani = new Date().toISOString();
                }
              }
              if (ekSureDakikaEkle && ekSureDakikaEkle > 0) {
                const yeniEk = (Number(obj.ekSureDakika ?? obj.ek_sure_dakika) || 0) + ekSureDakikaEkle;
                obj.ekSureDakika = yeniEk;
                obj.ek_sure_dakika = yeniEk;
              }
              return obj;
            }
            return s;
          });
          localStorage.setItem(anahtar, JSON.stringify(guncel));
        }
      }
    });

    // Hafızadaki TEST_SIPARISLERI dizisini de güncelle
    TEST_SIPARISLERI.forEach(s => {
      if (s.id === siparisKimligi || (s as any).kimlik === siparisKimligi || s.siparis_kodu === siparisKimligi) {
        s.durum = yeniDurum as any;
        s.durum_aciklamasi = durumAciklamasi || (yeniDurum === 'iptal' ? 'Sipariş İptal Edildi.' : s.durum_aciklamasi);
        if (hazirlanmaSuresiDakika !== undefined && yeniDurum === 'hazirlaniyor') {
          (s as any).hazirlanmaSuresiDakika = hazirlanmaSuresiDakika;
          (s as any).hazirlanma_suresi_dakika = hazirlanmaSuresiDakika;
          if (!(s as any).ocaga_alinma_zamani) {
            (s as any).ocaga_alinma_zamani = new Date().toISOString();
          }
        }
        if (ekSureDakikaEkle && ekSureDakikaEkle > 0) {
          const yeniEk = (Number((s as any).ekSureDakika ?? (s as any).ek_sure_dakika) || 0) + ekSureDakikaEkle;
          (s as any).ekSureDakika = yeniEk;
          (s as any).ek_sure_dakika = yeniEk;
        }
      }
    });
  } catch {}
}

// Aktif misafir sipariş sayısını getir
export function aktifMisafirSiparisSayisiGetir(): number {
  const tumu = yerelSiparisleriGetir();
  return tumu.filter(s => s.durum !== 'iptal' && s.durum !== 'teslim_edildi').length;
}

function hamFbSiparisleriDonustur(fbSiparisler: any[]): TestSiparis[] {
  const tekilHarita = new Map<string, TestSiparis>();
  (fbSiparisler || []).forEach((d: any) => {
    const kod = d.siparis_kodu || d.siparisKodu || d.id;
    const gercekPin = d.pinKodu || d.pin_kodu || d.teslimat_kodu || d.pin || '';

    const siparisNesnesi: TestSiparis = {
      ...d,
      id: d.id,
      siparisKodu: kod,
      siparis_kodu: kod,
      pinKodu: gercekPin,
      pin_kodu: gercekPin,
      teslimat_kodu: gercekPin,
      musteri_id: d.musteri_id,
      musteri_adi: d.musteri_adi || 'Müşteri',
      musteri_telefon: d.musteri_telefon,
      misafir_mi: d.misafir_mi,
      teslimat_adresi_metni: d.teslimat_adresi_metni,
      mutfak_id: d.mutfak_id || d.mutfakId || '',
      kurye_id: d.kurye_id || d.kuryeId,
      kurye_adi: d.kurye_adi || d.kuryeAdi || d.kurye?.ad_soyad || d.kurye?.ad,
      kurye_telefon: d.kurye_telefon || d.kuryeTelefon || d.kurye?.telefon,
      kurye_plaka: d.kurye_plaka || d.plaka || d.kurye?.plaka,
      teslim_alan_kurye: d.teslim_alan_kurye || d.teslimAlanKurye || d.kurye_adi || d.kuryeAdi,
      teslimat_tipi: d.teslimat_tipi || d.teslimatTipi || 'adrese_teslimat',
      asama: d.asama,
      kurye_alis_zamani: d.kurye_alis_zamani || d.kurye_teslim_alma_zamani,
      kurye_teslim_alma_zamani: d.kurye_teslim_alma_zamani || d.kurye_alis_zamani,
      kurye_teslim_aldi_mi: Boolean(d.kurye_teslim_aldi_mi || d.teslim_alan_kurye || (d.durum === 'yolda' || d.durum === 'kuryede')),
      durum: d.durum || 'hazirlaniyor',
      durum_aciklamasi: d.durum_aciklamasi || (d.durum === 'iptal' ? 'Sipariş İptal Edildi.' : 'Siparişiniz hazırlanıyor.'),
      hazirlanmaSuresiDakika: Number(d.hazirlanmaSuresiDakika ?? d.hazirlanma_suresi_dakika ?? d.sure ?? d.secilen_sure ?? d.dakika) || undefined,
      hazirlanma_suresi_dakika: Number(d.hazirlanma_suresi_dakika ?? d.hazirlanmaSuresiDakika ?? d.sure ?? d.secilen_sure ?? d.dakika) || undefined,
      ekSureDakika: Number(d.ekSureDakika ?? d.ek_sure_dakika ?? 0) || 0,
      ocaga_alinma_zamani: d.ocaga_alinma_zamani || d.guncellenme_zamani,
      toplam_tutar: Number(d.toplam_tutar || d.tutar) || 0,
      teslimat_ucreti: Number(d.teslimat_ucreti) || 0,
      odeme_yontemi: d.odeme_yontemi || 'kapida_nakit',
      olusturma_tarihi: d.olusturma_tarihi
        ? (typeof d.olusturma_tarihi === 'string' ? d.olusturma_tarihi : new Date(d.olusturma_tarihi).toLocaleDateString('tr-TR'))
        : 'Bugün',
      tahmini_teslimat: d.tahmini_teslimat || '40-50 dk',
      elemanlar: (d.elemanlar || d.siparis_elemanlari || []).map((e: any) => ({
        yemek_id: e.yemek_id,
        yemek_baslik: e.yemek_baslik || e.baslik || (e.yemek && e.yemek.baslik),
        adet: Number(e.adet) || 1,
        birim_fiyat: Number(e.birim_fiyat || e.fiyat) || 0
      }))
    };

    if (tekilHarita.has(kod)) {
      const onceki = tekilHarita.get(kod)!;
      tekilHarita.set(kod, {
        ...onceki,
        ...siparisNesnesi,
        pinKodu: siparisNesnesi.pinKodu || onceki.pinKodu,
        pin_kodu: siparisNesnesi.pin_kodu || onceki.pin_kodu,
        teslimat_kodu: siparisNesnesi.teslimat_kodu || onceki.teslimat_kodu,
        kurye_telefon: siparisNesnesi.kurye_telefon || onceki.kurye_telefon,
        kurye_plaka: siparisNesnesi.kurye_plaka || onceki.kurye_plaka,
        teslim_alan_kurye: siparisNesnesi.teslim_alan_kurye || onceki.teslim_alan_kurye,
        kurye_teslim_alma_zamani: siparisNesnesi.kurye_teslim_alma_zamani || onceki.kurye_teslim_alma_zamani,
        teslimat_tipi: siparisNesnesi.teslimat_tipi || onceki.teslimat_tipi,
        elemanlar: siparisNesnesi.elemanlar.length > 0 ? siparisNesnesi.elemanlar : onceki.elemanlar
      });
    } else {
      tekilHarita.set(kod, siparisNesnesi);
    }
  });

  const donusturulenler = Array.from(tekilHarita.values());
  donusturulenler.sort((a, b) => (b.id > a.id ? 1 : -1));
  return donusturulenler;
}

export function useMusteriSiparisleri(
  musteriId?: string,
  musteriTelefon?: string,
  aktifMi: boolean = true,
  mutfakKimlikleri?: string[]
) {
  const [siparisler, setSiparisler] = useState<TestSiparis[]>([]);
  const [yukleniyor, setYukleniyor] = useState<boolean>(aktifMi);
  const [hata, setHata] = useState<string | null>(null);

  const mutfakKimlikAnahtari = (mutfakKimlikleri || []).filter(Boolean).join('|');
  const temizMutfakKimlikleri = useMemo(
    () => (mutfakKimlikAnahtari ? Array.from(new Set(mutfakKimlikAnahtari.split('|'))) : []),
    [mutfakKimlikAnahtari]
  );

  const filtreleSiparisler = useCallback((hamListe: TestSiparis[]): TestSiparis[] => {
    let sonuc = hamListe;
    if (temizMutfakKimlikleri.length > 0) {
      sonuc = sonuc.filter((s) => {
        const sid = s.mutfak_id || (s as any).mutfakId || '';
        return Boolean(sid && temizMutfakKimlikleri.includes(sid));
      });
    }
    if (!musteriId && !musteriTelefon) {
      return sonuc;
    }
    const temizTel = musteriTelefon ? musteriTelefon.replace(/\D/g, '') : '';
    return sonuc.filter(s => {
      const idUyusuyor = musteriId && (s.musteri_id === musteriId || s.musteri_id === 'musteri-1' || s.musteri_id === 'musteri_ahmet_01');
      const telUyusuyor = temizTel && s.musteri_telefon && s.musteri_telefon.replace(/\D/g, '').includes(temizTel.slice(-10));
      const misafirMi = Boolean(s.misafir_mi);
      return idUyusuyor || telUyusuyor || misafirMi;
    });
  }, [musteriId, musteriTelefon, temizMutfakKimlikleri]);

  const yerelYedekSiparisleriYukle = useCallback(() => {
    const tekilHarita = new Map<string, TestSiparis>();
    const yerel = yerelSiparisleriGetir();
    TEST_SIPARISLERI.forEach(s => {
      const kod = s.siparis_kodu || s.siparisKodu || s.id;
      if (kod) tekilHarita.set(kod, s);
    });
    yerel.forEach(s => {
      const kod = s.siparis_kodu || s.siparisKodu || s.id;
      if (kod) {
        const onceki = tekilHarita.get(kod);
        tekilHarita.set(kod, { ...onceki, ...s });
      }
    });

    const tumSiparisler = Array.from(tekilHarita.values());
    tumSiparisler.sort((a, b) => (b.id > a.id ? 1 : -1));
    setSiparisler(filtreleSiparisler(tumSiparisler));
    setYukleniyor(false);
  }, [filtreleSiparisler]);

  const siparisleriYukle = useCallback(async () => {
    if (!aktifMi) {
      setSiparisler([]);
      setYukleniyor(false);
      return;
    }
    setYukleniyor(true);
    setHata(null);

    if (canliFirebaseAktifMi()) {
      try {
        const fbSiparisler = await aktifSiparisleriGetir<any>({
          mutfakIdleri: temizMutfakKimlikleri.length > 0 ? temizMutfakKimlikleri : undefined,
          maks: 500,
        });
        if (fbSiparisler && Array.isArray(fbSiparisler)) {
          const donusturulenler = hamFbSiparisleriDonustur(fbSiparisler);
          setSiparisler(filtreleSiparisler(donusturulenler));
          setYukleniyor(false);
          return;
        }
      } catch (err: any) {
        console.warn('MySQL aktif siparişler okunurken hata:', err);
      }
    }

    yerelYedekSiparisleriYukle();
  }, [filtreleSiparisler, yerelYedekSiparisleriYukle, aktifMi, temizMutfakKimlikleri]);

  useEffect(() => {
    if (!aktifMi) {
      setSiparisler([]);
      setYukleniyor(false);
      return;
    }

    let abonelikDurdur = () => {};
    if (canliFirebaseAktifMi()) {
      setYukleniyor(true);
      const canliIsleyici = (canliListe: any[]) => {
        const donusturulenler = hamFbSiparisleriDonustur(canliListe);
        setSiparisler(filtreleSiparisler(donusturulenler));
        setYukleniyor(false);
      };

      abonelikDurdur = aktifSiparisleriCanliDinle<any>(
        {
          mutfakIdleri: temizMutfakKimlikleri.length > 0 ? temizMutfakKimlikleri : undefined,
          maks: 500,
        },
        canliIsleyici
      );
    } else {
      yerelYedekSiparisleriYukle();
    }

    const olayDinle = () => {
      if (!canliFirebaseAktifMi()) {
        yerelYedekSiparisleriYukle();
      }
    };
    window.addEventListener('afyon_siparis_durum_degisti', olayDinle);
    window.addEventListener('afyon_siparis_eklendi', olayDinle);

    return () => {
      abonelikDurdur();
      window.removeEventListener('afyon_siparis_durum_degisti', olayDinle);
      window.removeEventListener('afyon_siparis_eklendi', olayDinle);
    };
  }, [aktifMi, temizMutfakKimlikleri, filtreleSiparisler, yerelYedekSiparisleriYukle]);

  return {
    siparisler,
    yukleniyor,
    hata,
    yenile: siparisleriYukle
  };
}
