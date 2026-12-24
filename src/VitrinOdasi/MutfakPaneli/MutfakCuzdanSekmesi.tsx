import React, { useState, useEffect, useMemo } from 'react';
import {
  Wallet,
  CreditCard,
  Building,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  AlertCircle,
  TrendingUp,
  Percent,
  Coins,
  ShieldCheck,
  Send,
  Save,
  Loader2
} from 'lucide-react';
import { useCanliHakedisTalepleri } from '@/src/MalzemeCekmeceleri/useCanliHakedisTalepleri';
import { useKomisyonYonetimi } from '@/src/MalzemeCekmeceleri/useKomisyonYonetimi';
import { useHakedisLimitleri } from '@/src/MalzemeCekmeceleri/useHakedisLimitleri';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import {
  belgeCanliDinle,
  belgeGetir,
  belgeKaydet,
  koleksiyonFiltreliCanliDinle,
} from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { siparisTutarBilesenleriniCoz } from '@/src/MalzemeCekmeceleri/HakedisServisi';
import { kullaniciHafizasiKullan } from '@/src/OrtakHavuz/KullaniciHafizasi';
import { mutfakRoluMu } from '@/src/MalzemeCekmeceleri/Mutfak/mutfakKullaniciSorgusu';
import { epostaGecerliMi } from '@/src/MalzemeCekmeceleri/Dogrulama/epostaDogrulayici';
import { MutfakEpostaYonetimKarti } from './MutfakEpostaYonetimKarti';

interface MutfakCuzdanSekmesiProps {
  mutfakId: string;
  mutfakAdi: string;
  mutfakKaydi?: any;
  gecerliSiparisler?: any[];
  toplamSatisTutari: number;
  kayitliKomisyonTutari?: number;
}

const VARSAYILAN_MUTFAK_IDLER = ['m1', 'asci_fatma_01', 'mutfak-fatma-teyze', 'mutfak-1'];

function mutfakBelgesiEslesirMi(doc: any, mutfakId: string): boolean {
  const docId = doc?.id || doc?.kimlik;
  if (!docId) return false;
  if (docId === mutfakId) return true;
  return VARSAYILAN_MUTFAK_IDLER.includes(mutfakId) && VARSAYILAN_MUTFAK_IDLER.includes(docId);
}

export const MutfakCuzdanSekmesi: React.FC<MutfakCuzdanSekmesiProps> = ({
  mutfakId,
  mutfakAdi,
  mutfakKaydi,
  gecerliSiparisler,
  toplamSatisTutari,
  kayitliKomisyonTutari,
}) => {
  const { aktifKullanici, aktifKullaniciBilgisiGuncelle } = kullaniciHafizasiKullan();
  const [canliMutfakKaydi, setCanliMutfakKaydi] = useState<any>(mutfakKaydi || null);
  const [hakedisHareketleri, setHakedisHareketleri] = useState<any[]>([]);

  const etkinMutfakKaydi = canliMutfakKaydi || mutfakKaydi;
  const hedefMutfakBelgeId = etkinMutfakKaydi?.id || etkinMutfakKaydi?.kimlik || mutfakId;
  const tumMutfakKimlikleri = useMemo(() => {
    const set = new Set<string>(
      [
        mutfakId,
        etkinMutfakKaydi?.id,
        etkinMutfakKaydi?.kimlik,
        etkinMutfakKaydi?.sahip_id,
      ].filter(Boolean) as string[]
    );
    if (Array.from(set).some((id) => VARSAYILAN_MUTFAK_IDLER.includes(id))) {
      VARSAYILAN_MUTFAK_IDLER.forEach((id) => set.add(id));
    }
    return Array.from(set);
  }, [mutfakId, etkinMutfakKaydi?.id, etkinMutfakKaydi?.kimlik, etkinMutfakKaydi?.sahip_id]);

  const { talepler, yeniTalepOlustur } = useCanliHakedisTalepleri(tumMutfakKimlikleri);
  const { finansKuraliGetir } = useKomisyonYonetimi();
  const { mutfakAltLimit } = useHakedisLimitleri();

  // IBAN Bilgileri (Firestore'daki mutfak kaydından yüklenir ve kaydedilir)
  const [hesapSahibi, setHesapSahibi] = useState('');
  const [eposta, setEposta] = useState<string>(mutfakKaydi?.eposta || aktifKullanici?.eposta || '');
  const [tcknVkn, setTcknVkn] = useState('');
  const [bankaAdi, setBankaAdi] = useState('');
  const [subeIl, setSubeIl] = useState('Afyonkarahisar Merkez');
  const [iban, setIban] = useState('');
  const [ibanDuzenlemeModu, setIbanDuzenlemeModu] = useState(false);
  const [ibanKaydediliyor, setIbanKaydediliyor] = useState(false);
  const [ibanMesaji, setIbanMesaji] = useState<string | null>(null);

  // Çekim Talebi Formu
  const [cekimTutari, setCekimTutari] = useState<number | ''>('');
  const [islemBasarili, setIslemBasarili] = useState(false);
  const [hataMesaji, setHataMesaji] = useState('');

  useEffect(() => {
    if (mutfakKaydi) {
      setCanliMutfakKaydi(mutfakKaydi);
    }
  }, [mutfakKaydi]);

  useEffect(() => {
    const varsayilanEposta =
      etkinMutfakKaydi?.eposta ||
      etkinMutfakKaydi?.banka_bilgileri?.eposta ||
      aktifKullanici?.eposta ||
      '';
    if (varsayilanEposta) {
      setEposta((onceki) => onceki || varsayilanEposta);
    }
  }, [etkinMutfakKaydi?.eposta, etkinMutfakKaydi?.banka_bilgileri?.eposta, aktifKullanici?.eposta]);

  useEffect(() => {
    if (!canliFirebaseAktifMi() || !hedefMutfakBelgeId) return;

    const abonelikDurdur = belgeCanliDinle<any>('mutfaklar', hedefMutfakBelgeId, (mutfak) => {
      if (mutfak) {
        setCanliMutfakKaydi(mutfak);
        setHesapSahibi((onceki) => mutfak.hesap_sahibi || mutfak.banka_bilgileri?.hesap_sahibi || onceki);
        setEposta(
          (onceki) =>
            mutfak.eposta ||
            mutfak.banka_bilgileri?.eposta ||
            aktifKullanici?.eposta ||
            onceki
        );
        setTcknVkn(
          (onceki) =>
            mutfak.tckn_vkn ||
            mutfak.banka_bilgileri?.tckn_vkn ||
            mutfak.belgeler?.tcKimlikNo ||
            mutfak.belgeler?.vergiMuafiyetNo ||
            onceki
        );
        setBankaAdi((onceki) => mutfak.banka_adi || mutfak.banka_bilgileri?.banka_adi || onceki);
        setSubeIl((onceki) => mutfak.sube_il || mutfak.banka_bilgileri?.sube_il || onceki || 'Afyonkarahisar Merkez');
        setIban((onceki) => mutfak.iban || mutfak.banka_bilgileri?.iban || onceki);
      }
    });

    return () => abonelikDurdur();
  }, [hedefMutfakBelgeId]);

  useEffect(() => {
    if (!canliFirebaseAktifMi() || tumMutfakKimlikleri.length === 0) return;

    const abonelikDurdur = koleksiyonFiltreliCanliDinle<any>(
      'hakedis_hareketleri',
      'mutfak_id',
      'in',
      tumMutfakKimlikleri,
      (liste) => {
        setHakedisHareketleri(Array.isArray(liste) ? liste : []);
      },
      300
    );

    return () => abonelikDurdur();
  }, [tumMutfakKimlikleri]);

  const ekMutfakKimlikleri = tumMutfakKimlikleri;

  const hakedisMutfagaAitMi = (kayitMutfakId?: string): boolean => {
    if (!kayitMutfakId) return false;
    if (kayitMutfakId === mutfakId || ekMutfakKimlikleri.includes(kayitMutfakId)) return true;
    return (
      VARSAYILAN_MUTFAK_IDLER.includes(mutfakId) &&
      VARSAYILAN_MUTFAK_IDLER.includes(kayitMutfakId)
    );
  };

  // Süper Admin öncelik sırasıyla canlı komisyon + sabit bedel + giriş ücreti çözümlemesi
  const finansKurali = finansKuraliGetir(mutfakId, etkinMutfakKaydi, ekMutfakKimlikleri);

  const mutfakHakedisHaritasi = (() => {
    const harita = new Map<string, any>();
    hakedisHareketleri.forEach((h) => {
      if (!hakedisMutfagaAitMi(h?.mutfak_id)) return;
      const anahtar = String(h?.siparis_id || h?.id || h?.siparis_kodu || '').trim();
      if (anahtar) harita.set(anahtar, h);
    });
    return harita;
  })();

  const { brutSatis, platformKomisyonu, toplamHakEdilenNet } = (() => {
    const hasSiparis = Array.isArray(gecerliSiparisler) && gecerliSiparisler.length > 0;
    const hasHakedis = mutfakHakedisHaritasi.size > 0;

    if (!hasSiparis && !hasHakedis) {
      const brut = Math.max(0, Number(toplamSatisTutari) || 0);
      const komisyon =
        kayitliKomisyonTutari !== undefined && Number.isFinite(kayitliKomisyonTutari)
          ? Math.max(0, Number(kayitliKomisyonTutari) || 0)
          : brut > 0
          ? Math.round((((brut * finansKurali.komisyonOrani) / 100) + finansKurali.platformSabitUcret) * 100) / 100
          : 0;
      const net = Math.max(0, Math.round((brut - komisyon) * 100) / 100);
      return { brutSatis: brut, platformKomisyonu: komisyon, toplamHakEdilenNet: net };
    }

    const islenenSiparisAnahtarlari = new Set<string>();
    let toplamUrun = 0;
    let toplamKomisyon = 0;
    let toplamNet = 0;

    (gecerliSiparisler || []).forEach((s) => {
      const sId = String(s?.id || '').trim();
      const sKod = String(s?.siparis_kodu || s?.siparisKodu || '').trim();
      const eslesenHakedis =
        (sId && mutfakHakedisHaritasi.get(sId)) ||
        (sKod && mutfakHakedisHaritasi.get(sKod)) ||
        null;

      if (sId) islenenSiparisAnahtarlari.add(sId);
      if (sKod) islenenSiparisAnahtarlari.add(sKod);
      if (eslesenHakedis?.siparis_id) islenenSiparisAnahtarlari.add(String(eslesenHakedis.siparis_id));

      if (eslesenHakedis) {
        const urun = Math.max(0, Number(eslesenHakedis.urun_tutari ?? 0));
        const komisyonVePlatform =
          Math.max(0, Number(eslesenHakedis.komisyon_tutari ?? 0)) +
          Math.max(0, Number(eslesenHakedis.platform_bedeli ?? 0));
        const net =
          eslesenHakedis.net_hakedis !== undefined
            ? Number(eslesenHakedis.net_hakedis)
            : Math.round((urun - komisyonVePlatform) * 100) / 100;
        toplamUrun += urun;
        toplamKomisyon += komisyonVePlatform;
        toplamNet += net;
        return;
      }

      const { urunTutari } = siparisTutarBilesenleriniCoz(s);
      const yuzdeBedel =
        s?.komisyon_tutari !== undefined && s?.komisyon_tutari !== null
          ? Math.max(0, Number(s.komisyon_tutari) || 0)
          : Math.round(((urunTutari * finansKurali.komisyonOrani) / 100) * 100) / 100;
      const sabitBedel =
        s?.platform_bedeli !== undefined && s?.platform_bedeli !== null
          ? Math.max(0, Number(s.platform_bedeli) || 0)
          : Math.round(finansKurali.platformSabitUcret * 100) / 100;
      const net =
        s?.net_hakedis !== undefined && s?.net_hakedis !== null
          ? Number(s.net_hakedis)
          : Math.round((urunTutari - yuzdeBedel - sabitBedel) * 100) / 100;

      toplamUrun += urunTutari;
      toplamKomisyon += yuzdeBedel + sabitBedel;
      toplamNet += net;
    });

    // Sipariş listesinde olmayan tahakkuk etmiş hakediş hareketlerini de ekle
    mutfakHakedisHaritasi.forEach((h, anahtar) => {
      if (islenenSiparisAnahtarlari.has(anahtar)) return;
      if (h?.siparis_kodu && islenenSiparisAnahtarlari.has(String(h.siparis_kodu))) return;
      const urun = Math.max(0, Number(h.urun_tutari ?? 0));
      const komisyonVePlatform =
        Math.max(0, Number(h.komisyon_tutari ?? 0)) +
        Math.max(0, Number(h.platform_bedeli ?? 0));
      const net =
        h.net_hakedis !== undefined
          ? Number(h.net_hakedis)
          : Math.round((urun - komisyonVePlatform) * 100) / 100;
      toplamUrun += urun;
      toplamKomisyon += komisyonVePlatform;
      toplamNet += net;
    });

    return {
      brutSatis: Math.round(toplamUrun * 100) / 100,
      platformKomisyonu: Math.round(toplamKomisyon * 100) / 100,
      toplamHakEdilenNet: Math.max(0, Math.round(toplamNet * 100) / 100),
    };
  })();

  const gosterilenOran = finansKurali.komisyonOrani;

  // Mutfak talepleri
  const mutfakTalepleri = talepler.filter((t) =>
    t.mutfak_id === mutfakId ||
    ekMutfakKimlikleri.includes(t.mutfak_id || '') ||
    (VARSAYILAN_MUTFAK_IDLER.includes(mutfakId) && VARSAYILAN_MUTFAK_IDLER.includes(t.mutfak_id || ''))
  );
  const odenenToplam = mutfakTalepleri
    .filter((t) => t.durum === 'odendi')
    .reduce((acc, t) => acc + (Number(t.tutar) || 0), 0);
  const bekleyenToplam = mutfakTalepleri
    .filter((t) => t.durum === 'beklemede')
    .reduce((acc, t) => acc + (Number(t.tutar) || 0), 0);

  // Mutfak giriş ücreti kesintisi
  const girisUcreti = finansKurali.girisUcreti;
  const girisUcretiDurumu = finansKurali.girisUcretiDurumu;
  const girisUcretiKesintisi =
    girisUcreti > 0 && girisUcretiDurumu === 'hakedisten_kesilecek'
      ? Math.round(girisUcreti * 100) / 100
      : 0;

  const cekilebilirNetBakiye = Math.max(
    0,
    Math.round(
      (toplamHakEdilenNet - odenenToplam - bekleyenToplam - girisUcretiKesintisi) * 100
    ) / 100
  );
  const cekimAltSinirKilidi =
    cekilebilirNetBakiye <= 0 || cekilebilirNetBakiye < mutfakAltLimit;
  const altSiniraKalanTutar = cekimAltSinirKilidi
    ? Math.max(0, Math.round((mutfakAltLimit - cekilebilirNetBakiye) * 100) / 100)
    : 0;

  const girisDurumEtiketi =
    girisUcretiDurumu === 'hakedisten_kesilecek'
      ? 'Hakedişten Kesilecek'
      : girisUcretiDurumu === 'odendi'
      ? 'Ödendi'
      : 'Muaf';

  const kuralKaynakEtiketi =
    finansKurali.kaynak === 'mutfak_ozel_ayar'
      ? 'Özel Mutfak Oranı'
      : finansKurali.kaynak === 'mutfak_belgesi'
      ? 'Mutfak Kaydı Oranı'
      : finansKurali.kaynak === 'genel_ayar'
      ? 'Genel Platform Oranı'
      : 'Varsayılan Oran';

  const bankaBilgileriniKaydet = async () => {
    setHataMesaji('');
    setIbanMesaji(null);

    const temizIban = iban.replace(/\s+/g, '').toUpperCase();
    const temizTcknVkn = tcknVkn.replace(/\D/g, '');
    const epostaKontrol = epostaGecerliMi(eposta || etkinMutfakKaydi?.eposta || aktifKullanici?.eposta);
    if (!hesapSahibi.trim() || !bankaAdi.trim() || !temizIban || !temizTcknVkn) {
      setHataMesaji('Lütfen hesap sahibi, TCKN / VKN, banka adı ve IBAN alanlarını eksiksiz doldurunuz.');
      return;
    }
    if (!epostaKontrol.gecerli) {
      setHataMesaji(epostaKontrol.hata || 'Lütfen geçerli bir e-posta adresi giriniz.');
      return;
    }
    if (!/^\d{10,11}$/.test(temizTcknVkn)) {
      setHataMesaji('TCKN 11 hane, VKN 10 hane rakamlardan oluşmalıdır.');
      return;
    }
    if (!/^TR\d{24}$/.test(temizIban)) {
      setHataMesaji('Geçersiz IBAN formatı! Türkiye IBAN numarası "TR" ile başlamalı ve toplam 26 karakter olmalıdır.');
      return;
    }

    const formatliIban = temizIban.replace(/(.{4})/g, '$1 ').trim();
    setIban(formatliIban);
    setTcknVkn(temizTcknVkn);
    setEposta(epostaKontrol.temizEposta);

    if (canliFirebaseAktifMi() && mutfakId) {
      setIbanKaydediliyor(true);
      try {
        const mutfak = (await belgeGetir<any>('mutfaklar', hedefMutfakBelgeId)) || etkinMutfakKaydi;
        const hedefId = mutfak?.id || mutfak?.kimlik || hedefMutfakBelgeId;

        await belgeKaydet('mutfaklar', hedefId, {
          ...(mutfak || {}),
          id: hedefId,
          eposta: epostaKontrol.temizEposta,
          hesap_sahibi: hesapSahibi.trim(),
          tckn_vkn: temizTcknVkn,
          banka_adi: bankaAdi.trim(),
          sube_il: subeIl.trim() || 'Afyonkarahisar Merkez',
          iban: formatliIban,
          banka_bilgileri: {
            hesap_sahibi: hesapSahibi.trim(),
            eposta: epostaKontrol.temizEposta,
            tckn_vkn: temizTcknVkn,
            banka_adi: bankaAdi.trim(),
            sube_il: subeIl.trim() || 'Afyonkarahisar Merkez',
            iban: formatliIban,
            guncellenme_tarihi: new Date().toISOString(),
          },
        });

        const kullaniciHedefId =
          mutfak?.sahip_id ||
          aktifKullanici?.kimlik ||
          aktifKullanici?.id ||
          hedefId;
        if (kullaniciHedefId && mutfakRoluMu(aktifKullanici?.rol)) {
          const mevcutKullanici = await belgeGetir<any>('kullanicilar', kullaniciHedefId);
          if (mevcutKullanici && mutfakRoluMu(mevcutKullanici.rol)) {
            await belgeKaydet('kullanicilar', kullaniciHedefId, {
              eposta: epostaKontrol.temizEposta,
            });
          }
        }
        if (
          aktifKullanici &&
          (aktifKullanici.kimlik === mutfakId ||
            aktifKullanici.id === mutfakId ||
            mutfak?.sahip_id === aktifKullanici.kimlik)
        ) {
          aktifKullaniciBilgisiGuncelle({ eposta: epostaKontrol.temizEposta });
        }

        setIbanMesaji('Banka, IBAN ve e-posta bilgileriniz kalıcı olarak kaydedildi.');
        setIbanDuzenlemeModu(false);
        setTimeout(() => setIbanMesaji(null), 3000);
      } catch (err) {
        console.warn('IBAN kaydetme hatası:', err);
        setHataMesaji('Banka bilgileri kaydedilirken bir hata oluştu.');
      } finally {
        setIbanKaydediliyor(false);
      }
    } else {
      if (aktifKullanici) {
        aktifKullaniciBilgisiGuncelle({ eposta: epostaKontrol.temizEposta });
      }
      setIbanDuzenlemeModu(false);
    }
  };

  const talepGonder = async (e: React.FormEvent) => {
    e.preventDefault();
    setHataMesaji('');

    const girilenTutar = Number(cekimTutari);
    if (!cekimTutari || !Number.isFinite(girilenTutar) || girilenTutar <= 0) {
      setHataMesaji('Lütfen geçerli bir çekim tutarı yazınız.');
      return;
    }
    if (girilenTutar < mutfakAltLimit) {
      setHataMesaji(`Minimum para çekim tutarı ${mutfakAltLimit.toLocaleString('tr-TR')} ₺'dir.`);
      return;
    }
    if (cekimAltSinirKilidi) {
      setHataMesaji(`Çekilebilir bakiyeniz minimum alt sınırın (${mutfakAltLimit.toLocaleString('tr-TR')} ₺) altındadır.`);
      return;
    }
    if (girilenTutar > cekilebilirNetBakiye) {
      setHataMesaji(`Çekilebilir bakiyenizden (${cekilebilirNetBakiye.toLocaleString('tr-TR')} ₺) fazla tutar talep edemezsiniz.`);
      return;
    }

    const temizIban = iban.replace(/\s+/g, '').toUpperCase();
    const temizTcknVkn = tcknVkn.replace(/\D/g, '');
    const epostaKontrol = epostaGecerliMi(
      eposta || etkinMutfakKaydi?.eposta || etkinMutfakKaydi?.banka_bilgileri?.eposta || aktifKullanici?.eposta
    );
    if (
      !/^TR\d{24}$/.test(temizIban) ||
      !hesapSahibi.trim() ||
      !bankaAdi.trim() ||
      !/^\d{10,11}$/.test(temizTcknVkn)
    ) {
      setHataMesaji('Lütfen önce geçerli bir Hesap Sahibi, TCKN/VKN (10-11 hane), Banka Adı ve 26 haneli TR IBAN kaydediniz.');
      setIbanDuzenlemeModu(true);
      return;
    }
    if (!epostaKontrol.gecerli) {
      setHataMesaji('Hakediş talebi oluşturmak için geçerli bir e-posta adresi gereklidir. Lütfen e-posta bilginizi kaydediniz.');
      setIbanDuzenlemeModu(true);
      return;
    }

    const basarili = await yeniTalepOlustur({
      id: `hak-${Date.now()}`,
      rol_tipi: 'mutfak',
      mutfak_id: mutfakId,
      mutfak_adi: mutfakAdi,
      eposta: epostaKontrol.temizEposta,
      tutar: girilenTutar,
      iban: iban.trim(),
      hesap_sahibi: hesapSahibi.trim(),
      tckn_vkn: temizTcknVkn,
      banka_adi: bankaAdi.trim(),
      durum: 'beklemede',
      talep_tarihi: new Date().toLocaleString('tr-TR'),
      aciklama: `${mutfakAdi} (${subeIl || 'Merkez'}) çekim talebi`
    });

    if (!basarili) {
      setHataMesaji('Çekim talebi kaydedilemedi. Lütfen tekrar deneyin.');
      return;
    }

    setCekimTutari('');
    setIslemBasarili(true);
    setTimeout(() => setIslemBasarili(false), 4000);
  };

  return (
    <div className="space-y-6 animate-fadeIn text-white">
      {/* 5 Ana Finansal Özet Kartı */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {/* Çekilebilir Bakiye */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-amber-500/20 via-[#260C2B] to-[#180A1F] border border-amber-500/40 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-amber-200">Çekilebilir Net Bakiye</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-amber-400 mt-2">
            {cekilebilirNetBakiye.toLocaleString('tr-TR')} ₺
          </div>
          <p className="text-[10px] text-amber-200/75 mt-1 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" />
            <span>
              {girisUcretiKesintisi > 0
                ? `Giriş ücreti (-${girisUcretiKesintisi.toLocaleString('tr-TR')} ₺) düşüldü`
                : 'Hemen banka hesabına aktarılabilir'}
            </span>
          </p>
          <div className="mt-2 pt-2 border-t border-amber-500/25 flex items-center justify-between text-[10px] gap-1.5 flex-wrap">
            <span className="text-amber-200/90 font-semibold">
              Alt Sınır: <strong className="text-white">{mutfakAltLimit.toLocaleString('tr-TR')} ₺</strong>
            </span>
            {cekimAltSinirKilidi && (
              <span className="text-amber-300 font-bold">
                Kalan: {altSiniraKalanTutar.toLocaleString('tr-TR')} ₺
              </span>
            )}
          </div>
        </div>

        {/* Toplam Brüt Satış */}
        <div className="p-4 rounded-2xl bg-[#1D0A20] border border-[#3E1646]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-300">Toplam Brüt Ciro</span>
            <div className="w-8 h-8 rounded-xl bg-purple-900/40 text-purple-300 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white mt-2">
            {brutSatis.toLocaleString('tr-TR')} ₺
          </div>
          <p className="text-[10px] text-gray-400 mt-1">Kurye teslimat ücreti hariç ürün satışları toplamı</p>
        </div>

        {/* Platform Komisyonu */}
        <div className="p-4 rounded-2xl bg-[#1D0A20] border border-[#3E1646]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-gray-300">
              Platform Komisyonu (%{gosterilenOran})
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-900/40 text-purple-300 flex items-center justify-center">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-purple-300 mt-2">
            -{platformKomisyonu.toLocaleString('tr-TR')} ₺
          </div>
          <p className="text-[10px] text-gray-400 mt-1">
            {kuralKaynakEtiketi}
            {finansKurali.platformSabitUcret > 0
              ? ` • +${finansKurali.platformSabitUcret.toLocaleString('tr-TR')} ₺/sipariş`
              : ''}
          </p>
        </div>

        {/* Net Hakediş (Brüt - Komisyon) */}
        <div className="p-4 rounded-2xl bg-[#1D0A20] border border-emerald-500/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-300">Net Hakediş</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-400 mt-2">
            {toplamHakEdilenNet.toLocaleString('tr-TR')} ₺
          </div>
          <p className="text-[10px] text-gray-400 mt-1">Komisyon düşülmüş mutfak kazancı</p>
        </div>

        {/* Bugüne Kadar Ödenen */}
        <div className="p-4 rounded-2xl bg-[#1D0A20] border border-[#3E1646]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-300">Ödenen Toplam</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Coins className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-400 mt-2">
            {odenenToplam.toLocaleString('tr-TR')} ₺
          </div>
          <p className="text-[10px] text-gray-400 mt-1">
            Bekleyen: <strong className="text-amber-300">{bekleyenToplam.toLocaleString('tr-TR')} ₺</strong>
          </p>
        </div>
      </div>

      {/* Mutfak Giriş Ücreti & Hakediş Özeti Kartı */}
      <div className="p-4 rounded-2xl bg-[#1D0A20] border border-[#3E1646] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-xl bg-purple-900/50 border border-purple-700/50 text-amber-300 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-white">Mutfak Giriş Ücreti:</span>
              <span className="text-sm font-black text-amber-300">
                {girisUcreti.toLocaleString('tr-TR')} ₺
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                  girisUcretiDurumu === 'hakedisten_kesilecek'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    : girisUcretiDurumu === 'odendi'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    : 'bg-purple-500/20 text-purple-200 border-purple-500/40'
                }`}
              >
                {girisDurumEtiketi}
              </span>
            </div>
            <p className="text-[11px] text-gray-400">
              {girisUcretiKesintisi > 0
                ? `Hakedişten Kesilecek olarak tanımlandığı için çekilebilir bakiyenizden ${girisUcretiKesintisi.toLocaleString('tr-TR')} ₺ düşülmüştür.`
                : girisUcretiDurumu === 'odendi'
                ? 'Mutfak giriş ücretiniz ödenmiş görünmektedir; hakedişinizden kesinti yapılmaz.'
                : 'Mutfağınız giriş ücretinden muaftır; hakedişinizden ek kesinti yapılmaz.'}
            </p>
          </div>
        </div>

        <div className="text-[11px] text-gray-300 bg-[#140616] border border-purple-900/50 rounded-xl px-3 py-2 shrink-0">
          Net Hakediş: <strong className="text-white">{toplamHakEdilenNet.toLocaleString('tr-TR')} ₺</strong>
          {girisUcretiKesintisi > 0 && (
            <span className="text-amber-300"> − {girisUcretiKesintisi.toLocaleString('tr-TR')} ₺ giriş</span>
          )}
        </div>
      </div>

      {/* Fatura & Hakediş İletişim E-postası (Ekle / Değiştir) */}
      <MutfakEpostaYonetimKarti
        mutfakId={mutfakId}
        mutfakKaydi={etkinMutfakKaydi}
        onEpostaGuncellendi={(yeniEposta) => setEposta(yeniEposta)}
      />

      {/* İki Kolonlu Alt Düzen: Sol = Para Çekme & IBAN, Sağ = Çekim Geçmişi */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Sol Alan: IBAN & Çekim Talebi Formu (5 Kolon) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Kayıtlı Banka & IBAN Kartı */}
          <div className="p-4 rounded-2xl bg-[#1D0A20] border border-[#3E1646] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-amber-400" />
                <h4 className="text-xs font-bold text-white">Kayıtlı Banka & IBAN Bilgisi</h4>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIbanDuzenlemeModu(!ibanDuzenlemeModu);
                  setHataMesaji('');
                }}
                className="text-[11px] text-amber-400 hover:underline font-bold cursor-pointer"
              >
                {ibanDuzenlemeModu ? 'Vazgeç' : iban ? 'Değiştir' : 'IBAN Ekle'}
              </button>
            </div>

            {ibanMesaji && (
              <div className="p-2 rounded-xl bg-emerald-950/80 border border-emerald-600 text-emerald-200 text-[11px] flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>{ibanMesaji}</span>
              </div>
            )}

            {ibanDuzenlemeModu ? (
              <div className="space-y-2.5 pt-1 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="text-gray-400 block text-[10px] mb-1">Hesap Sahibi (Ad Soyad)</label>
                    <input
                      type="text"
                      value={hesapSahibi}
                      onChange={(e) => setHesapSahibi(e.target.value)}
                      placeholder="Örn: Fatma Yılmaz"
                      className="w-full bg-[#120614] border border-purple-900 rounded-xl px-3 py-2 text-white outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="text-gray-400 block text-[10px] mb-1">TCKN / VKN (10-11 Hane)</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={11}
                      value={tcknVkn}
                      onChange={(e) => setTcknVkn(e.target.value.replace(/\D/g, ''))}
                      placeholder="11 haneli TCKN veya 10 haneli VKN"
                      className="w-full bg-[#120614] border border-purple-900 rounded-xl px-3 py-2 font-mono text-white outline-none focus:border-amber-400"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-gray-400 block text-[10px] mb-1">E-posta Adresi *</label>
                  <input
                    type="email"
                    required
                    value={eposta}
                    onChange={(e) => setEposta(e.target.value)}
                    placeholder="ornek@eposta.com"
                    className="w-full bg-[#120614] border border-purple-900 rounded-xl px-3 py-2 text-white outline-none focus:border-amber-400"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-gray-400 block text-[10px] mb-1">Banka Adı</label>
                    <input
                      type="text"
                      value={bankaAdi}
                      onChange={(e) => setBankaAdi(e.target.value)}
                      placeholder="Örn: Ziraat Bankası"
                      className="w-full bg-[#120614] border border-purple-900 rounded-xl px-3 py-2 text-white outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="text-gray-400 block text-[10px] mb-1">Şube / İl</label>
                    <input
                      type="text"
                      value={subeIl}
                      onChange={(e) => setSubeIl(e.target.value)}
                      placeholder="Afyonkarahisar Merkez"
                      className="w-full bg-[#120614] border border-purple-900 rounded-xl px-3 py-2 text-white outline-none focus:border-amber-400"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-gray-400 block text-[10px] mb-1">IBAN Numarası (26 Hane)</label>
                  <input
                    type="text"
                    value={iban}
                    onChange={(e) => setIban(e.target.value.toUpperCase())}
                    placeholder="TR00 0000 0000 0000 0000 0000 00"
                    className="w-full bg-[#120614] border border-purple-900 rounded-xl px-3 py-2 font-mono text-amber-300 font-bold outline-none focus:border-amber-400"
                  />
                </div>
                <button
                  type="button"
                  onClick={bankaBilgileriniKaydet}
                  disabled={ibanKaydediliyor}
                  className="w-full py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {ibanKaydediliyor ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>Banka & IBAN Bilgilerini Kaydet</span>
                </button>
              </div>
            ) : iban ? (
              <div className="p-3 rounded-xl bg-[#140616] border border-purple-900/50 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">Hesap Sahibi:</span>
                  <span className="font-bold text-white">{hesapSahibi || '-'}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">TCKN / VKN:</span>
                  <span className={`font-mono font-semibold ${tcknVkn ? 'text-purple-200' : 'text-amber-300'}`}>
                    {tcknVkn || 'Eksik (Düzenle)'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="text-gray-400 shrink-0">E-posta:</span>
                  <span className={`font-semibold truncate ${eposta ? 'text-purple-200' : 'text-amber-300'}`}>
                    {eposta || 'Eksik (Düzenle)'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-400">Banka / Şube:</span>
                  <span className="font-semibold text-purple-200">{bankaAdi || '-'} ({subeIl})</span>
                </div>
                <div className="pt-1 border-t border-purple-900/40 flex items-center justify-between text-xs gap-2">
                  <span className="text-gray-400 shrink-0">IBAN:</span>
                  <span className="font-mono text-amber-400 font-bold tracking-wider truncate">{iban}</span>
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 text-xs text-amber-200 flex items-center justify-between gap-2">
                <span>Henüz kayıtlı banka / IBAN bilginiz yok.</span>
                <button
                  type="button"
                  onClick={() => setIbanDuzenlemeModu(true)}
                  className="px-2.5 py-1 rounded-lg bg-amber-500 text-purple-950 font-bold text-[11px] cursor-pointer shrink-0"
                >
                  Ekle
                </button>
              </div>
            )}
          </div>

          {/* Çekim Talebi Oluşturma Formu */}
          <form onSubmit={talepGonder} className="p-4 rounded-2xl bg-[#1D0A20] border border-[#3E1646] space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </div>
                <h4 className="text-xs font-bold text-white">Banka Hesabıma Para Aktar</h4>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-purple-950/80 border border-purple-700/60 text-amber-300">
                Alt Sınır: {mutfakAltLimit.toLocaleString('tr-TR')} ₺
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-[#140616] border border-purple-900/50 text-[11px] flex items-center justify-between gap-2 flex-wrap">
              <span className="text-gray-300">
                Güncel Çekim Alt Sınırı: <strong className="text-white">{mutfakAltLimit.toLocaleString('tr-TR')} ₺</strong>
              </span>
              {cekimAltSinirKilidi ? (
                <span className="text-amber-300 font-bold">
                  Sınıra kalan: {altSiniraKalanTutar.toLocaleString('tr-TR')} ₺
                </span>
              ) : (
                <span className="text-emerald-400 font-bold">Çekim sınırına ulaşıldı</span>
              )}
            </div>

            {islemBasarili && (
              <div className="p-2.5 rounded-xl bg-emerald-950/80 border border-emerald-500 text-emerald-200 text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Çekim talebiniz Afyon muhasebe masasına iletildi. 24 saat içinde hesabınıza aktarılacaktır.</span>
              </div>
            )}

            {hataMesaji && (
              <div className="p-2.5 rounded-xl bg-rose-950/80 border border-rose-500 text-rose-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{hataMesaji}</span>
              </div>
            )}

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-[11px] text-gray-300 font-semibold">Çekilecek Tutar (₺)</label>
                <button
                  type="button"
                  onClick={() => setCekimTutari(cekilebilirNetBakiye)}
                  disabled={cekilebilirNetBakiye <= 0}
                  className="text-[10px] text-amber-400 font-bold hover:underline cursor-pointer disabled:opacity-40"
                >
                  Tüm Bakiyeyi Çek ({cekilebilirNetBakiye} ₺)
                </button>
              </div>
              <div className="relative">
                <input
                  type="number"
                  min={mutfakAltLimit}
                  max={cekilebilirNetBakiye}
                  value={cekimTutari}
                  onChange={(e) => {
                    setCekimTutari(e.target.value ? Number(e.target.value) : '');
                    setHataMesaji('');
                  }}
                  placeholder={`Min. ${mutfakAltLimit.toLocaleString('tr-TR')} ₺`}
                  className="w-full bg-[#120614] border border-purple-900 rounded-xl px-3 py-2.5 text-white font-bold text-sm outline-none focus:border-amber-400 pl-8"
                />
                <span className="absolute left-3 top-2.5 text-amber-400 font-bold">₺</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={cekimAltSinirKilidi}
              className={`w-full py-2.5 rounded-xl font-extrabold text-xs flex items-center justify-center gap-2 transition-all shadow-lg ${
                !cekimAltSinirKilidi
                  ? 'bg-amber-500 hover:bg-amber-400 text-purple-950 shadow-amber-500/20 cursor-pointer'
                  : 'bg-gray-800 text-gray-500 cursor-not-allowed border border-gray-700'
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>
                {cekimAltSinirKilidi
                  ? `Minimum Çekim Tutarı ${mutfakAltLimit.toLocaleString('tr-TR')} ₺`
                  : 'Hakediş Çekim Talebi Oluştur'}
              </span>
            </button>
          </form>
        </div>

        {/* Sağ Alan: Geçmiş Hakediş ve Ödeme Listesi (7 Kolon) */}
        <div className="lg:col-span-7">
          <div className="p-4 rounded-2xl bg-[#1D0A20] border border-[#3E1646] h-full flex flex-col">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Building className="w-4 h-4 text-purple-300" />
                <h4 className="text-xs font-bold text-white">Hakediş & Çekim Geçmişi</h4>
              </div>
              <span className="text-[10px] text-gray-400">{mutfakTalepleri.length} Talep Kayıtlı</span>
            </div>

            {mutfakTalepleri.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-gray-400">
                <Wallet className="w-10 h-10 text-purple-800 mb-2" />
                <p className="text-xs font-bold text-white">Henüz çekim talebi oluşturulmadı.</p>
                <p className="text-[11px] mt-0.5">
                  Bakiyeniz {mutfakAltLimit.toLocaleString('tr-TR')} ₺'ye ulaştığında banka hesabınıza çekim yapabilirsiniz.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 overflow-y-auto max-h-[380px] pr-1">
                {mutfakTalepleri.map((talep) => (
                  <div
                    key={talep.id}
                    className="p-3 rounded-xl bg-[#140616] border border-purple-900/60 hover:border-purple-700 transition-all flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0 space-y-1 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-white text-sm">
                          {talep.tutar.toLocaleString('tr-TR')} ₺
                        </span>
                        {talep.durum === 'odendi' && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[10px] font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Ödendi / Hesaba Geçti</span>
                          </span>
                        )}
                        {talep.durum === 'beklemede' && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            <span>Onay Bekliyor</span>
                          </span>
                        )}
                        {talep.durum === 'reddedildi' && (
                          <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[10px] font-bold flex items-center gap-1">
                            <AlertCircle className="w-3 h-3" />
                            <span>Reddedildi</span>
                          </span>
                        )}
                      </div>

                      <div className="text-[11px] text-gray-400 truncate">
                        {talep.banka_adi} • <span className="font-mono text-gray-300">{talep.iban.slice(0, 14)}...</span>
                      </div>

                      {talep.dekont_notu && (
                        <div className="text-[10px] text-emerald-300/90 bg-emerald-950/40 px-2 py-1 rounded-lg border border-emerald-900/40">
                          {talep.dekont_notu}
                        </div>
                      )}
                    </div>

                    <div className="text-right text-[10px] text-gray-400 shrink-0">
                      <div>Talep: {talep.talep_tarihi}</div>
                      {talep.odeme_tarihi && (
                        <div className="text-emerald-400 font-semibold mt-0.5">Ödeme: {talep.odeme_tarihi}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
