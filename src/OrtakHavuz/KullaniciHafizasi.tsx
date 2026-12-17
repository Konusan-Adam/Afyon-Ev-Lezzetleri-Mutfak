import React, { createContext, useContext, useState, useEffect } from 'react';
import { Kullanici, KullaniciRolu } from '@/src/veritabani/VeriTipleri';
import type { HukukiSozlesme } from '@/src/MalzemeCekmeceleri/HukukVeSozlesmeler/tipler';
import type { UcZorunluBelgeGirdisi } from '@/src/MalzemeCekmeceleri/MutfakYonetimi/BelgelerVeIzinler';
import {
  MutfakGirisSonucu,
  hassasKullaniciAlanlariniTemizle,
  mutfakGirisIzinliMi,
  mutfakHesapDurumuKontrolEt,
  veritabaninaKullaniciKaydet,
  veritabanindanKullaniciGirisYaptirDetayli,
} from '@/src/MalzemeCekmeceleri/kullaniciIslemleri';
import {
  mutfakRoluMu,
  YETKISIZ_ROL_UYARISI,
} from '@/src/MalzemeCekmeceleri/Mutfak/mutfakKullaniciSorgusu';
import { aktifApiPaneliAyarla } from '@/src/veritabani/MariaDBApiServisi';
import { fcmBildirimleriniBaslatVeTokenKaydet } from '@/src/MalzemeCekmeceleri/FcmBildirimServisi';

export type PanelTipi = 'vitrin' | 'patron' | 'musteri' | 'mutfak' | 'kurye';

interface KullaniciHafizaTipi {
  aktifKullanici: Kullanici | null;
  pencereAcik: boolean;
  baslangicSekmesi: 'giris' | 'kayit';
  baslangicRolu: KullaniciRolu;
  yukleniyor: boolean;
  goruntulenenPanel: PanelTipi;
  panelDegistir: (panel: PanelTipi) => void;
  yonetimModuAcik: boolean;
  yonetimModunuAyarla: (acik: boolean) => void;
  pencereAc: (baslangicSekmesi?: 'giris' | 'kayit' | any, baslangicRolu?: KullaniciRolu) => void;
  pencereKapat: () => void;
  girisYap: (telefon: string, sifre: string) => Promise<boolean>;
  girisYapDetayli: (telefon: string, sifre: string) => Promise<{ basarili: boolean; hataMesaji?: string }>;
  kayitOl: (bilgiler: {
    ad_soyad: string;
    telefon: string;
    eposta?: string;
    rol: KullaniciRolu;
    isletme_adi?: string;
    arac_tipi?: string;
    ilce?: string;
    adres?: string;
    calisma_modeli?: string;
    hijyen_belgesi_durumu?: string;
    hijyen_belge_gorsel_url?: string;
    esnaf_muafiyet_durumu?: string;
    ikinci_belge_gorsel_url?: string;
    gida_kayit_durumu?: string;
    sifre?: string;
    guvenlik_sorusu?: string;
    guvenlik_cevabi?: string;
    hijyen_onayli_mi?: boolean;
    esnaf_muafiyet_onayli_mi?: boolean;
    gida_kayit_onayli_mi?: boolean;
    belgeler?: any;
    belgeGirdisi?: UcZorunluBelgeGirdisi;
    sozlesme_onayli?: boolean;
    kvkk_onayli?: boolean;
    onaylanan_sozlesmeler?: HukukiSozlesme[];
  }) => Promise<boolean>;
  cikisYap: () => void;
  aktifKullaniciBilgisiGuncelle: (guncelAlanlar: Partial<Kullanici>) => void;
  testRoluneGec: (rol: KullaniciRolu) => void;
}

const KullaniciContext = createContext<KullaniciHafizaTipi | undefined>(undefined);

export const KullaniciSaglayici: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [aktifKullanici, setAktifKullanici] = useState<Kullanici | null>(() => {
    try {
      const kayitliOturum = localStorage.getItem('afyon_oturum_kullanici');
      if (!kayitliOturum) return null;
      const parsed = hassasKullaniciAlanlariniTemizle(JSON.parse(kayitliOturum));
      const durum = mutfakHesapDurumuKontrolEt(parsed);
      if (!parsed || !mutfakGirisIzinliMi(durum)) {
        localStorage.removeItem('afyon_oturum_kullanici');
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  });

  const [pencereAcik, setPencereAcik] = useState<boolean>(false);
  const [baslangicSekmesi, setBaslangicSekmesi] = useState<'giris' | 'kayit'>('giris');
  const [baslangicRolu, setBaslangicRolu] = useState<KullaniciRolu>('mutfak');
  const [yukleniyor, setYukleniyor] = useState<boolean>(false);
  const [goruntulenenPanel, setGoruntulenenPanel] = useState<PanelTipi>('mutfak');

  useEffect(() => {
    aktifApiPaneliAyarla(goruntulenenPanel);
  }, [goruntulenenPanel]);

  // Oturum değiştikçe localStorage güncelle
  useEffect(() => {
    if (aktifKullanici && mutfakRoluMu(aktifKullanici.rol)) {
      const temizOturum = hassasKullaniciAlanlariniTemizle(aktifKullanici);
      localStorage.setItem('afyon_oturum_kullanici', JSON.stringify(temizOturum));
    } else {
      localStorage.removeItem('afyon_oturum_kullanici');
    }
  }, [aktifKullanici]);

  const panelDegistir = (panel: PanelTipi) => {
    setGoruntulenenPanel(panel);
  };

  const yonetimModunuAyarla = (acik: boolean) => {
    setGoruntulenenPanel(acik ? 'patron' : 'vitrin');
  };

  const testRoluneGec = (rol: KullaniciRolu) => {
    if (mutfakRoluMu(rol)) {
      setGoruntulenenPanel('mutfak');
    }
  };

  const roleGorePaneleYonlendir = (kullanici: Kullanici) => {
    if (mutfakRoluMu(kullanici.rol)) {
      setGoruntulenenPanel('mutfak');
    } else {
      setGoruntulenenPanel('vitrin');
    }
  };

  const girisYapDetayli = async (
    telefon: string,
    sifre: string
  ): Promise<{ basarili: boolean; hataMesaji?: string }> => {
    setYukleniyor(true);
    const sonuc: MutfakGirisSonucu = await veritabanindanKullaniciGirisYaptirDetayli(telefon, sifre);
    setYukleniyor(false);

    if (sonuc.kullanici) {
      if (!mutfakRoluMu(sonuc.kullanici.rol)) {
        return { basarili: false, hataMesaji: YETKISIZ_ROL_UYARISI };
      }
      const temizKullanici = hassasKullaniciAlanlariniTemizle(sonuc.kullanici);
      setAktifKullanici(temizKullanici);
      setPencereAcik(false);
      roleGorePaneleYonlendir(temizKullanici);
      void fcmBildirimleriniBaslatVeTokenKaydet({
        kullanici: temizKullanici,
      });
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('afyon_oturum_degisti', { detail: { aktifKullanici: temizKullanici } }));
      }
      return { basarili: true };
    }
    return {
      basarili: false,
      hataMesaji: sonuc.hataMesaji,
    };
  };

  const girisYap = async (telefon: string, sifre: string): Promise<boolean> => {
    const sonuc = await girisYapDetayli(telefon, sifre);
    return sonuc.basarili;
  };

  const kayitOl = async (bilgiler: {
    ad_soyad: string;
    telefon: string;
    eposta?: string;
    rol: KullaniciRolu;
    isletme_adi?: string;
    arac_tipi?: string;
    ilce?: string;
    adres?: string;
    calisma_modeli?: string;
    hijyen_belgesi_durumu?: string;
    hijyen_belge_gorsel_url?: string;
    esnaf_muafiyet_durumu?: string;
    ikinci_belge_gorsel_url?: string;
    gida_kayit_durumu?: string;
    sifre?: string;
    guvenlik_sorusu?: string;
    guvenlik_cevabi?: string;
    hijyen_onayli_mi?: boolean;
    esnaf_muafiyet_onayli_mi?: boolean;
    gida_kayit_onayli_mi?: boolean;
    belgeler?: any;
    belgeGirdisi?: UcZorunluBelgeGirdisi;
    sozlesme_onayli?: boolean;
    kvkk_onayli?: boolean;
    onaylanan_sozlesmeler?: HukukiSozlesme[];
  }): Promise<boolean> => {
    setYukleniyor(true);
    const kaydolunankullanici = await veritabaninaKullaniciKaydet(bilgiler);
    setYukleniyor(false);

    if (kaydolunankullanici) {
      const temizKayit = hassasKullaniciAlanlariniTemizle(kaydolunankullanici);
      const durum = mutfakHesapDurumuKontrolEt(temizKayit);
      if (durum.izinli) {
        setAktifKullanici(temizKayit);
        setPencereAcik(false);
        roleGorePaneleYonlendir(temizKayit);
        void fcmBildirimleriniBaslatVeTokenKaydet({
          kullanici: temizKayit,
        });
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new CustomEvent('afyon_oturum_degisti', { detail: { aktifKullanici: temizKayit } }));
        }
      }
      return true;
    }
    return false;
  };

  const cikisYap = () => {
    setAktifKullanici(null);
    localStorage.removeItem('afyon_oturum_kullanici');
    localStorage.removeItem('afyon_misafir_secili_adres');
    localStorage.removeItem('afyon_secili_mahalle');
    localStorage.removeItem('afyon_son_misafir_telefon');
    localStorage.removeItem('afyon_son_misafir_ad');
    setGoruntulenenPanel('mutfak');
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('afyon_oturum_degisti', { detail: { aktifKullanici: null } }));
    }
  };

  const aktifKullaniciBilgisiGuncelle = (guncelAlanlar: Partial<Kullanici>) => {
    const temizAlanlar = hassasKullaniciAlanlariniTemizle(guncelAlanlar);
    setAktifKullanici((mevcut) => (mevcut ? hassasKullaniciAlanlariniTemizle({ ...mevcut, ...temizAlanlar }) : mevcut));
  };

  return (
    <KullaniciContext.Provider
      value={{
        aktifKullanici,
        pencereAcik,
        baslangicSekmesi,
        baslangicRolu,
        yukleniyor,
        goruntulenenPanel,
        panelDegistir,
        yonetimModuAcik: goruntulenenPanel === 'patron',
        yonetimModunuAyarla,
        pencereAc: (sekme?: any, rol?: KullaniciRolu) => {
          const gecerliSekme = sekme === 'kayit' ? 'kayit' : 'giris';
          const gecerliRol = rol && ['musteri', 'ev_mutfagi', 'ticari_restoran', 'kurye', 'yonetici'].includes(rol) ? rol : 'musteri';
          setBaslangicSekmesi(gecerliSekme);
          setBaslangicRolu(gecerliRol);
          setPencereAcik(true);
        },
        pencereKapat: () => setPencereAcik(false),
        girisYap,
        girisYapDetayli,
        kayitOl,
        cikisYap,
        aktifKullaniciBilgisiGuncelle,
        testRoluneGec,
      }}
    >
      {children}
    </KullaniciContext.Provider>
  );
};

export const kullaniciHafizasiKullan = () => {
  const context = useContext(KullaniciContext);
  if (!context) {
    throw new Error('kullaniciHafizasiKullan, KullaniciSaglayici içinde kullanılmalıdır');
  }
  return context;
};
