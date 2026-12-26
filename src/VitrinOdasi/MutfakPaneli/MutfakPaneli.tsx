import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  ShoppingBag,
  UtensilsCrossed,
  DollarSign,
  ShieldCheck,
  Plus,
  CheckCircle,
  Clock,
  LogOut,
  Edit3,
  Search,
  Store,
  Layers,
  Trash2,
  Coffee,
  Package,
  Flame,
  AlertTriangle,
  Briefcase,
  CalendarClock,
  CheckCheck
} from 'lucide-react';
import { kullaniciHafizasiKullan } from '@/src/OrtakHavuz/KullaniciHafizasi';
import { Yemek, CokluMenuTipi } from '@/src/veritabani/VeriTipleri';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import {
  belgeCanliDinle,
  belgeGetir,
  belgeKaydet,
  koleksiyonFiltreliCanliDinle,
  koleksiyonFiltreliGetir,
} from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { useMusteriSiparisleri } from '@/src/MalzemeCekmeceleri/useMusteriSiparisleri';
import { gorselUrlGuvenliYap } from '@/src/MalzemeCekmeceleri/sunucuGorselYukleyici';
import { siparisTutarBilesenleriniCoz } from '@/src/MalzemeCekmeceleri/HakedisServisi';
import {
  mutfakKaydindanKapakOku,
} from '@/src/MalzemeCekmeceleri/Mutfak/useMutfakKapakFotografi';
import { useMutfakMolaTakibi } from '@/src/MalzemeCekmeceleri/Mutfak/useMutfakMolaTakibi';
import {
  useMutfakCokluMenuleri,
  cokluMenuStokDegistir,
  cokluMenuSil,
} from '@/src/MalzemeCekmeceleri/Mutfak/cokluMenuIslemleri';
import { YeniYemekEklePenceresi } from './YeniYemekEklePenceresi';
import { YemekDuzenlemePenceresi } from './YemekDuzenlemePenceresi';
import { CokluMenuKolajOnizleme } from './CokluMenuKolajOnizleme';
import { CokluMenuOlusturPenceresi } from './CokluMenuOlusturPenceresi';
import { MutfakCuzdanSekmesi } from './MutfakCuzdanSekmesi';
import { MutfakDukkanimSekmesi, DukkanBolumu } from './MutfakDukkanimSekmesi';
import { MutfakAltNavigasyon, MutfakAnaSekme } from './MutfakAltNavigasyon';
import { SiparisIptalPenceresi } from '../Bilesenler/MutfakYonetimi/SiparisIptalPenceresi';
import { MutfakZilButonu } from '../Bilesenler/Mutfak/MutfakZilButonu';
import { SesliAsistanButonu } from '../Bilesenler/Mutfak/SesliAsistanButonu';
import { MutfakTekliSiparisKarti } from '../Bilesenler/Mutfak/MutfakTekliSiparisKarti';
import { MutfakPisirmeOzetiKarti } from '../Bilesenler/Mutfak/MutfakPisirmeOzetiKarti';
import { KacirilanLezzetTalepleriBolumu } from '../Bilesenler/Mutfak/KacirilanLezzetTalepleriBolumu';
import { useMutfakBildirimleri } from '@/src/MalzemeCekmeceleri/Mutfak/useMutfakBildirimleri';
import { useMutfakKacirilanSiparisler } from '@/src/MalzemeCekmeceleri/Mutfak/useMutfakKacirilanSiparisler';
import {
  sipariseGoreKuryeKonumuBul,
  useCanliKuryeKonumlari,
} from '@/src/MalzemeCekmeceleri/Mutfak/useCanliKuryeKonumlari';
import { ekranUyanikTutBaslat } from '@/src/MalzemeCekmeceleri/Mutfak/MutfakZilServisi';
import {
  androidMutfakOturumBildir,
  androidOturumKapatBildir,
} from '@/src/MalzemeCekmeceleri/Mutfak/AndroidKopruServisi';
import { androidZilTercihiniSenkronizeEt } from '@/src/MalzemeCekmeceleri/Mutfak/MutfakZilMelodileri';
import { MutfakYeniSiparisUyarisi } from '../Bilesenler/Mutfak/MutfakYeniSiparisUyarisi';
import { MutfakSiparisIptalUyarisi } from '../Bilesenler/Mutfak/MutfakSiparisIptalUyarisi';
import { MutfakKacirilanSiparisUyarisi } from '../Bilesenler/Mutfak/MutfakKacirilanSiparisUyarisi';
import { DukkanDurumSwitch } from '../Bilesenler/Mutfak/DukkanDurumSwitch';
import { MutfakGirisEkrani } from './MutfakGirisEkrani';
import { ApkGuncellemeUyarisi } from './ApkGuncellemeUyarisi';
import { GunlukStokPlanlayiciPenceresi } from './GunlukStokPlanlayiciPenceresi';
import { MutfakMolaPenceresi } from './MutfakMolaPenceresi';
import {
  yemekStokVeMinSepetAnalizEt,
  siparisStokDusumuUygula,
  siparisStokIadeUygula,
} from '@/src/MalzemeCekmeceleri/Mutfak/gunlukStokIslemleri';
import { MutfakDurumUyariKarti } from './MutfakDurumUyariKarti';
import { MutfakBelgelerSekmesi } from './MutfakBelgelerSekmesi';
import { MutfakEksikBelgeUyarisi } from './MutfakEksikBelgeUyarisi';
import { MutfakMolaBitisAlarmi } from './MutfakMolaBitisAlarmi';
import { MutfakEpostaYonetimKarti } from './MutfakEpostaYonetimKarti';
import {
  eksikBelgeDurumuAnalizEt,
  eksikBelgeHatirlatmaZamaniKaydet,
  kacirilanSiparisOzetGetir,
  mutfakUcBelgeOnayliMi,
} from '@/src/MalzemeCekmeceleri/MutfakYonetimi/BelgelerVeIzinler';
import { mutfakRoluMu, telefonAdaylariniUret } from '@/src/MalzemeCekmeceleri/Mutfak/mutfakKullaniciSorgusu';
import { mutfakHesapDurumuKontrolEt } from '@/src/MalzemeCekmeceleri/kullaniciIslemleri';
import { fcmBildirimleriniBaslatVeTokenKaydet, fcmHedefTabloBelirle } from '@/src/MalzemeCekmeceleri/FcmBildirimServisi';
import { useTopluSiparisIhaleleri } from '@/src/MalzemeCekmeceleri/Mutfak/useTopluSiparisIhaleleri';
import { TopluSiparisIhaleleriSekmesi } from './TopluSiparisIhaleleriSekmesi';
import { MutfakTopluIhaleUyarisi } from '../Bilesenler/Mutfak/MutfakTopluIhaleUyarisi';
import { useSistemBildirimleri } from '@/src/MalzemeCekmeceleri/Mutfak/useSistemBildirimleri';
import { MutfakSistemBildirimZili } from '../Bilesenler/Mutfak/MutfakSistemBildirimZili';
import { MutfakTopluOdemeOnayUyarisi } from '../Bilesenler/Mutfak/MutfakTopluOdemeOnayUyarisi';
import { urunSeoTetikleArkaPlanda } from '@/src/MalzemeCekmeceleri/Seo/mutfakSeoTetikleyici';
import { useSubeStokUyarilari } from '@/src/MalzemeCekmeceleri/Mutfak/useSubeStokUyarilari';
import { SubeStokUyariKutusu } from './SubeStokUyariKutusu';
import { MutfakGecmisSiparislerBolumu } from './MutfakGecmisSiparislerBolumu';
import { useOtomatikMesaiTakibi } from '@/src/MalzemeCekmeceleri/Mutfak/useOtomatikMesaiTakibi';
import { etkinHazirlikSuresiMetniOlustur } from '@/src/MalzemeCekmeceleri/Mutfak/calismaSaatleriYardimcisi';
import { useMutfakAbonelikleri } from '@/src/MalzemeCekmeceleri/Mutfak/useMutfakAbonelikleri';
import { MutfakAbonelikSekmesi } from './MutfakAbonelikSekmesi';

function telefonRakamTemizle(tel?: string): string {
  if (!tel) return '';
  const rakam = tel.replace(/\D/g, '');
  if (rakam.startsWith('90') && rakam.length === 12) return rakam.slice(2);
  if (rakam.startsWith('0') && rakam.length === 11) return rakam.slice(1);
  return rakam;
}

function kayitBuMutfagaAitMi(
  kayitMutfakId: string | undefined,
  mutfakIdVeyaListe: string | string[]
): boolean {
  if (!kayitMutfakId) return false;
  if (Array.isArray(mutfakIdVeyaListe)) {
    return mutfakIdVeyaListe.some((id) => Boolean(id) && kayitMutfakId === id);
  }
  if (!mutfakIdVeyaListe) return false;
  return kayitMutfakId === mutfakIdVeyaListe;
}

function mutfakDokumaniKullaniciyaAitMi(
  doc: any,
  hedefKimlik: string,
  kullaniciTelefon?: string
): boolean {
  if (!doc) return false;
  const docId = doc.id || doc.kimlik;
  if (kayitBuMutfagaAitMi(docId, hedefKimlik)) return true;
  if (doc.kimlik && kayitBuMutfagaAitMi(doc.kimlik, hedefKimlik)) return true;
  if (doc.sahip_id && kayitBuMutfagaAitMi(doc.sahip_id, hedefKimlik)) return true;
  const temizKullaniciTel = telefonRakamTemizle(kullaniciTelefon);
  const temizDocTel = telefonRakamTemizle(doc.telefon);
  return Boolean(temizKullaniciTel && temizDocTel && temizKullaniciTel === temizDocTel);
}

export const MutfakPaneli: React.FC = () => {
  const { aktifKullanici, cikisYap } = kullaniciHafizasiKullan();
  const [mutfakAcik, setMutfakAcik] = useState<boolean>(() => !canliFirebaseAktifMi());
  const [durumGuncelleniyor, setDurumGuncelleniyor] = useState(false);
  const [mutfakKaydi, setMutfakKaydi] = useState<any>(null);

  const [aktifSekme, setAktifSekme] = useState<MutfakAnaSekme>(() => {
    try {
      if (sessionStorage.getItem('afyon_yeni_kayit_menu') === '1') {
        sessionStorage.removeItem('afyon_yeni_kayit_menu');
        return 'menum';
      }
    } catch {}
    return 'siparisler';
  });
  const [kazancAltSekme, setKazancAltSekme] = useState<'cuzdan' | 'tamamlanan'>('cuzdan');
  const [yemekModalAcik, setYemekModalAcik] = useState(false);
  const [duzenlenenYemek, setDuzenlenenYemek] = useState<Yemek | null>(null);
  const [iptalModalSiparis, setIptalModalSiparis] = useState<{ id: string; kodu: string } | null>(null);
  const [guncellemeSayaci, setGuncellemeSayaci] = useState(0);
  const [tamamlananKoleksiyonSiparisleri, setTamamlananKoleksiyonSiparisleri] = useState<any[]>([]);
  const [menuArama, setMenuArama] = useState('');
  const [seciliMenuKategori, setSeciliMenuKategori] = useState('Tümü');
  const [stokDegisenYemekId, setStokDegisenYemekId] = useState<string | null>(null);
  const [cokluMenuModalAcik, setCokluMenuModalAcik] = useState(false);
  const [duzenlenecekCokluMenu, setDuzenlenecekCokluMenu] = useState<CokluMenuTipi | null>(null);
  const [stokDegisenCokluMenuId, setStokDegisenCokluMenuId] = useState<string | null>(null);
  const [silinecekCokluMenuId, setSilinecekCokluMenuId] = useState<string | null>(null);
  const [stokPlanlayiciAcik, setStokPlanlayiciAcik] = useState(false);
  const [molaModalAcik, setMolaModalAcik] = useState(false);
  const [kapakGorselHatali, setKapakGorselHatali] = useState(false);
  const [dukkanAcikBolumIstegi, setDukkanAcikBolumIstegi] = useState<{
    bolum: DukkanBolumu;
    tetik: number;
  } | null>(null);
  const [topluIhaleAltSekmeIstegi, setTopluIhaleAltSekmeIstegi] = useState<{
    sekme: 'ihaleler' | 'islerim';
    tetik: number;
  } | null>(null);
  const [belgeHatirlatmaTetik, setBelgeHatirlatmaTetik] = useState(0);
  const [kapakYenilemeTetik, setKapakYenilemeTetik] = useState(0);
  const kilitliBelgeAlaniRef = useRef<HTMLDivElement>(null);
  const kacirilanTaleplerAlaniRef = useRef<HTMLDivElement>(null);
  const islenenStokSiparisleriRef = useRef<Set<string>>(new Set());
  const iadeEdilenStokSiparisleriRef = useRef<Set<string>>(new Set());
  const manuelDurumDegisimiSonZamanRef = useRef<number>(0);

  const kullaniciHamMutfakId = aktifKullanici?.kimlik || aktifKullanici?.id || '';
  const mutfakId = mutfakKaydi?.id || mutfakKaydi?.kimlik || kullaniciHamMutfakId;
  const gecerliMutfakKimlikleri = useMemo(
    () =>
      Array.from(
        new Set(
          [mutfakId, mutfakKaydi?.id, mutfakKaydi?.kimlik, kullaniciHamMutfakId].filter(
            Boolean
          ) as string[]
        )
      ),
    [mutfakId, mutfakKaydi?.id, mutfakKaydi?.kimlik, kullaniciHamMutfakId]
  );

  const mutfakAdi =
    mutfakKaydi?.mutfak_adi ||
    mutfakKaydi?.ad ||
    (aktifKullanici?.isletme_adi || aktifKullanici?.ad_soyad || 'Afyon Ev Lezzetleri');

  const oturumYetkiliMi = Boolean(aktifKullanici && mutfakRoluMu(aktifKullanici.rol));
  const hesapDurumu = useMemo(
    () => (aktifKullanici ? mutfakHesapDurumuKontrolEt(aktifKullanici, mutfakKaydi) : { izinli: false, sebep: 'yetkisiz_rol' as const }),
    [aktifKullanici, mutfakKaydi]
  );

  const askidaMi = hesapDurumu.sebep === 'askida';
  const reddedildiMi = hesapDurumu.sebep === 'reddedildi';
  const onayBekliyorMu = hesapDurumu.sebep === 'onaysiz';
  const mutfakDurumYuklendiMi = !canliFirebaseAktifMi() || Boolean(mutfakKaydi);
  const operasyonKilitliMi = !hesapDurumu.izinli;
  const canliOperasyonYetkiliMi = oturumYetkiliMi && mutfakDurumYuklendiMi && hesapDurumu.izinli;

  // 🔔 Kaçırılan Siparişler (Yalnızca bu mutfağa ait, müşteri telefon ve adresi maskelenmiş, canlı zilli)
  const {
    kacirilanTalepler,
    toplamKacirilanTutar,
    yukleniyor: kacirilanlarYukleniyor,
    yeniKacirilanUyarisi,
    kacirilanUyarisiKapat,
  } = useMutfakKacirilanSiparisler(mutfakId, {
    aktifMi: Boolean(aktifKullanici) && mutfakDurumYuklendiMi,
    ekMutfakKimlikleri: gecerliMutfakKimlikleri,
  });

  const eksikBelgeAnalizi = useMemo(
    () => eksikBelgeDurumuAnalizEt(mutfakId, mutfakKaydi, aktifKullanici),
    [mutfakId, mutfakKaydi, aktifKullanici, belgeHatirlatmaTetik]
  );

  const ucBelgeOnayliMi = useMemo(
    () => mutfakUcBelgeOnayliMi(mutfakKaydi, aktifKullanici),
    [mutfakKaydi, aktifKullanici]
  );

  const topluIhaleYonetimi = useTopluSiparisIhaleleri(mutfakId, mutfakAdi, mutfakKaydi, {
    aktifMi: canliOperasyonYetkiliMi,
    ekMutfakKimlikleri: gecerliMutfakKimlikleri,
  });

  const abonelikYonetimi = useMutfakAbonelikleri(mutfakId, {
    aktifMi: canliOperasyonYetkiliMi,
  });

  const sistemBildirimYonetimi = useSistemBildirimleri(mutfakId, {
    aktifMi: oturumYetkiliMi && mutfakDurumYuklendiMi,
    ekMutfakKimlikleri: gecerliMutfakKimlikleri,
  });

  const satisKilitliMi = operasyonKilitliMi || hesapDurumu.satisIzinliMi === false;
  const canliSatisYetkiliMi = canliOperasyonYetkiliMi && !satisKilitliMi;

  const kacirilanSiparisOzeti = useMemo(
    () => kacirilanSiparisOzetGetir(mutfakKaydi, kacirilanTalepler),
    [mutfakKaydi, kacirilanTalepler]
  );

  const kacirilanTaleplereGit = () => {
    if (operasyonKilitliMi) {
      kacirilanTaleplerAlaniRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    setAktifSekme('kacirilanlar');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const {
    molaBitisAlarmiAcik,
    molaBitisSaatiMetni,
    kalanSureMetni: molaKalanSureMetni,
    alarmiSustur: molaAlarmiSustur,
  } = useMutfakMolaTakibi({
    aktifMi: canliSatisYetkiliMi,
    mutfakId,
    mutfakKaydi,
    onDukkanAcildi: () => setMutfakAcik(true),
  });

  useOtomatikMesaiTakibi({
    mutfakId,
    mutfakKaydi,
    mutfakAcik,
    satisKilitliMi,
    otomatikAktifMi: canliSatisYetkiliMi && mutfakKaydi?.otomatik_saat_aktif_mi === true,
    manuelDurumDegisimiSonZamanRef,
    onYerelDurumGuncelle: setMutfakAcik,
  });

  const belgeEkraninaGit = () => {
    if (operasyonKilitliMi) {
      kilitliBelgeAlaniRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    setAktifSekme('dukkanim');
    setDukkanAcikBolumIstegi({ bolum: 'belgeler', tetik: Date.now() });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const eksikBelgeUcGunlukErtele = () => {
    const yeniIso = eksikBelgeHatirlatmaZamaniKaydet(mutfakId);
    setBelgeHatirlatmaTetik((n) => n + 1);
    if (canliFirebaseAktifMi() && mutfakKaydi && (mutfakKaydi.id || mutfakId)) {
      const hedefId = mutfakKaydi.id || mutfakId;
      belgeKaydet('mutfaklar', hedefId, {
        belgeler: {
          ...(mutfakKaydi.belgeler || {}),
          sonHatirlatmaTarihi: yeniIso,
        },
      }).catch(() => {});
    }
  };

  const {
    siparisler: canliSiparisler,
    yukleniyor: canliSiparislerYukleniyor,
    yenile: siparisleriYenile,
  } = useMusteriSiparisleri(
    undefined,
    undefined,
    canliOperasyonYetkiliMi,
    gecerliMutfakKimlikleri
  );

  // Mutfak kaydını hedefli canlı dinle (puan, mahalle, açık/kapalı durumu, onay durumu, teslimat ayarları)
  useEffect(() => {
    if (!oturumYetkiliMi || !canliFirebaseAktifMi() || !kullaniciHamMutfakId) return;

    let aktif = true;
    let abonelikDurdur = () => {};

    const mutfakDinlemeyiBaslat = async () => {
      let hedefBelgeId = kullaniciHamMutfakId;

      const dogrudanDoc = await belgeGetir<any>('mutfaklar', kullaniciHamMutfakId);
      if (dogrudanDoc && (dogrudanDoc.id || dogrudanDoc.kimlik) !== 'yonetici_patron_01') {
        hedefBelgeId = dogrudanDoc.id || dogrudanDoc.kimlik || kullaniciHamMutfakId;
      } else {
        const sahipEslesmeleri = await koleksiyonFiltreliGetir<any>(
          'mutfaklar',
          'sahip_id',
          '==',
          kullaniciHamMutfakId,
          5
        );
        const sahipDoc = sahipEslesmeleri.find((m) => (m.id || m.kimlik) !== 'yonetici_patron_01');
        if (sahipDoc) {
          hedefBelgeId = sahipDoc.id || sahipDoc.kimlik;
        } else if (aktifKullanici?.telefon) {
          const telAdaylari = telefonAdaylariniUret(aktifKullanici.telefon);
          const telEslesmeleri = await koleksiyonFiltreliGetir<any>(
            'mutfaklar',
            'telefon',
            'in',
            telAdaylari,
            5
          );
          const telDoc = telEslesmeleri.find(
            (m) =>
              (m.id || m.kimlik) !== 'yonetici_patron_01' &&
              mutfakDokumaniKullaniciyaAitMi(m, kullaniciHamMutfakId, aktifKullanici?.telefon)
          );
          if (telDoc) {
            hedefBelgeId = telDoc.id || telDoc.kimlik;
          }
        }
      }

      if (!aktif) return;

      abonelikDurdur = belgeCanliDinle<any>('mutfaklar', hedefBelgeId, (bulunan) => {
        if (!aktif || !bulunan || (bulunan.id || bulunan.kimlik) === 'yonetici_patron_01') return;
        const normalizeKayit = { ...bulunan, id: hedefBelgeId };
        setMutfakKaydi(normalizeKayit);
        setMutfakAcik(normalizeKayit.acik_mi === true);
      });
    };

    mutfakDinlemeyiBaslat();

    return () => {
      aktif = false;
      abonelikDurdur();
    };
  }, [oturumYetkiliMi, kullaniciHamMutfakId, aktifKullanici?.telefon]);

  // Yalnızca askıya alınan veya reddedilen hesaplarda dükkanın açık kalmasını engelle
  useEffect(() => {
    if (!mutfakDurumYuklendiMi || !operasyonKilitliMi) return;
    if (mutfakAcik) {
      setMutfakAcik(false);
    }
    if (mutfakKaydi?.acik_mi === true && canliFirebaseAktifMi()) {
      const hedefId = mutfakKaydi?.id || mutfakKaydi?.kimlik;
      if (hedefId && hedefId !== 'yonetici_patron_01') {
        belgeKaydet('mutfaklar', hedefId, { acik_mi: false }).catch(() => {});
      }
    }
  }, [mutfakDurumYuklendiMi, operasyonKilitliMi, mutfakAcik, mutfakKaydi?.acik_mi, mutfakKaydi?.id, mutfakKaydi?.kimlik]);

  // 🔔 Canlı Sipariş Zil & İptal Alarmı Dedektörü (tek siparisler dinleyicisini paylaşır)
  const { yeniSiparisUyarisi, iptalSiparisUyarisi, uyariKapat, iptalUyarisiKapat } = useMutfakBildirimleri(mutfakId, {
    aktifMi: canliSatisYetkiliMi,
    ekMutfakKimlikleri: gecerliMutfakKimlikleri,
    tumMutfaklariDinle: false,
    hariciSiparisler: canliSiparisler,
    hariciYukleniyor: canliSiparislerYukleniyor,
  });

  // 🍱 Çoklu Menüler (coklu_menuler koleksiyonu)
  const { menuler: cokluMenuler } = useMutfakCokluMenuleri(
    mutfakId,
    canliOperasyonYetkiliMi,
    gecerliMutfakKimlikleri
  );

  // Mutfak açıkken ekranın otomatik kilitlenmesini önle
  useEffect(() => {
    if (!canliSatisYetkiliMi || !mutfakAcik) return;
    return ekranUyanikTutBaslat();
  }, [canliSatisYetkiliMi, mutfakAcik]);

  // Android APK arka plan sipariş dinleme servisini canlı oturumla senkronize et
  useEffect(() => {
    if (!oturumYetkiliMi || !mutfakId) {
      androidOturumKapatBildir();
      return;
    }
    const ekKimlikler = [mutfakKaydi?.id, mutfakKaydi?.kimlik].filter(Boolean) as string[];
    androidMutfakOturumBildir({
      mutfakId,
      mutfakAdi,
      acikMi: canliSatisYetkiliMi && mutfakAcik,
      ekKimlikler,
      tumMutfaklar: false,
    });
    androidZilTercihiniSenkronizeEt();
  }, [oturumYetkiliMi, canliSatisYetkiliMi, mutfakId, mutfakAdi, mutfakAcik, mutfakKaydi?.id, mutfakKaydi?.kimlik, aktifKullanici?.rol]);

  // Web/PWA oturumu açıldığında FCM bildirim izni isteyip token'ı doğru hedef_tablo / hedef_id altına kaydet
  useEffect(() => {
    if (!oturumYetkiliMi || !aktifKullanici) return;
    const hedefTablo = fcmHedefTabloBelirle(aktifKullanici.rol);
    const hedefKayitId =
      hedefTablo === 'mutfaklar'
        ? mutfakKaydi?.id || mutfakKaydi?.kimlik || aktifKullanici.mutfak_id || mutfakId
        : undefined;
    void fcmBildirimleriniBaslatVeTokenKaydet({
      kullanici: aktifKullanici,
      hedefKayitId,
    });
  }, [oturumYetkiliMi, aktifKullanici, mutfakId, mutfakKaydi?.id, mutfakKaydi?.kimlik]);

  useEffect(() => {
    setKapakGorselHatali(false);
  }, [mutfakKaydi?.gorsel_url, kapakYenilemeTetik]);

  useEffect(() => {
    const kapakYenile = () => {
      setKapakGorselHatali(false);
      setKapakYenilemeTetik((n) => n + 1);
    };
    window.addEventListener('afyon_mutfak_kapak_guncellendi', kapakYenile);
    return () => window.removeEventListener('afyon_mutfak_kapak_guncellendi', kapakYenile);
  }, []);

  const [canliYemekler, setCanliYemekler] = useState<Yemek[]>([]);

  useEffect(() => {
    if (!canliOperasyonYetkiliMi || !canliFirebaseAktifMi() || !mutfakId) return;

    const abonelikDurdur = koleksiyonFiltreliCanliDinle<Yemek>(
      'yemekler',
      'mutfak_id',
      'in',
      gecerliMutfakKimlikleri,
      (tum) => {
        const buMutfak = tum.filter((y) =>
          kayitBuMutfagaAitMi(y.mutfak_id || (y as any).mutfakId, gecerliMutfakKimlikleri)
        );
        setCanliYemekler(buMutfak);
      },
      300
    );

    return () => abonelikDurdur();
  }, [mutfakId, gecerliMutfakKimlikleri, guncellemeSayaci, canliOperasyonYetkiliMi]);

  // Tamamlanan siparişleri canlı dinle
  useEffect(() => {
    if (!canliOperasyonYetkiliMi || !canliFirebaseAktifMi() || !mutfakId) return;

    const abonelikDurdur = koleksiyonFiltreliCanliDinle<any>(
      'tamamlanan_siparisler',
      'mutfak_id',
      'in',
      gecerliMutfakKimlikleri,
      (tum) => {
        const buMutfak = tum.filter((s) =>
          kayitBuMutfagaAitMi(s.mutfak_id || s.mutfakId, gecerliMutfakKimlikleri)
        );
        setTamamlananKoleksiyonSiparisleri(buMutfak);
      },
      300
    );

    return () => abonelikDurdur();
  }, [mutfakId, gecerliMutfakKimlikleri, canliOperasyonYetkiliMi]);

  // Bu mutfağa ait siparişler (çapraz mutfak sızıntısı engellendi)
  const buMutfaginCanliSiparisleri = useMemo(
    () =>
      canliSiparisler.filter((s) =>
        kayitBuMutfagaAitMi(s.mutfak_id || (s as any).mutfakId, gecerliMutfakKimlikleri)
      ),
    [canliSiparisler, gecerliMutfakKimlikleri]
  );

  const iptalDurumuMu = (durum?: string) => {
    const d = String(durum || '').toLowerCase().trim();
    return d === 'iptal' || d === 'iptal_edildi' || d === 'reddedildi';
  };

  const tamamlandiDurumuMu = (durum?: string) => {
    const d = String(durum || '').toLowerCase().trim();
    return d === 'teslim_edildi' || d === 'tamamlandi';
  };

  const tamamlananArsivAnahtarlari = useMemo(() => {
    const set = new Set<string>();
    tamamlananKoleksiyonSiparisleri.forEach((s) => {
      const id = String(s?.id || s?.kimlik || '').trim();
      const kod = String(s?.siparis_kodu || s?.siparisKodu || '').trim();
      if (id) set.add(id);
      if (kod) set.add(kod);
    });
    return set;
  }, [tamamlananKoleksiyonSiparisleri]);

  // Aktif Ocak & Fırın siparişleri (teslim edilmiş, iptal edilmiş veya arşive düşmüş olanlar hariç)
  const aktifMutfakSiparisleri = useMemo(
    () =>
      buMutfaginCanliSiparisleri.filter((s) => {
        if (tamamlandiDurumuMu(s.durum) || iptalDurumuMu(s.durum)) return false;
        const id = String(s?.id || (s as any)?.kimlik || '').trim();
        const kod = String(s?.siparis_kodu || (s as any)?.siparisKodu || '').trim();
        if ((id && tamamlananArsivAnahtarlari.has(id)) || (kod && tamamlananArsivAnahtarlari.has(kod))) {
          return false;
        }
        return true;
      }),
    [buMutfaginCanliSiparisleri, tamamlananArsivAnahtarlari]
  );

  const kuryeTakibiGerekliMi = useMemo(
    () =>
      canliOperasyonYetkiliMi &&
      aktifMutfakSiparisleri.some(
        (s) =>
          s.durum === 'paketlendi' ||
          s.durum === 'hazir' ||
          s.durum === 'teslime_hazir' ||
          s.durum === 'kuryede' ||
          s.durum === 'yolda' ||
          Boolean(s.kurye_id || s.kuryeId)
      ),
    [canliOperasyonYetkiliMi, aktifMutfakSiparisleri]
  );

  const canliKuryeKonumlari = useCanliKuryeKonumlari(kuryeTakibiGerekliMi);

  // Tamamlanan ve İptal edilen sipariş geçmişi (iki koleksiyondan tekilleştirilmiş)
  const tamamlananVeGecmisSiparisler = useMemo(() => {
    const harita = new Map<string, any>();

    tamamlananKoleksiyonSiparisleri.forEach((s) => {
      const anahtar = s.siparis_kodu || s.siparisKodu || s.id;
      if (anahtar) harita.set(anahtar, s);
    });

    buMutfaginCanliSiparisleri
      .filter((s) => s.durum === 'teslim_edildi' || iptalDurumuMu(s.durum))
      .forEach((s) => {
        const anahtar = s.siparis_kodu || s.siparisKodu || s.id;
        if (anahtar && !harita.has(anahtar)) {
          harita.set(anahtar, s);
        }
      });

    return Array.from(harita.values());
  }, [tamamlananKoleksiyonSiparisleri, buMutfaginCanliSiparisleri]);

  // Gerçek toplam ciro & komisyon (iptal edilenler hariç, teslim edilenler DAHİL)
  const { toplamGecerliCiro, toplamKayitliKomisyon, gecerliSiparisListesi } = useMemo(() => {
    const harita = new Map<string, any>();

    [...buMutfaginCanliSiparisleri, ...tamamlananKoleksiyonSiparisleri].forEach((s) => {
      if (iptalDurumuMu(s.durum)) return;
      const anahtar = s.siparis_kodu || s.siparisKodu || s.id;
      if (anahtar) harita.set(anahtar, s);
    });

    let ciro = 0;
    let komisyon = 0;
    harita.forEach((s) => {
      const { urunTutari } = siparisTutarBilesenleriniCoz(s);
      ciro += urunTutari;
      komisyon += Number(s.komisyon_tutari || 0) + Number(s.platform_bedeli || 0);
    });

    return {
      toplamGecerliCiro: Math.round(ciro * 100) / 100,
      toplamKayitliKomisyon: Math.round(komisyon * 100) / 100,
      gecerliSiparisListesi: Array.from(harita.values()),
    };
  }, [buMutfaginCanliSiparisleri, tamamlananKoleksiyonSiparisleri]);

  const mutfakYemekleri = canliYemekler;
  const minSiparisTutari = Number(mutfakKaydi?.min_siparis_tutari ?? 100);

  // Şube tezgah stoklarını salt-okunur takip ederek ortak ürünlerde uyarı üretir
  const subeStokUyarilari = useSubeStokUyarilari(mutfakId, mutfakYemekleri, {
    aktifMi: canliOperasyonYetkiliMi,
    ekMutfakKimlikleri: gecerliMutfakKimlikleri,
  });

  const kritikStokSayisi = useMemo(() => {
    return mutfakYemekleri.filter((y) => {
      const analiz = yemekStokVeMinSepetAnalizEt(y, minSiparisTutari);
      return analiz.kritikAzMi || analiz.minSepetAltindaMi;
    }).length;
  }, [mutfakYemekleri, minSiparisTutari]);

  // Gelen siparişlere göre günlük kalan stoğu otomatik düşür, iptalde geri iade et
  useEffect(() => {
    if (!canliOperasyonYetkiliMi || mutfakYemekleri.length === 0 || buMutfaginCanliSiparisleri.length === 0) {
      return;
    }

    buMutfaginCanliSiparisleri.forEach((sip) => {
      if (!sip?.id) return;

      if (
        !iptalDurumuMu(sip.durum) &&
        sip.durum !== 'teslim_edildi' &&
        sip.stok_dusuldu_mu !== true &&
        !islenenStokSiparisleriRef.current.has(sip.id)
      ) {
        islenenStokSiparisleriRef.current.add(sip.id);
        siparisStokDusumuUygula(sip, mutfakYemekleri).catch(() => {
          islenenStokSiparisleriRef.current.delete(sip.id);
        });
      }

      if (
        iptalDurumuMu(sip.durum) &&
        sip.stok_dusuldu_mu === true &&
        sip.stok_iade_edildi_mi !== true &&
        !iadeEdilenStokSiparisleriRef.current.has(sip.id)
      ) {
        iadeEdilenStokSiparisleriRef.current.add(sip.id);
        siparisStokIadeUygula(sip.id).catch(() => {
          iadeEdilenStokSiparisleriRef.current.delete(sip.id);
        });
      }
    });
  }, [canliOperasyonYetkiliMi, buMutfaginCanliSiparisleri, mutfakYemekleri]);

  const menuKategorileri = useMemo(() => {
    const set = new Set<string>(['Tümü']);
    mutfakYemekleri.forEach((y) => {
      if (y.kategori) set.add(y.kategori);
    });
    return Array.from(set);
  }, [mutfakYemekleri]);

  const filtrelenmisYemekler = useMemo(() => {
    const aranan = menuArama.trim().toLowerCase();
    return mutfakYemekleri.filter((y) => {
      const kategoriUygun = seciliMenuKategori === 'Tümü' || y.kategori === seciliMenuKategori;
      const aramaUygun =
        !aranan ||
        (y.baslik || '').toLowerCase().includes(aranan) ||
        (y.kategori || '').toLowerCase().includes(aranan);
      return kategoriUygun && aramaUygun;
    });
  }, [mutfakYemekleri, menuArama, seciliMenuKategori]);

  const toggleMutfakDurumu = async () => {
    if (!mutfakDurumYuklendiMi || durumGuncelleniyor || operasyonKilitliMi || satisKilitliMi) {
      return;
    }
    manuelDurumDegisimiSonZamanRef.current = Date.now();
    const oncekiDurum = mutfakAcik;
    const yeniDurum = !oncekiDurum;
    setMutfakAcik(yeniDurum);

    if (canliFirebaseAktifMi() && mutfakId && mutfakId !== 'yonetici_patron_01') {
      setDurumGuncelleniyor(true);
      try {
        let mutfak = mutfakKaydi;
        if (!mutfak) {
          mutfak = await belgeGetir<any>('mutfaklar', mutfakId);
        }
        const hedefId = mutfak?.id || mutfak?.kimlik || mutfakId;
        const guncellemeVerisi = yeniDurum
          ? { acik_mi: true, mola_durumu: false, mola_bitis_zamani: null, otomatik_kapandi_mi: false }
          : { acik_mi: false, otomatik_kapandi_mi: false };

        const kaydedildi = await belgeKaydet(
          'mutfaklar',
          hedefId,
          mutfak
            ? guncellemeVerisi
            : { id: hedefId, ad: mutfakAdi, ...guncellemeVerisi }
        );
        if (!kaydedildi) {
          setMutfakAcik(oncekiDurum);
        }
      } catch (err) {
        console.warn('Mutfak durum güncelleme hatası:', err);
        setMutfakAcik(oncekiDurum);
      } finally {
        setDurumGuncelleniyor(false);
      }
    }
  };

  const yemekHizliStokDegistir = async (yemek: Yemek) => {
    const suAnSatista = yemek.stokta_var_mi !== false && yemek.tukendi_mi !== true;
    const yeniSatista = !suAnSatista;
    setStokDegisenYemekId(yemek.id);

    try {
      const guncelleme: any = {
        stokta_var_mi: yeniSatista,
        tukendi_mi: !yeniSatista,
      };
      if (yeniSatista && yemek.sinirsiz_stok !== true && typeof yemek.gunluk_stok === 'number' && Number(yemek.kalan_stok ?? 0) <= 0) {
        guncelleme.kalan_stok = Math.max(1, Number(yemek.gunluk_stok));
      }
      if (canliFirebaseAktifMi()) {
        await belgeKaydet('yemekler', yemek.id, guncelleme);
      }
      urunSeoTetikleArkaPlanda({
        urunId: yemek.id,
        mutfakId: yemek.mutfak_id || mutfakId,
        oncekiVeri: yemek,
        yeniVeri: { ...yemek, ...guncelleme },
      });
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('afyon_yemekler_guncellendi'));
      }
    } finally {
      setStokDegisenYemekId(null);
    }
  };

  const cokluMenuHizliStokDegistir = async (menu: CokluMenuTipi) => {
    const suAnSatista = menu.stokta_var_mi !== false && menu.tukendi_mi !== true;
    setStokDegisenCokluMenuId(menu.id);
    try {
      await cokluMenuStokDegistir(menu.id, !suAnSatista);
    } finally {
      setStokDegisenCokluMenuId(null);
    }
  };

  const cokluMenuKaliciSil = async (menuId: string) => {
    await cokluMenuSil(menuId);
    setSilinecekCokluMenuId(null);
  };

  if (!aktifKullanici || !mutfakRoluMu(aktifKullanici.rol)) {
    return <MutfakGirisEkrani />;
  }

  const mutfakPuani = Number(mutfakKaydi?.puan || 5.0).toFixed(1);
  const mutfakKonumu =
    mutfakKaydi?.mahalle ||
    mutfakKaydi?.adres ||
    `${aktifKullanici?.ilce || 'Merkez'}, Afyonkarahisar`;
  const logoSrc = '/assets/aistudio/image_48081a60_bc73ebae.jpg';
  const kapakAyarlari = mutfakKaydindanKapakOku(mutfakKaydi, aktifKullanici, mutfakId);
  const mutfakKapakSrc = gorselUrlGuvenliYap(kapakAyarlari.gorsel_url);
  const mutfakKapakOdak = `${kapakAyarlari.kapak_konum_x}% ${kapakAyarlari.kapak_konum_y}%`;

  return (
    <div className="w-full min-h-screen bg-[#0C020E] text-gray-200 select-none pb-24 md:pb-16">
      {/* 🔔 YENİ SİPARİŞ CANLI FLAŞ BİLDİRİMİ & ZİL ALARMI */}
      <MutfakYeniSiparisUyarisi
        uyari={yeniSiparisUyarisi}
        onKapat={uyariKapat}
        onSipariseGit={() => setAktifSekme('siparisler')}
      />

      {/* 📢 YENİ TOPLU İHALE CANLI BİLDİRİMİ & ZİL ALARMI */}
      <MutfakTopluIhaleUyarisi
        uyari={topluIhaleYonetimi.yeniIhaleUyarisi}
        onKapat={topluIhaleYonetimi.ihaleUyarisiKapat}
        onIhalelereGit={() => {
          setAktifSekme('toplu_ihaleler');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* ✅ TOPLU SİPARİŞ ÖDEME ONAYI GELDİĞİ UYARISI */}
      <MutfakTopluOdemeOnayUyarisi
        uyari={topluIhaleYonetimi.odemeOnayUyarisi}
        onKapat={topluIhaleYonetimi.odemeOnayUyarisiKapat}
        onIslerimeGit={() => {
          setAktifSekme('toplu_ihaleler');
          setTopluIhaleAltSekmeIstegi((prev) => ({
            sekme: 'islerim',
            tetik: (prev?.tetik || 0) + 1,
          }));
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {/* 🛑 MÜŞTERİ SİPARİŞ İPTAL & İADE ACİL ALARMI */}
      <MutfakSiparisIptalUyarisi
        uyari={iptalSiparisUyarisi}
        onKapat={iptalUyarisiKapat}
        onGecmiseGit={() => {
          setAktifSekme('kazanc');
          setKazancAltSekme('tamamlanan');
        }}
      />

      {/* ⚠️ KAÇIRILAN SİPARİŞ ACİL FLAŞ BİLDİRİMİ & ZİL ALARMI */}
      <MutfakKacirilanSiparisUyarisi
        uyari={yeniKacirilanUyarisi}
        mutfakAcik={mutfakAcik}
        onKapat={kacirilanUyarisiKapat}
        onDukkaniAc={
          !satisKilitliMi
            ? () => {
                toggleMutfakDurumu();
                kacirilanUyarisiKapat();
              }
            : undefined
        }
        onEvraklaraGit={belgeEkraninaGit}
        onTalepleriIncele={kacirilanTaleplereGit}
      />

      {/* ⏰ MOLA SÜRESİ BİTİŞ KESİNTİSİZ ALARMI */}
      <MutfakMolaBitisAlarmi
        acik={molaBitisAlarmiAcik}
        bitisSaati={molaBitisSaatiMetni}
        mutfakAdi={mutfakAdi}
        onOnaylaVeSustur={molaAlarmiSustur}
      />

      {/* 📲 APK OTOMATİK GÜNCELLEME UYARISI (Yalnızca Android Uygulamasında Görünür) */}
      <ApkGuncellemeUyarisi />

      {/* Üst Başlık Barı (Mobilde sadece Mutfak Adı + Aç/Kapa butonu, masaüstünde tam kontroller) */}
      <header className="bg-[#180A1F] border-b border-[#3E1646] px-3.5 sm:px-4 py-3.5 sticky top-0 z-30 backdrop-blur-md">
        <div className="anasayfa-genislik flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3 flex-1 min-w-0">
            {mutfakKapakSrc && !kapakGorselHatali ? (
              <img
                src={mutfakKapakSrc}
                alt={mutfakAdi}
                referrerPolicy="no-referrer"
                className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl object-cover bg-white/10 p-0.5 border border-amber-500/40 shadow-md shrink-0"
                style={{ objectPosition: mutfakKapakOdak }}
                onError={() => {
                  setKapakGorselHatali(true);
                  setTimeout(() => setKapakGorselHatali(false), 2000);
                }}
              />
            ) : (
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-purple-950/70 border border-amber-500/40 shadow-md shrink-0 flex items-center justify-center text-amber-300">
                <Store className="w-5 h-5" />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-white font-black text-sm sm:text-base truncate">
                  {mutfakAdi}
                </h1>
                <span className="hidden sm:inline-block text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0">
                  ★ {mutfakPuani}
                </span>
                {mutfakDurumYuklendiMi && (
                  ucBelgeOnayliMi ? (
                    <span className="hidden sm:inline-block text-[10px] px-2 py-0.5 rounded-full bg-emerald-950/90 text-emerald-300 border border-emerald-700 font-bold shrink-0">
                      ✓ Onaylı
                    </span>
                  ) : (
                    <span className="hidden sm:inline-block text-[10px] px-2 py-0.5 rounded-full bg-amber-950/90 text-amber-300 border border-amber-700 font-bold shrink-0">
                      ⚠️ Belge Bekliyor
                    </span>
                  )
                )}
              </div>
              <p
                className={`text-[11px] sm:text-xs truncate ${
                  askidaMi || reddedildiMi
                    ? 'text-rose-400 font-bold'
                    : 'text-purple-300'
                }`}
              >
                {askidaMi
                  ? '⏸ Mutfağınız Geçici Askıda'
                  : reddedildiMi
                  ? '✕ Başvuru Revizyonu Gerekli'
                  : `${mutfakKonumu}`}
              </p>
            </div>
          </div>

          {/* Sağ Alan: Masaüstünde Sesli Asistan + Zil, tüm ekranlarda Bildirim Zili + Aç/Kapa */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="hidden lg:flex items-center gap-2">
              <SesliAsistanButonu />
              <MutfakZilButonu />
            </div>

            <MutfakSistemBildirimZili
              bildirimler={sistemBildirimYonetimi.bildirimler}
              okunmamisSayi={sistemBildirimYonetimi.okunmamisSayi}
              acilOkunmamisVarMi={sistemBildirimYonetimi.acilOkunmamisVarMi}
              yukleniyor={sistemBildirimYonetimi.yukleniyor}
              onYenile={sistemBildirimYonetimi.yenile}
              onOkunduIsaretle={sistemBildirimYonetimi.okunduIsaretle}
              onTumunuOkunduIsaretle={sistemBildirimYonetimi.tumunuOkunduIsaretle}
              onTopluIhalelereGit={() => {
                setAktifSekme('toplu_ihaleler');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onSiparislerGit={() => {
                setAktifSekme('siparisler');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            {operasyonKilitliMi ? (
              <div
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border shadow-xs bg-rose-950/80 border-rose-500/50 text-rose-200 select-none"
                title={hesapDurumu.hataMesaji || 'Hesap durumu nedeniyle işlem kapalıdır'}
              >
                <Clock className="w-3.5 h-3.5 text-rose-400" />
                <span>{askidaMi ? 'Askıda' : 'Reddedildi'}</span>
              </div>
            ) : (
              <DukkanDurumSwitch
                acikMi={mutfakAcik}
                yukleniyor={!mutfakDurumYuklendiMi}
                islemdeMi={durumGuncelleniyor}
                moladaMi={mutfakKaydi?.mola_durumu === true}
                kilitliMi={satisKilitliMi}
                kilitMetni={onayBekliyorMu ? 'Onay Bekliyor' : 'Satış Kapalı'}
                baslik={
                  satisKilitliMi
                    ? hesapDurumu.hataMesaji || 'Resmi belgeler onaylanana kadar satış kapalıdır'
                    : mutfakAcik
                    ? 'Dükkan açık — kapatmak için kaydırın'
                    : 'Dükkan kapalı — açmak için kaydırın'
                }
                onDegistir={toggleMutfakDurumu}
              />
            )}

            <button
              type="button"
              onClick={() => {
                androidOturumKapatBildir();
                cikisYap();
              }}
              className="hidden md:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-950/60 hover:bg-rose-900/80 border border-rose-800/50 text-rose-300 text-xs font-bold transition-all cursor-pointer"
              title="Güvenli Çıkış Yap"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Güvenli Çıkış</span>
            </button>
          </div>
        </div>
      </header>

      {/* Gövde ve Sekmeler */}
      <main className="anasayfa-genislik px-4 pt-6 space-y-6">
        {/* Askıya Alınma / Başvuru Reddi / Tüm Evraklar Tamamlanınca Onay Bekliyor Uyarı Kartı */}
        <MutfakDurumUyariKarti
          askidaMi={askidaMi}
          reddedildiMi={reddedildiMi}
          onayBekliyorMu={onayBekliyorMu && !eksikBelgeAnalizi.eksikVarMi}
          askiGerekcesi={mutfakKaydi?.aski_gerekcesi || mutfakKaydi?.askiya_alma_nedeni}
          redGerekcesi={mutfakKaydi?.red_gerekcesi || mutfakKaydi?.red_nedeni}
          kacirilanSiparisSayisi={kacirilanSiparisOzeti.sayi}
          kacirilanSiparisTutari={kacirilanSiparisOzeti.toplamTutar}
          onBelgelerimeGit={onayBekliyorMu || reddedildiMi ? belgeEkraninaGit : undefined}
          onKacirilanTaleplereGit={kacirilanTalepler.length > 0 ? kacirilanTaleplereGit : undefined}
        />

        {/* Kapanmayan Eksik Belge Uyarısı + 3 Günde Bir Zil & Bildirim */}
        {mutfakDurumYuklendiMi && eksikBelgeAnalizi.eksikVarMi && (
          <MutfakEksikBelgeUyarisi
            analiz={eksikBelgeAnalizi}
            kacirilanSiparis={kacirilanSiparisOzeti}
            ucGunlukModalAcik={eksikBelgeAnalizi.ucGunlukUyariGerekliMi}
            satisKilitliMi={satisKilitliMi}
            onBelgelerimeGit={belgeEkraninaGit}
            onUcGunlukModalErtele={eksikBelgeUcGunlukErtele}
            onKacirilanTaleplereGit={kacirilanTalepler.length > 0 ? kacirilanTaleplereGit : undefined}
          />
        )}

        {mutfakDurumYuklendiMi && (
          <MutfakEpostaYonetimKarti
            mutfakId={mutfakId}
            mutfakKaydi={mutfakKaydi}
            sadeceEksikseGoster
          />
        )}

        {operasyonKilitliMi ? (
          <div className="space-y-6">
            <div className="bg-[#180A1F] border border-purple-800/60 rounded-2xl p-6 text-center space-y-4">
              <ShieldCheck className="w-10 h-10 text-amber-400 mx-auto opacity-85" />
              <div className="space-y-1.5 max-w-md mx-auto">
                <h2 className="text-base font-extrabold text-white">
                  Operasyon Ekranları Kilitli
                </h2>
                <p className="text-xs text-purple-200/80 leading-relaxed">
                  {onayBekliyorMu || reddedildiMi
                    ? 'Süper Admin onayınız tamamlanana kadar sipariş ve menü ekranları kapalıdır. Bu süre içinde aşağıdan eksik veya güncel belgelerinizi yükleyebilirsiniz.'
                    : 'Hesabınız aktif duruma geçene kadar canlı siparişlere ve yönetim ekranlarına erişim kapalıdır.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  androidOturumKapatBildir();
                  cikisYap();
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-700/70 text-rose-200 text-xs font-bold cursor-pointer transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Güvenli Çıkış Yap</span>
              </button>
            </div>

            {/* 🔥 Kilitli Durumda Kaçırılan Lezzet Talepleri (Evrak tamamlamaya teşvik) */}
            <div ref={kacirilanTaleplerAlaniRef}>
              <KacirilanLezzetTalepleriBolumu
                talepler={kacirilanTalepler}
                toplamTutar={toplamKacirilanTutar}
                yukleniyor={kacirilanlarYukleniyor}
                onEvraklaraGit={belgeEkraninaGit}
              />
            </div>

            {(onayBekliyorMu || reddedildiMi) && (
              <div ref={kilitliBelgeAlaniRef}>
                <MutfakBelgelerSekmesi
                  mutfakId={mutfakId}
                  mutfakAdi={mutfakAdi}
                  mutfakKaydi={mutfakKaydi}
                />
              </div>
            )}
          </div>
        ) : (
          <>
        {/* Masaüstü Ana Sekmeler */}
        <div className="hidden md:flex items-center gap-2.5 pb-2 border-b border-purple-950 overflow-x-auto">
          <button
            type="button"
            onClick={() => setAktifSekme('siparisler')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap transition-all ${
              aktifSekme === 'siparisler'
                ? 'bg-[#6D237A] text-white shadow-md'
                : 'bg-[#180A1F] text-gray-400 hover:text-white border border-[#3E1646]'
            }`}
          >
            <ShoppingBag className="w-4 h-4 text-amber-400" />
            <span>Siparişler ({aktifMutfakSiparisleri.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setAktifSekme('toplu_ihaleler')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap transition-all ${
              aktifSekme === 'toplu_ihaleler'
                ? 'bg-[#6D237A] text-white shadow-md'
                : 'bg-[#180A1F] text-gray-400 hover:text-white border border-[#3E1646]'
            }`}
          >
            <Briefcase className="w-4 h-4 text-amber-400" />
            <span>Toplu İhaleler ({topluIhaleYonetimi.ozet.acikIhaleSayisi})</span>
          </button>

          <button
            type="button"
            onClick={() => setAktifSekme('abonelikler')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap transition-all ${
              aktifSekme === 'abonelikler'
                ? 'bg-[#6D237A] text-white shadow-md'
                : 'bg-[#180A1F] text-gray-400 hover:text-white border border-[#3E1646]'
            }`}
          >
            <CalendarClock className="w-4 h-4 text-amber-400" />
            <span>
              Abonelikler (
              {abonelikYonetimi.onayBekleyenler.length > 0
                ? `${abonelikYonetimi.onayBekleyenler.length} Yeni`
                : abonelikYonetimi.aktifProgramlar.length}
              )
            </span>
          </button>

          <button
            type="button"
            onClick={() => setAktifSekme('kacirilanlar')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap transition-all ${
              aktifSekme === 'kacirilanlar'
                ? 'bg-[#6D237A] text-white shadow-md'
                : 'bg-[#180A1F] text-gray-400 hover:text-white border border-[#3E1646]'
            }`}
          >
            <Flame className="w-4 h-4 text-amber-400" />
            <span>Kaçırılan Siparişler ({kacirilanTalepler.length})</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setAktifSekme('menum');
              setYemekModalAcik(false);
              setDuzenlenenYemek(null);
              setCokluMenuModalAcik(false);
              setDuzenlenecekCokluMenu(null);
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap transition-all ${
              aktifSekme === 'menum'
                ? 'bg-[#6D237A] text-white shadow-md'
                : 'bg-[#180A1F] text-gray-400 hover:text-white border border-[#3E1646]'
            }`}
          >
            <UtensilsCrossed className="w-4 h-4 text-amber-400" />
            <span>Tencere Menüm ({mutfakYemekleri.length + cokluMenuler.length} Çeşit)</span>
            {subeStokUyarilari.uyariSayisi > 0 && (
              <span
                className="px-1.5 py-0.5 rounded-full bg-amber-400 text-purple-950 text-[10px] font-black animate-pulse"
                title="Şube bu ürüne stok girdi, mutfak stoğunu gözden geçirin."
              >
                {subeStokUyarilari.uyariSayisi}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setAktifSekme('kazanc')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap transition-all ${
              aktifSekme === 'kazanc'
                ? 'bg-[#6D237A] text-white shadow-md'
                : 'bg-[#180A1F] text-gray-400 hover:text-white border border-[#3E1646]'
            }`}
          >
            <DollarSign className="w-4 h-4 text-amber-400" />
            <span>Kazancım & Geçmiş ({tamamlananVeGecmisSiparisler.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setAktifSekme('dukkanim')}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer whitespace-nowrap transition-all ${
              aktifSekme === 'dukkanim'
                ? 'bg-[#6D237A] text-white shadow-md'
                : 'bg-[#180A1F] text-gray-400 hover:text-white border border-[#3E1646]'
            }`}
          >
            <Store className="w-4 h-4 text-amber-400" />
            <span>Dükkanım & Ayarlar</span>
          </button>

          {!satisKilitliMi && (
            <button
              type="button"
              onClick={() => setMolaModalAcik(true)}
              className={`ml-auto flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold cursor-pointer whitespace-nowrap transition-all border ${
                mutfakKaydi?.mola_durumu === true
                  ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-md'
                  : 'bg-[#180A1F] hover:bg-[#240D2E] border-[#3E1646] text-amber-300'
              }`}
            >
              <Coffee className="w-4 h-4 text-amber-400" />
              <span>{mutfakKaydi?.mola_durumu === true ? 'Molada • Yönet' : 'Mola Ver'}</span>
            </button>
          )}
        </div>

        {/* Sekme 1: Aktif Gelen Siparişler */}
        {aktifSekme === 'siparisler' && (
          <div className="space-y-4">
            {/* Aktif Mola Uyarısı */}
            {mutfakKaydi?.mola_durumu === true && (
              <div className="bg-amber-500/15 border border-amber-500/50 rounded-2xl p-3.5 flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0">
                    <Coffee className="w-4 h-4 animate-pulse" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-black text-amber-300 flex items-center gap-2 flex-wrap">
                      <span>Mutfağınız Şu An Dinlenme / Mola Modunda</span>
                      {molaKalanSureMetni && (
                        <span className="font-mono tabular-nums text-white bg-black/40 px-2 py-0.5 rounded-lg border border-amber-400/40">
                          Kalan: {molaKalanSureMetni}
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-amber-200/80">
                      {mutfakKaydi?.mola_bitis_zamani
                        ? `Otomatik açılış: ${new Date(mutfakKaydi.mola_bitis_zamani).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })} • Süre dolunca dükkan açılıp alarm çalar.`
                        : 'Yeni sipariş alımı geçici olarak duraklatıldı.'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMolaModalAcik(true)}
                  className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-purple-950 font-black text-xs cursor-pointer shrink-0 transition-all"
                >
                  Molayı Yönet / Bitir
                </button>
              </div>
            )}

            {/* Hızlı Yoğunluk Süresi Çubuğu */}
            {!satisKilitliMi && (
              <div className="bg-[#180A1F] border border-purple-900/60 rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2.5 flex-wrap">
                <div className="flex items-center gap-2 text-xs min-w-0">
                  <Flame
                    className={`w-4 h-4 shrink-0 ${
                      Number(mutfakKaydi?.yogunluk_ek_dk || 0) > 0
                        ? 'text-amber-400 animate-pulse'
                        : 'text-purple-400'
                    }`}
                  />
                  <span className="text-purple-200 font-semibold">
                    Tahmini Hazırlık:{' '}
                    <strong className="text-amber-300">
                      {etkinHazirlikSuresiMetniOlustur(
                        mutfakKaydi?.hazirlanma_suresi,
                        Number(mutfakKaydi?.yogunluk_ek_dk || 0)
                      )}
                    </strong>
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {[0, 15, 30].map((dk) => {
                    const secili = Number(mutfakKaydi?.yogunluk_ek_dk || 0) === dk;
                    return (
                      <button
                        key={dk}
                        type="button"
                        onClick={async () => {
                          const hedefId = mutfakKaydi?.id || mutfakKaydi?.kimlik || mutfakId;
                          if (!hedefId || hedefId === 'yonetici_patron_01') return;
                          const baz = mutfakKaydi?.hazirlanma_suresi || '25-35 dk';
                          const guncelleme = {
                            yogunluk_modu_aktif: dk > 0,
                            yogunluk_ek_dk: dk,
                            etkin_hazirlanma_suresi: etkinHazirlikSuresiMetniOlustur(baz, dk),
                          };
                          setMutfakKaydi((prev: any) => (prev ? { ...prev, ...guncelleme } : prev));
                          if (canliFirebaseAktifMi()) {
                            await belgeKaydet('mutfaklar', hedefId, guncelleme).catch(() => {});
                          }
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-black border cursor-pointer transition-all ${
                          secili
                            ? dk > 0
                              ? 'bg-amber-500 border-amber-400 text-purple-950'
                              : 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                            : 'bg-[#120516] border-purple-800/60 text-gray-300 hover:text-white'
                        }`}
                      >
                        {dk === 0 ? 'Normal' : `+${dk} dk Yoğun`}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Canlı Tencere & Fırın Özeti (Toplu Pişirme Sayacı) */}
            <MutfakPisirmeOzetiKarti siparisler={aktifMutfakSiparisleri} />

            {aktifMutfakSiparisleri.length === 0 ? (
              <div className="py-12 text-center text-gray-400 text-xs bg-[#180A1F] rounded-2xl border border-purple-900/40">
                <ShoppingBag className="w-8 h-8 mx-auto mb-2 text-amber-400 opacity-50" />
                <p>Şu an ocakta bekleyen yeni sipariş bulunmuyor.</p>
              </div>
            ) : (
              aktifMutfakSiparisleri.map((sip) => (
                <MutfakTekliSiparisKarti
                  key={sip.id}
                  siparis={sip}
                  mutfakAdi={mutfakAdi}
                  canliKuryeKonumu={sipariseGoreKuryeKonumuBul(canliKuryeKonumlari, sip)}
                  onYenile={() => {
                    siparisleriYenile();
                    setGuncellemeSayaci((s) => s + 1);
                  }}
                  onIptalAc={setIptalModalSiparis}
                />
              ))
            )}
          </div>
        )}

        {/* Sekme 1.5: Toplu Sipariş İhaleleri */}
        {aktifSekme === 'toplu_ihaleler' && (
          <TopluSiparisIhaleleriSekmesi
            acikIhaleler={topluIhaleYonetimi.acikIhaleler}
            ustlenilenPaylar={topluIhaleYonetimi.ustlenilenPaylar}
            ucBelgeTamOnayliMi={topluIhaleYonetimi.ucBelgeTamOnayliMi}
            toplamBelgeSayisi={topluIhaleYonetimi.belgeOzeti.toplamBelge}
            yukleniyor={topluIhaleYonetimi.yukleniyor}
            yenileniyor={topluIhaleYonetimi.yenileniyor}
            islemdekiTalepId={topluIhaleYonetimi.islemdekiTalepId}
            islemdekiPayId={topluIhaleYonetimi.islemdekiPayId}
            sonHata={topluIhaleYonetimi.sonHata}
            ozet={topluIhaleYonetimi.ozet}
            onYenile={topluIhaleYonetimi.verileriYenile}
            onPayKilitle={topluIhaleYonetimi.payKilitle}
            onPayDurumuGuncelle={topluIhaleYonetimi.payDurumuGuncelle}
            onEvraklaraGit={belgeEkraninaGit}
            altSekmeIstegi={topluIhaleAltSekmeIstegi}
          />
        )}

        {/* Sekme 1.8: Gelen Yemek Abonelikleri & Günlük Öğün Takvimi */}
        {aktifSekme === 'abonelikler' && (
          <MutfakAbonelikSekmesi yonetim={abonelikYonetimi} />
        )}

        {/* Sekme 2: Kaçırılan Siparişler */}
        {aktifSekme === 'kacirilanlar' && (
          <div ref={!operasyonKilitliMi ? kacirilanTaleplerAlaniRef : undefined}>
            <KacirilanLezzetTalepleriBolumu
              talepler={kacirilanTalepler}
              toplamTutar={toplamKacirilanTutar}
              yukleniyor={kacirilanlarYukleniyor}
              onEvraklaraGit={belgeEkraninaGit}
            />
          </div>
        )}

        {/* Sekme 2: Menüm (Liste görünümü veya tam sayfa Yemek / Çoklu Menü Oluşturma sayfaları) */}
        {aktifSekme === 'menum' && (
          yemekModalAcik ? (
            <YeniYemekEklePenceresi
              mutfakId={mutfakId}
              mutfakKaydi={mutfakKaydi}
              onKapat={() => {
                setYemekModalAcik(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onEklendi={(yeniYemek) => {
                setCanliYemekler((prev) => [yeniYemek, ...prev]);
                setGuncellemeSayaci((s) => s + 1);
              }}
            />
          ) : duzenlenenYemek ? (
            <YemekDuzenlemePenceresi
              yemek={duzenlenenYemek}
              mutfakKaydi={mutfakKaydi}
              onKapat={() => {
                setDuzenlenenYemek(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onGuncellendi={() => setGuncellemeSayaci((s) => s + 1)}
              onSilindi={() => setGuncellemeSayaci((s) => s + 1)}
            />
          ) : cokluMenuModalAcik ? (
            <CokluMenuOlusturPenceresi
              mutfakId={mutfakId}
              mutfakAdi={mutfakAdi}
              mutfakKaydi={mutfakKaydi}
              duzenlenecekMenu={duzenlenecekCokluMenu}
              onKapat={() => {
                setCokluMenuModalAcik(false);
                setDuzenlenecekCokluMenu(null);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          ) : (
          <div className="space-y-4">
            {/* 1. ÖNCELİK: Kaydırmadan ilk ekranda kocaman "+ Yeni Yemek Ekle" ve altında "+ Çoklu Menü Oluştur" */}
            <div className="flex flex-col gap-3 bg-[#180A1F] border border-purple-900/60 rounded-2xl p-3.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div>
                  <h2 className="text-sm font-extrabold text-white">
                    Tencere Menüm ({mutfakYemekleri.length} Yemek • {cokluMenuler.length} Çoklu Menü)
                  </h2>
                  <p className="text-[11px] text-purple-300/80">
                    Tekli yemek veya 4-15+ çeşitlik özel çoklu menü oluşturabilirsiniz.
                  </p>
                </div>
                <div className="flex flex-col gap-2 w-full sm:w-auto shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setYemekModalAcik(true);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full sm:w-auto px-5 py-3.5 sm:py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-purple-950 text-sm sm:text-xs font-black flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-amber-500/20 transition-all active:scale-[0.98]"
                  >
                    <Plus className="w-5 h-5 sm:w-4 sm:h-4" />
                    <span>Yeni Yemek Ekle</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDuzenlenecekCokluMenu(null);
                      setCokluMenuModalAcik(true);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="w-full sm:w-auto px-5 py-3 sm:py-2 rounded-xl bg-[#271033] hover:bg-[#351646] border border-amber-500/50 text-amber-300 text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.98]"
                  >
                    <Layers className="w-4 h-4 text-amber-400" />
                    <span>+ Çoklu Menü Oluştur (Sınırsız Çeşit)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStokPlanlayiciAcik(true)}
                    className="w-full sm:w-auto px-5 py-2.5 sm:py-2 rounded-xl bg-[#1E0B27] hover:bg-[#2D103A] border border-purple-700/70 text-purple-100 text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.98]"
                  >
                    <Package className="w-4 h-4 text-amber-400" />
                    <span>Günlük Stok &amp; Kota Planla</span>
                    {(kritikStokSayisi > 0 || subeStokUyarilari.uyariSayisi > 0) && (
                      <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-purple-950 text-[10px] font-black animate-pulse">
                        {kritikStokSayisi + subeStokUyarilari.uyariSayisi}
                      </span>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Şube Stok Girişi Uyarısı (Salt-okunur takip; tam izolasyon korunur) */}
            <SubeStokUyariKutusu
              uyarilar={subeStokUyarilari.uyarilar}
              onStokPlanlayiciAc={() => setStokPlanlayiciAcik(true)}
              onTumunuOnayla={subeStokUyarilari.tumUyarilariOnayla}
            />

            {/* Çoklu Menüler Listesi */}
            {cokluMenuler.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-black text-amber-300 flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-amber-400" />
                    <span>Çoklu Menülerim ({cokluMenuler.length})</span>
                  </span>
                  <span className="text-[11px] text-purple-300/70">
                    Vitrinde en fazla 6&apos;lı kolaj olarak görünür
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {cokluMenuler.map((menu) => {
                    const satistaMi = menu.stokta_var_mi !== false && menu.tukendi_mi !== true;
                    const kalemSayisi = menu.kalemler?.length || 0;
                    const ornekCesitler = (menu.kalemler || []).slice(0, 4).map((k) => k.ad).join(', ');
                    return (
                      <div
                        key={menu.id}
                        className={`p-3.5 rounded-2xl bg-[#180A1F] border transition-all flex items-center justify-between gap-3 ${
                          satistaMi ? 'border-amber-500/35 hover:border-amber-400/70' : 'border-rose-900/60 opacity-85'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <CokluMenuKolajOnizleme
                            gorseller={menu.kapak_gorselleri}
                            toplamCesitSayisi={kalemSayisi}
                            boyutSinifi="w-16 h-16"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <h4 className="text-sm sm:text-xs font-black text-white truncate">
                                {menu.baslik}
                              </h4>
                              <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold shrink-0">
                                {kalemSayisi} Çeşit
                              </span>
                            </div>
                            <p className="text-xs sm:text-[11px] text-gray-300 mt-0.5">
                              <strong className="text-amber-300">{menu.fiyat} ₺</strong> • {menu.hazirlanma_suresi || '35-45 dk'}
                            </p>
                            {ornekCesitler && (
                              <p className="text-[10px] text-purple-300/80 truncate mt-0.5">
                                {ornekCesitler}{kalemSayisi > 4 ? ` +${kalemSayisi - 4} diğer` : ''}
                              </p>
                            )}
                            <div className="mt-1.5">
                              {menu.onay_durumu === 'beklemede' || menu.onayli_mi === false ? (
                                <span className="inline-block text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40">
                                  ⏳ Patron Onayı Bekliyor
                                </span>
                              ) : menu.onay_durumu === 'reddedildi' ? (
                                <span className="inline-block text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-bold border border-rose-500/40">
                                  ❌ Reddedildi
                                </span>
                              ) : (
                                <span className="inline-block text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40">
                                  ✅ Vitrinde Yayında
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => cokluMenuHizliStokDegistir(menu)}
                            disabled={stokDegisenCokluMenuId === menu.id}
                            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                              satistaMi
                                ? 'bg-emerald-950/70 hover:bg-emerald-900 border-emerald-600/80 text-emerald-300'
                                : 'bg-rose-950/80 hover:bg-rose-900 border-rose-600 text-rose-300'
                            }`}
                          >
                            {satistaMi ? 'Satışta' : 'Bitti'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDuzenlenecekCokluMenu(menu);
                              setCokluMenuModalAcik(true);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="px-3 py-1.5 bg-purple-950/80 hover:bg-amber-500 hover:text-purple-950 border border-purple-700/80 text-purple-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Düzenle</span>
                          </button>
                          {silinecekCokluMenuId === menu.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => cokluMenuKaliciSil(menu.id)}
                                className="px-2 py-1 rounded-lg bg-rose-600 text-white text-[10px] font-black cursor-pointer"
                              >
                                Sil
                              </button>
                              <button
                                type="button"
                                onClick={() => setSilinecekCokluMenuId(null)}
                                className="px-2 py-1 rounded-lg bg-purple-900 text-gray-200 text-[10px] font-bold cursor-pointer"
                              >
                                İptal
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setSilinecekCokluMenuId(menu.id)}
                              className="px-3 py-1 bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/60 text-rose-300 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>Sil</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Arama ve Kategori Filtresi */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-purple-400 absolute left-3.5 top-3 sm:top-2.5" />
                <input
                  type="text"
                  value={menuArama}
                  onChange={(e) => setMenuArama(e.target.value)}
                  placeholder="Menüde yemek ara..."
                  className="w-full pl-10 pr-3 py-2.5 sm:py-2 rounded-xl bg-[#180A1F] border border-purple-900/60 text-xs text-white placeholder-gray-500 focus:border-amber-400 outline-none"
                />
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={seciliMenuKategori}
                  onChange={(e) => setSeciliMenuKategori(e.target.value)}
                  className="flex-1 sm:flex-initial px-3 py-2.5 sm:py-2 rounded-xl bg-[#180A1F] border border-purple-900/60 text-xs text-purple-200 outline-none focus:border-amber-400"
                >
                  {menuKategorileri.map((kat) => (
                    <option key={kat} value={kat} className="bg-[#1D0A20]">
                      {kat}
                    </option>
                  ))}
                </select>
                <span className="text-xs text-purple-300 shrink-0 px-1">
                  {filtrelenmisYemekler.length} / {mutfakYemekleri.length}
                </span>
              </div>
            </div>

            {filtrelenmisYemekler.length === 0 ? (
              <div className="py-10 text-center text-gray-400 text-xs bg-[#180A1F] rounded-2xl border border-purple-900/40">
                <UtensilsCrossed className="w-7 h-7 mx-auto mb-2 text-amber-400 opacity-50" />
                <p>Arama kriterine uygun yemek bulunamadı.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {filtrelenmisYemekler.map((yemek) => {
                  const stokAnalizi = yemekStokVeMinSepetAnalizEt(yemek, minSiparisTutari);
                  const satistaMi = yemek.stokta_var_mi !== false && yemek.tukendi_mi !== true && !stokAnalizi.tukendiMi;
                  const guvenliGorsel = gorselUrlGuvenliYap(yemek.gorsel_url) || logoSrc;
                  const subeUyarisi = subeStokUyarilari.uyariHaritasi[yemek.id];
                  return (
                    <div
                      key={yemek.id}
                      className={`p-3.5 rounded-2xl bg-[#180A1F] border transition-all flex flex-col gap-2.5 group ${
                        subeUyarisi
                          ? 'border-amber-400/80 shadow-md shadow-amber-950/30'
                          : stokAnalizi.kritikAzMi
                          ? 'border-amber-500/60 hover:border-amber-400'
                          : satistaMi
                          ? 'border-[#3E1646] hover:border-purple-700'
                          : 'border-rose-900/60 opacity-85'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0 flex-1">
                        <div className="relative shrink-0">
                          <img
                            src={guvenliGorsel}
                            alt={yemek.baslik}
                            onError={(e) => {
                              const img = e.currentTarget as HTMLImageElement;
                              if (!img.src.endsWith(logoSrc)) {
                                img.src = logoSrc;
                              }
                            }}
                            className="w-16 h-16 rounded-xl object-cover border border-purple-900/60 bg-purple-950/50"
                          />
                          {stokAnalizi.sinirliMi && !stokAnalizi.tukendiMi && (
                            <span
                              className={`absolute -bottom-1.5 -right-1.5 px-1.5 py-0.5 rounded-md text-[9px] font-black border shadow ${
                                stokAnalizi.kritikAzMi
                                  ? 'bg-amber-400 text-purple-950 border-amber-200 animate-pulse'
                                  : 'bg-[#180A1F] text-purple-100 border-purple-500/60'
                              }`}
                            >
                              {stokAnalizi.kalanStok}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <h4 className="text-sm sm:text-xs font-bold text-white truncate">{yemek.baslik}</h4>
                          <p className="text-xs sm:text-[11px] text-gray-300 mt-0.5">
                            {yemek.birim || 'Porsiyon'}: <strong className="text-amber-300">{yemek.fiyat} ₺</strong> • {yemek.hazirlanma_suresi || '25 dk'}
                          </p>
                          <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                            {(yemek as any).onay_durumu === 'beklemede' || (yemek as any).onayli_mi === false ? (
                              <span className="inline-block text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/40">
                                ⏳ Patron Onayı Bekliyor
                              </span>
                            ) : (yemek as any).onay_durumu === 'reddedildi' ? (
                              <span className="inline-block text-[10px] px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 font-bold border border-rose-500/40">
                                ❌ Reddedildi
                              </span>
                            ) : (
                              <span className="inline-block text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40">
                                ✅ Vitrinde Yayında
                              </span>
                            )}
                            {stokAnalizi.sinirliMi && (
                              stokAnalizi.tukendiMi ? (
                                <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-rose-950/90 text-rose-200 font-extrabold border border-rose-500/50">
                                  ⛔ Stok Tükendi (0/{stokAnalizi.gunlukStok})
                                </span>
                              ) : stokAnalizi.kritikAzMi ? (
                                <span className="inline-flex items-center gap-1 text-[10px] px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-500/35 to-rose-500/30 text-amber-200 font-black border border-amber-400/80 animate-pulse shadow-sm shadow-amber-500/25">
                                  <Flame className="w-3 h-3 text-amber-300" />
                                  <span>{stokAnalizi.sonKaldiMetni}</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-purple-900/70 text-purple-200 font-bold border border-purple-700/50">
                                  📦 Kalan: {stokAnalizi.kalanStok}/{stokAnalizi.gunlukStok} {stokAnalizi.kisaBirim}
                                </span>
                              )
                            )}
                            {stokAnalizi.minSepetAltindaMi && (
                              <span
                                className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-orange-950/90 text-orange-200 font-bold border border-orange-500/50"
                                title={`Tek başına min. ${stokAnalizi.minSepetTutari} ₺ sepete ulaşmaz (+${stokAnalizi.eksikSepetTutari} ₺ gerekir)`}
                              >
                                <AlertTriangle className="w-3 h-3 text-orange-400 shrink-0" />
                                <span>Kalan {stokAnalizi.kalanToplamDeger} ₺ (&lt; Min. {stokAnalizi.minSepetTutari} ₺)</span>
                              </span>
                            )}
                            {yemek.secenek_gruplari && yemek.secenek_gruplari.length > 0 && (
                              <span className="text-[10px] text-amber-300 font-medium">
                                • {yemek.secenek_gruplari.length} Seçenek
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => yemekHizliStokDegistir(yemek)}
                          disabled={stokDegisenYemekId === yemek.id}
                          className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition-all cursor-pointer ${
                            satistaMi
                              ? 'bg-emerald-950/70 hover:bg-emerald-900 border-emerald-600/80 text-emerald-300'
                              : 'bg-rose-950/80 hover:bg-rose-900 border-rose-600 text-rose-300'
                          }`}
                          title="Tek tıkla satışa aç veya bitti yap"
                        >
                          {satistaMi ? 'Satışta' : 'Bitti'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setDuzenlenenYemek(yemek);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="px-3.5 py-2 bg-purple-950/80 hover:bg-amber-500 hover:text-purple-950 border border-purple-700/80 hover:border-amber-400 text-purple-200 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition-all cursor-pointer shadow-sm"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Düzenle</span>
                        </button>
                      </div>
                      </div>

                      {subeUyarisi && (
                        <div className="p-2.5 rounded-xl bg-amber-950/85 border border-amber-400/70 flex items-center justify-between gap-2 flex-wrap text-[11px]">
                          <div className="flex items-start gap-1.5 text-amber-100 min-w-0 flex-1">
                            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5 animate-pulse" />
                            <div className="min-w-0">
                              <p className="font-extrabold text-amber-200 leading-snug">
                                {subeUyarisi.mesaj}
                              </p>
                              <span className="text-[10px] text-amber-300/90 font-semibold">
                                Şube Tezgahı: {subeUyarisi.subeStokAdedi} Adet ({subeUyarisi.subeAdi})
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => subeStokUyarilari.uyariyiOnayla(yemek.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-purple-950 text-[10px] font-black flex items-center gap-1 cursor-pointer shrink-0"
                          >
                            <CheckCheck className="w-3.5 h-3.5" />
                            <span>Gözden Geçirdim</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          )
        )}

        {/* Sekme 3: Kazancım & Tamamlanan Geçmiş */}
        {aktifSekme === 'kazanc' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#180A1F] border border-purple-900/60">
              <button
                type="button"
                onClick={() => setKazancAltSekme('cuzdan')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                  kazancAltSekme === 'cuzdan'
                    ? 'bg-[#6D237A] text-white shadow'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <DollarSign className="w-4 h-4 text-amber-400" />
                <span>Cüzdan & Hakediş</span>
              </button>
              <button
                type="button"
                onClick={() => setKazancAltSekme('tamamlanan')}
                className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                  kazancAltSekme === 'tamamlanan'
                    ? 'bg-[#6D237A] text-white shadow'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <CheckCircle className="w-4 h-4 text-emerald-400" />
                <span>Geçmiş ({tamamlananVeGecmisSiparisler.length})</span>
              </button>
            </div>

            {kazancAltSekme === 'cuzdan' ? (
              <MutfakCuzdanSekmesi
                mutfakId={mutfakId}
                mutfakAdi={mutfakAdi}
                mutfakKaydi={mutfakKaydi}
                gecerliSiparisler={gecerliSiparisListesi}
                toplamSatisTutari={toplamGecerliCiro}
                kayitliKomisyonTutari={toplamKayitliKomisyon}
              />
            ) : (
              <MutfakGecmisSiparislerBolumu
                siparisler={tamamlananVeGecmisSiparisler}
                mutfakAdi={mutfakAdi}
                onYenile={() => {
                  siparisleriYenile();
                  setGuncellemeSayaci((s) => s + 1);
                }}
              />
            )}
          </div>
        )}

        {/* Sekme 4: Dükkanım (Ayarlar, Afiş, Belgeler, Ses ve Çıkış) */}
        {aktifSekme === 'dukkanim' && (
          <MutfakDukkanimSekmesi
            mutfakId={mutfakId}
            mutfakAdi={mutfakAdi}
            mutfakKaydi={mutfakKaydi}
            mutfakAcik={mutfakAcik}
            satisKilitliMi={satisKilitliMi}
            ekMutfakKimlikleri={gecerliMutfakKimlikleri}
            onMutfakDurumuDegistir={setMutfakAcik}
            acikBolumIstegi={dukkanAcikBolumIstegi}
            onCikisYap={() => {
              androidOturumKapatBildir();
              cikisYap();
            }}
          />
        )}
          </>
        )}
      </main>

      {/* Mobilde Sabit 5 Büyük Alt Sekme Barı (Sadece operasyon yetkisi varsa gösterilir) */}
      {!operasyonKilitliMi && (
        <MutfakAltNavigasyon
          aktifSekme={aktifSekme}
          onSekmeSec={(sekme) => {
            setAktifSekme(sekme);
            if (sekme === 'menum') {
              setYemekModalAcik(false);
              setDuzenlenenYemek(null);
              setCokluMenuModalAcik(false);
              setDuzenlenecekCokluMenu(null);
            }
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          aktifSiparisSayisi={aktifMutfakSiparisleri.length}
          topluIhaleSayisi={topluIhaleYonetimi.ozet.acikIhaleSayisi}
          abonelikSayisi={abonelikYonetimi.onayBekleyenler.length}
          kacirilanSiparisSayisi={kacirilanTalepler.length}
          yemekSayisi={mutfakYemekleri.length + cokluMenuler.length}
          subeStokUyariSayisi={subeStokUyarilari.uyariSayisi}
          onMolaAc={
            !satisKilitliMi
              ? () => setMolaModalAcik(true)
              : () => belgeEkraninaGit()
          }
          molaAktifMi={mutfakKaydi?.mola_durumu === true}
        />
      )}

      {/* Sipariş İptal Modalı */}
      {iptalModalSiparis && (
        <SiparisIptalPenceresi
          siparisKimligi={iptalModalSiparis.id}
          siparisNo={iptalModalSiparis.kodu}
          onKapat={() => setIptalModalSiparis(null)}
          onBasarili={() => {
            siparisleriYenile();
            setGuncellemeSayaci((s) => s + 1);
          }}
        />
      )}

      {/* Günlük Stok & Kota Planlayıcı Modalı */}
      {stokPlanlayiciAcik && (
        <GunlukStokPlanlayiciPenceresi
          yemekler={mutfakYemekleri}
          mutfakAdi={mutfakAdi}
          minSiparisTutari={minSiparisTutari}
          subeStokUyariHaritasi={subeStokUyarilari.uyariHaritasi}
          onSubeUyariOnayla={subeStokUyarilari.uyariyiOnayla}
          onKapat={() => setStokPlanlayiciAcik(false)}
        />
      )}

      {/* Mutfak Dinlenme / Mola Modu Modalı */}
      {molaModalAcik && (
        <MutfakMolaPenceresi
          mutfakId={mutfakId}
          mutfakKaydi={mutfakKaydi}
          satisKilitliMi={satisKilitliMi}
          onKapat={() => setMolaModalAcik(false)}
        />
      )}
    </div>
  );
};
