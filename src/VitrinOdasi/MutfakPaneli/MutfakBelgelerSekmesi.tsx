import React, { useState, useEffect } from 'react';
import {
  Award,
  FileCheck2,
  ShieldCheck,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Save,
  Loader2,
  Info,
} from 'lucide-react';
import {
  RESMI_BELGE_REHBERI,
  BelgeBeyanDurumu,
  belgeBeyaniniCozumle,
  belgeDurumOzetiGetir,
  belgeGercektenOnayliMi,
} from '@/src/MalzemeCekmeceleri/MutfakYonetimi/BelgelerVeIzinler';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import { koleksiyonGetir, belgeGetir, belgeKaydet } from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { patronBildirimiEkle } from '@/src/MalzemeCekmeceleri/PatronBildirimServisi';
import { kullaniciHafizasiKullan } from '@/src/OrtakHavuz/KullaniciHafizasi';
import { mutfakRoluMu } from '@/src/MalzemeCekmeceleri/Mutfak/mutfakKullaniciSorgusu';
import { BelgeGorselYuklemeKutusu } from './BelgeGorselYuklemeKutusu';
import { EkYasalBelgeKarti } from './EkYasalBelgeKarti';

interface MutfakBelgelerSekmesiProps {
  mutfakId: string;
  mutfakAdi: string;
  mutfakKaydi?: any;
}

const VARSAYILAN_MUTFAK_IDLER = ['m1', 'asci_fatma_01', 'mutfak-fatma-teyze', 'mutfak-1'];

function mutfakBelgesiEslesirMi(doc: any, mutfakId: string): boolean {
  const docId = doc?.id || doc?.kimlik;
  if (!docId && !doc?.sahip_id) return false;
  if (docId === mutfakId || doc?.sahip_id === mutfakId) return true;
  return VARSAYILAN_MUTFAK_IDLER.includes(mutfakId) && VARSAYILAN_MUTFAK_IDLER.includes(docId);
}

export const MutfakBelgelerSekmesi: React.FC<MutfakBelgelerSekmesiProps> = ({
  mutfakId,
  mutfakAdi,
  mutfakKaydi,
}) => {
  const { aktifKullanici, aktifKullaniciBilgisiGuncelle } = kullaniciHafizasiKullan();

  const [hijyenNo, setHijyenNo] = useState('');
  const [hijyenKurum, setHijyenKurum] = useState('');
  const [hijyenTarih, setHijyenTarih] = useState('');
  const [hijyenOnayli, setHijyenOnayli] = useState(false);
  const [hijyenOnayDurumu, setHijyenOnayDurumu] = useState<string>('yuklenmedi');
  const [hijyenRedSebebi, setHijyenRedSebebi] = useState<string>('');
  const [hijyenBeyan, setHijyenBeyan] = useState<BelgeBeyanDurumu>('');
  const [hijyenGorselUrl, setHijyenGorselUrl] = useState('');
  const [baslangicHijyenImza, setBaslangicHijyenImza] = useState('');

  const [muafiyetNo, setMuafiyetNo] = useState('');
  const [vergiDairesi, setVergiDairesi] = useState('');
  const [muafiyetTarih, setMuafiyetTarih] = useState('');
  const [muafiyetOnayli, setMuafiyetOnayli] = useState(false);
  const [muafiyetOnayDurumu, setMuafiyetOnayDurumu] = useState<string>('yuklenmedi');
  const [muafiyetRedSebebi, setMuafiyetRedSebebi] = useState<string>('');
  const [muafiyetBeyan, setMuafiyetBeyan] = useState<BelgeBeyanDurumu>('');
  const [muafiyetGorselUrl, setMuafiyetGorselUrl] = useState('');
  const [baslangicMuafiyetImza, setBaslangicMuafiyetImza] = useState('');

  const [isletmeKayitNo, setIsletmeKayitNo] = useState('');
  const [isletmeKayitGorselUrl, setIsletmeKayitGorselUrl] = useState('');
  const [isletmeKayitOnayDurumu, setIsletmeKayitOnayDurumu] = useState('yuklenmedi');
  const [isletmeKayitRedSebebi, setIsletmeKayitRedSebebi] = useState('');
  const [baslangicIsletmeKayitImza, setBaslangicIsletmeKayitImza] = useState('');

  const [calismaRuhsatiNo, setCalismaRuhsatiNo] = useState('');
  const [calismaRuhsatiGorselUrl, setCalismaRuhsatiGorselUrl] = useState('');
  const [calismaRuhsatiOnayDurumu, setCalismaRuhsatiOnayDurumu] = useState('yuklenmedi');
  const [calismaRuhsatiRedSebebi, setCalismaRuhsatiRedSebebi] = useState('');
  const [baslangicRuhsatImza, setBaslangicRuhsatImza] = useState('');

  const [yetkiliKimlikNo, setYetkiliKimlikNo] = useState('');
  const [yetkiliBelgeGorselUrl, setYetkiliBelgeGorselUrl] = useState('');
  const [yetkiliBelgeOnayDurumu, setYetkiliBelgeOnayDurumu] = useState('yuklenmedi');
  const [yetkiliBelgeRedSebebi, setYetkiliBelgeRedSebebi] = useState('');
  const [baslangicYetkiliImza, setBaslangicYetkiliImza] = useState('');

  const [yukleniyor, setYukleniyor] = useState(true);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [kaydedildi, setKaydedildi] = useState(false);
  const [hata, setHata] = useState<string | null>(null);

  useEffect(() => {
    let aktif = true;
    const yukle = async () => {
      setYukleniyor(true);

      let bulunanMutfak = mutfakKaydi || null;
      let kullaniciKaydi: any = aktifKullanici || null;

      if (canliFirebaseAktifMi() && mutfakId) {
        try {
          const mutfaklar = await koleksiyonGetir<any>('mutfaklar');
          const eslesenMutfak = mutfaklar.find((m) => mutfakBelgesiEslesirMi(m, mutfakId));
          if (eslesenMutfak) bulunanMutfak = eslesenMutfak;

          const kullaniciId =
            eslesenMutfak?.sahip_id ||
            aktifKullanici?.kimlik ||
            aktifKullanici?.id ||
            mutfakId;
          if (kullaniciId) {
            const k = await belgeGetir<any>('kullanicilar', kullaniciId);
            if (k && mutfakRoluMu(k.rol)) kullaniciKaydi = k;
          }
        } catch (err) {
          console.warn('Belgeler okunamadı:', err);
        }
      }

      if (aktif) {
        const b = bulunanMutfak?.belgeler || {};
        const hNo = b.hijyenBarkodNo || b.hijyenNo || '';
        const hKurum = b.hijyenKurum || '';
        const hTarih = b.hijyenVerilisTarihi || b.hijyenTarih || '';
        const hGorsel = b.hijyenBelgeGorseliUrl || '';
        const hBeyan = belgeBeyaniniCozumle(
          hNo,
          b.hijyenBelgesiVarMi,
          kullaniciKaydi?.hijyen_belgesi_durumu,
          hGorsel,
          b.hijyenBeyan
        );
        const hGercekOnayli = belgeGercektenOnayliMi({
          kokOnayFlag: Boolean(bulunanMutfak?.hijyen_onayli_mi),
          onayDurumu: b.hijyenOnayDurumu,
          belgeVarMi: b.hijyenBelgesiVarMi,
          belgeBeyan: b.hijyenBeyan,
          seciliBeyan: hBeyan,
        });

        setHijyenNo(hNo);
        setHijyenKurum(hKurum);
        setHijyenTarih(hTarih);
        setHijyenOnayli(hGercekOnayli);
        setHijyenOnayDurumu(
          hBeyan === 'hayir_alacagim' ? 'yuklenmedi' : (b.hijyenOnayDurumu || (hGercekOnayli ? 'onaylandi' : 'yuklenmedi'))
        );
        setHijyenRedSebebi(b.hijyenRedSebebi || '');
        setHijyenGorselUrl(hGorsel);
        setHijyenBeyan(hBeyan);
        setBaslangicHijyenImza(`${hBeyan}|${hNo}|${hKurum}|${hTarih}|${hGorsel}`);

        const mNo = b.vergiMuafiyetNo || b.muafiyetNo || '';
        const vDairesi = b.vergiDairesi || '';
        const mTarih = b.muafiyetVerilisTarihi || b.muafiyetTarih || '';
        const mGorsel = b.muafiyetBelgeGorseliUrl || b.vergiLevhasiGorseliUrl || '';
        const mBeyan = belgeBeyaniniCozumle(
          mNo,
          b.esnafMuafiyetVarMi,
          kullaniciKaydi?.esnaf_muafiyet_durumu,
          mGorsel,
          b.muafiyetBeyan
        );
        const mGercekOnayli = belgeGercektenOnayliMi({
          kokOnayFlag: Boolean(bulunanMutfak?.esnaf_muafiyet_onayli_mi),
          onayDurumu: b.muafiyetOnayDurumu,
          belgeVarMi: b.esnafMuafiyetVarMi,
          belgeBeyan: b.muafiyetBeyan,
          seciliBeyan: mBeyan,
        });

        setMuafiyetNo(mNo);
        setVergiDairesi(vDairesi);
        setMuafiyetTarih(mTarih);
        setMuafiyetOnayli(mGercekOnayli);
        setMuafiyetOnayDurumu(
          mBeyan === 'hayir_alacagim' ? 'yuklenmedi' : (b.muafiyetOnayDurumu || (mGercekOnayli ? 'onaylandi' : 'yuklenmedi'))
        );
        setMuafiyetRedSebebi(b.muafiyetRedSebebi || '');
        setMuafiyetGorselUrl(mGorsel);
        setMuafiyetBeyan(mBeyan);
        setBaslangicMuafiyetImza(`${mBeyan}|${mNo}|${vDairesi}|${mTarih}|${mGorsel}`);

        const ikNo = b.isletmeKayitNo || '';
        const ikGorsel = b.isletmeKayitGorseliUrl || '';
        setIsletmeKayitNo(ikNo);
        setIsletmeKayitGorselUrl(ikGorsel);
        setIsletmeKayitOnayDurumu(b.isletmeKayitOnayDurumu || (ikNo || ikGorsel ? 'beklemede' : 'yuklenmedi'));
        setIsletmeKayitRedSebebi(b.isletmeKayitRedSebebi || '');
        setBaslangicIsletmeKayitImza(`${ikNo}|${ikGorsel}`);

        const crNo = b.calismaRuhsatiNo || '';
        const crGorsel = b.calismaRuhsatiGorseliUrl || '';
        setCalismaRuhsatiNo(crNo);
        setCalismaRuhsatiGorselUrl(crGorsel);
        setCalismaRuhsatiOnayDurumu(b.calismaRuhsatiOnayDurumu || (crNo || crGorsel ? 'beklemede' : 'yuklenmedi'));
        setCalismaRuhsatiRedSebebi(b.calismaRuhsatiRedSebebi || '');
        setBaslangicRuhsatImza(`${crNo}|${crGorsel}`);

        const ykNo = b.yetkiliKimlikNo || '';
        const ykGorsel = b.yetkiliBelgeGorseliUrl || '';
        setYetkiliKimlikNo(ykNo);
        setYetkiliBelgeGorselUrl(ykGorsel);
        setYetkiliBelgeOnayDurumu(b.yetkiliBelgeOnayDurumu || (ykNo || ykGorsel ? 'beklemede' : 'yuklenmedi'));
        setYetkiliBelgeRedSebebi(b.yetkiliBelgeRedSebebi || '');
        setBaslangicYetkiliImza(`${ykNo}|${ykGorsel}`);

        setYukleniyor(false);
      }
    };
    yukle();
    return () => { aktif = false; };
  }, [mutfakId, mutfakKaydi, aktifKullanici?.kimlik, aktifKullanici?.hijyen_belgesi_durumu, aktifKullanici?.esnaf_muafiyet_durumu]);

  const guncelle = async (e: React.FormEvent) => {
    e.preventDefault();
    setHata(null);
    setKaydedildi(false);

    if (
      !hijyenNo.trim() &&
      !muafiyetNo.trim() &&
      !hijyenGorselUrl.trim() &&
      !muafiyetGorselUrl.trim() &&
      !isletmeKayitNo.trim() &&
      !isletmeKayitGorselUrl.trim() &&
      !calismaRuhsatiNo.trim() &&
      !calismaRuhsatiGorselUrl.trim() &&
      !yetkiliKimlikNo.trim() &&
      !yetkiliBelgeGorselUrl.trim() &&
      !hijyenBeyan &&
      !muafiyetBeyan
    ) {
      setHata('Lütfen en az bir resmi belge numarası, görseli veya beyan durumu seçiniz.');
      return;
    }

    setKaydediliyor(true);
    try {
      const sonHijyenBeyan: BelgeBeyanDurumu =
        hijyenBeyan === 'hayir_alacagim'
          ? 'hayir_alacagim'
          : hijyenNo.trim() || hijyenGorselUrl.trim() || hijyenBeyan === 'evet'
          ? 'evet'
          : '';
      const sonMuafiyetBeyan: BelgeBeyanDurumu =
        muafiyetBeyan === 'hayir_alacagim'
          ? 'hayir_alacagim'
          : muafiyetNo.trim() || muafiyetGorselUrl.trim() || muafiyetBeyan === 'evet'
          ? 'evet'
          : '';

      const hijyenVarMi = sonHijyenBeyan === 'evet';
      const muafiyetVarMi = sonMuafiyetBeyan === 'evet';

      const temizHijyenNo = hijyenVarMi ? hijyenNo.trim() : '';
      const temizHijyenKurum = hijyenVarMi ? hijyenKurum.trim() : '';
      const temizHijyenTarih = hijyenVarMi ? hijyenTarih : '';
      const temizHijyenGorsel = hijyenVarMi ? hijyenGorselUrl.trim() : '';

      const temizMuafiyetNo = muafiyetVarMi ? muafiyetNo.trim() : '';
      const temizVergiDairesi = muafiyetVarMi ? vergiDairesi.trim() : '';
      const temizMuafiyetTarih = muafiyetVarMi ? muafiyetTarih : '';
      const temizMuafiyetGorsel = muafiyetVarMi ? muafiyetGorselUrl.trim() : '';

      const temizIsletmeKayitNo = isletmeKayitNo.trim();
      const temizIsletmeKayitGorsel = isletmeKayitGorselUrl.trim();
      const temizCalismaRuhsatiNo = calismaRuhsatiNo.trim();
      const temizCalismaRuhsatiGorsel = calismaRuhsatiGorselUrl.trim();
      const temizYetkiliKimlikNo = yetkiliKimlikNo.trim();
      const temizYetkiliBelgeGorsel = yetkiliBelgeGorselUrl.trim();

      const guncelHijyenImza = `${sonHijyenBeyan}|${temizHijyenNo}|${temizHijyenKurum}|${temizHijyenTarih}|${temizHijyenGorsel}`;
      const guncelMuafiyetImza = `${sonMuafiyetBeyan}|${temizMuafiyetNo}|${temizVergiDairesi}|${temizMuafiyetTarih}|${temizMuafiyetGorsel}`;
      const guncelIsletmeKayitImza = `${temizIsletmeKayitNo}|${temizIsletmeKayitGorsel}`;
      const guncelRuhsatImza = `${temizCalismaRuhsatiNo}|${temizCalismaRuhsatiGorsel}`;
      const guncelYetkiliImza = `${temizYetkiliKimlikNo}|${temizYetkiliBelgeGorsel}`;

      const hijyenDegistiMi = guncelHijyenImza !== baslangicHijyenImza;
      const muafiyetDegistiMi = guncelMuafiyetImza !== baslangicMuafiyetImza;
      const isletmeDegistiMi = guncelIsletmeKayitImza !== baslangicIsletmeKayitImza;
      const ruhsatDegistiMi = guncelRuhsatImza !== baslangicRuhsatImza;
      const yetkiliDegistiMi = guncelYetkiliImza !== baslangicYetkiliImza;

      const hijyenBelgeBilgisiVar = Boolean(temizHijyenNo || temizHijyenGorsel);
      const muafiyetBelgeBilgisiVar = Boolean(temizMuafiyetNo || temizMuafiyetGorsel);

      const yeniHijyenOnayDurumu = !hijyenVarMi
        ? 'yuklenmedi'
        : hijyenOnayli && !hijyenDegistiMi
        ? 'onaylandi'
        : hijyenBelgeBilgisiVar || hijyenDegistiMi
        ? 'beklemede'
        : hijyenOnayDurumu === 'onaylandi'
        ? 'beklemede'
        : hijyenOnayDurumu || 'beklemede';

      const yeniMuafiyetOnayDurumu = !muafiyetVarMi
        ? 'yuklenmedi'
        : muafiyetOnayli && !muafiyetDegistiMi
        ? 'onaylandi'
        : muafiyetBelgeBilgisiVar || muafiyetDegistiMi
        ? 'beklemede'
        : muafiyetOnayDurumu === 'onaylandi'
        ? 'beklemede'
        : muafiyetOnayDurumu || 'beklemede';

      const yeniIsletmeKayitOnayDurumu =
        !temizIsletmeKayitNo && !temizIsletmeKayitGorsel
          ? 'yuklenmedi'
          : isletmeKayitOnayDurumu === 'onaylandi' && !isletmeDegistiMi
          ? 'onaylandi'
          : 'beklemede';

      const yeniCalismaRuhsatiOnayDurumu =
        !temizCalismaRuhsatiNo && !temizCalismaRuhsatiGorsel
          ? 'yuklenmedi'
          : calismaRuhsatiOnayDurumu === 'onaylandi' && !ruhsatDegistiMi
          ? 'onaylandi'
          : 'beklemede';

      const yeniYetkiliBelgeOnayDurumu =
        !temizYetkiliKimlikNo && !temizYetkiliBelgeGorsel
          ? 'yuklenmedi'
          : yetkiliBelgeOnayDurumu === 'onaylandi' && !yetkiliDegistiMi
          ? 'onaylandi'
          : 'beklemede';

      const yeniHijyenOnayliMi = hijyenVarMi && yeniHijyenOnayDurumu === 'onaylandi';
      const yeniMuafiyetOnayliMi = muafiyetVarMi && yeniMuafiyetOnayDurumu === 'onaylandi';

      const ticariKayitMi =
        (mutfakKaydi?.rol || mutfakKaydi?.mutfak_turu || aktifKullanici?.rol) === 'ticari_restoran';
      const belgelerVerisi = {
        belgeTipi: ticariKayitMi ? 'ticari_isletme' : 'ev_mutfagi',
        hijyenBelgesiVarMi: hijyenVarMi,
        hijyenBeyan: hijyenVarMi ? 'evet' : 'alacagim',
        hijyenBarkodNo: temizHijyenNo,
        hijyenBelgeGorseliUrl: temizHijyenGorsel,
        hijyenKurum: temizHijyenKurum,
        hijyenVerilisTarihi: temizHijyenTarih,
        hijyenOnayDurumu: yeniHijyenOnayDurumu,

        esnafMuafiyetVarMi: muafiyetVarMi,
        muafiyetBeyan: muafiyetVarMi ? 'evet' : 'alacagim',
        vergiMuafiyetNo: temizMuafiyetNo,
        muafiyetBelgeGorseliUrl: temizMuafiyetGorsel,
        ...(ticariKayitMi ? { vergiLevhasiGorseliUrl: temizMuafiyetGorsel } : {}),
        vergiDairesi: temizVergiDairesi,
        muafiyetVerilisTarihi: temizMuafiyetTarih,
        muafiyetOnayDurumu: yeniMuafiyetOnayDurumu,

        isletmeKayitNo: temizIsletmeKayitNo,
        isletmeKayitGorseliUrl: temizIsletmeKayitGorsel,
        isletmeKayitOnayDurumu: yeniIsletmeKayitOnayDurumu,

        calismaRuhsatiNo: temizCalismaRuhsatiNo,
        calismaRuhsatiGorseliUrl: temizCalismaRuhsatiGorsel,
        calismaRuhsatiOnayDurumu: yeniCalismaRuhsatiOnayDurumu,

        yetkiliKimlikNo: temizYetkiliKimlikNo,
        yetkiliBelgeGorseliUrl: temizYetkiliBelgeGorsel,
        yetkiliBelgeOnayDurumu: yeniYetkiliBelgeOnayDurumu,

        sonGuncellemeTarihi: new Date().toISOString(),
      };

      if (canliFirebaseAktifMi() && mutfakId) {
        const mutfaklar = await koleksiyonGetir<any>('mutfaklar');
        const mutfak = mutfaklar.find((m) => mutfakBelgesiEslesirMi(m, mutfakId));
        const hedefId = mutfak ? (mutfak.id || mutfak.kimlik) : mutfakId;

        const basarili = await belgeKaydet('mutfaklar', hedefId, {
          ...(mutfak || {}),
          id: hedefId,
          ad: mutfak?.ad || mutfakAdi,
          hijyen_onayli_mi: yeniHijyenOnayliMi,
          esnaf_muafiyet_onayli_mi: yeniMuafiyetOnayliMi,
          belgeler: {
            ...(mutfak?.belgeler || {}),
            ...belgelerVerisi,
          },
        });

        if (!basarili) {
          setHata('Belge bilgileri veritabanına kaydedilemedi.');
          return;
        }

        const kullaniciHedefId =
          mutfak?.sahip_id ||
          aktifKullanici?.kimlik ||
          aktifKullanici?.id ||
          hedefId;
        if (kullaniciHedefId && mutfakRoluMu(aktifKullanici?.rol)) {
          const mevcutKullanici = await belgeGetir<any>('kullanicilar', kullaniciHedefId);
          if (mevcutKullanici && mutfakRoluMu(mevcutKullanici.rol)) {
            await belgeKaydet('kullanicilar', kullaniciHedefId, {
              hijyen_belgesi_durumu: sonHijyenBeyan || 'hayir_alacagim',
              esnaf_muafiyet_durumu: sonMuafiyetBeyan || 'hayir_alacagim',
              hijyen_onayli_mi: yeniHijyenOnayliMi,
              esnaf_muafiyet_onayli_mi: yeniMuafiyetOnayliMi,
            });
          }
        }
      }

      setHijyenBeyan(sonHijyenBeyan);
      setHijyenOnayli(yeniHijyenOnayliMi);
      setHijyenOnayDurumu(yeniHijyenOnayDurumu);
      setBaslangicHijyenImza(guncelHijyenImza);
      if (!hijyenVarMi) {
        setHijyenNo('');
        setHijyenKurum('');
        setHijyenTarih('');
        setHijyenGorselUrl('');
      }

      setMuafiyetBeyan(sonMuafiyetBeyan);
      setMuafiyetOnayli(yeniMuafiyetOnayliMi);
      setMuafiyetOnayDurumu(yeniMuafiyetOnayDurumu);
      setBaslangicMuafiyetImza(guncelMuafiyetImza);
      if (!muafiyetVarMi) {
        setMuafiyetNo('');
        setVergiDairesi('');
        setMuafiyetTarih('');
        setMuafiyetGorselUrl('');
      }

      setIsletmeKayitOnayDurumu(yeniIsletmeKayitOnayDurumu);
      setBaslangicIsletmeKayitImza(guncelIsletmeKayitImza);
      setCalismaRuhsatiOnayDurumu(yeniCalismaRuhsatiOnayDurumu);
      setBaslangicRuhsatImza(guncelRuhsatImza);
      setYetkiliBelgeOnayDurumu(yeniYetkiliBelgeOnayDurumu);
      setBaslangicYetkiliImza(guncelYetkiliImza);

      if (aktifKullanici && (aktifKullanici.kimlik === mutfakId || aktifKullanici.id === mutfakId || mutfakKaydi?.sahip_id === aktifKullanici.kimlik)) {
        aktifKullaniciBilgisiGuncelle({
          hijyen_belgesi_durumu: sonHijyenBeyan || 'hayir_alacagim',
          esnaf_muafiyet_durumu: sonMuafiyetBeyan || 'hayir_alacagim',
          hijyen_onayli_mi: yeniHijyenOnayliMi,
          esnaf_muafiyet_onayli_mi: yeniMuafiyetOnayliMi,
        });
      }

      patronBildirimiEkle(
        'eksik_belge',
        'Mutfak Resmi Belgeleri Güncellendi 📜',
        `${mutfakAdi} hijyen/muafiyet belge bilgilerini güncelledi. İnceleme için hazır.`,
        mutfakId
      );

      setKaydedildi(true);
      setTimeout(() => setKaydedildi(false), 3500);
    } catch (err) {
      console.warn('Belge güncelleme hatası:', err);
      setHata('Belgeler güncellenirken bir hata oluştu.');
    } finally {
      setKaydediliyor(false);
    }
  };

  const efektifHijyenOnayli =
    hijyenBeyan !== 'hayir_alacagim' &&
    hijyenOnayli &&
    hijyenOnayDurumu !== 'yuklenmedi' &&
    hijyenOnayDurumu !== 'reddedildi' &&
    hijyenOnayDurumu !== 'beklemede' &&
    hijyenOnayDurumu !== 'onay_bekliyor';

  const efektifMuafiyetOnayli =
    muafiyetBeyan !== 'hayir_alacagim' &&
    muafiyetOnayli &&
    muafiyetOnayDurumu !== 'yuklenmedi' &&
    muafiyetOnayDurumu !== 'reddedildi' &&
    muafiyetOnayDurumu !== 'beklemede' &&
    muafiyetOnayDurumu !== 'onay_bekliyor';

  const ticariMi =
    (mutfakKaydi?.rol || mutfakKaydi?.mutfak_turu || aktifKullanici?.rol) === 'ticari_restoran';
  const yasalUygunMu =
    efektifHijyenOnayli &&
    efektifMuafiyetOnayli &&
    isletmeKayitOnayDurumu === 'onaylandi' &&
    (!ticariMi ||
      (calismaRuhsatiOnayDurumu === 'onaylandi' && yetkiliBelgeOnayDurumu === 'onaylandi'));
  const hijyenDurum = belgeDurumOzetiGetir(
    efektifHijyenOnayli,
    hijyenNo,
    hijyenBeyan,
    'e-Devlet Belge Barkod No',
    hijyenGorselUrl,
    hijyenOnayDurumu,
    hijyenRedSebebi
  );
  const muafiyetDurum = belgeDurumOzetiGetir(
    efektifMuafiyetOnayli,
    muafiyetNo,
    muafiyetBeyan,
    ticariMi ? 'Vergi Kimlik / İşletme Kayıt No' : 'Muafiyet Belge / Sicil No',
    muafiyetGorselUrl,
    muafiyetOnayDurumu,
    muafiyetRedSebebi
  );

  return (
    <form onSubmit={guncelle} className="space-y-6">
      {/* Üst Bilgilendirme Kartı */}
      <div className="p-4 rounded-2xl bg-[#1A081D] border border-amber-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500/20 to-purple-900/50 border border-amber-500/30 flex items-center justify-center shrink-0">
            <Award className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <h3 className="font-extrabold text-white text-sm sm:text-base flex items-center gap-2 flex-wrap">
              <span>{mutfakAdi} — Resmi Yasal İzin & Belge Dosyası</span>
              {yasalUygunMu ? (
                <span className="text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-700 px-2 py-0.5 rounded-full font-bold">
                  ✓ Yasal Satışa Uygun
                </span>
              ) : (
                <span className="text-[10px] bg-amber-950 text-amber-300 border border-amber-700 px-2 py-0.5 rounded-full font-bold">
                  ⏳ Onay / Evrak Bekleniyor
                </span>
              )}
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Kayıt sırasında verdiğiniz beyanlar otomatik aktarılır; belge numaralarınızı girip kaydettiğinizde Patron incelemesine iletilir.
            </p>
          </div>
        </div>
      </div>

      {hata && (
        <div className="p-3 bg-rose-950/80 border border-rose-600 text-rose-200 text-xs rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{hata}</span>
        </div>
      )}

      {kaydedildi && (
        <div className="p-3 bg-emerald-950/80 border border-emerald-600 text-emerald-300 text-xs rounded-xl flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Belge bilgileriniz ve beyan durumunuz veritabanına kalıcı olarak kaydedildi ve incelemeye iletildi.</span>
        </div>
      )}

      {yukleniyor ? (
        <div className="py-10 flex items-center justify-center gap-2 text-xs text-purple-300">
          <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
          <span>Mutfak belge kayıtları yükleniyor...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* 1. KART: MEB Hijyen Eğitimi Belgesi */}
          <div className="p-5 rounded-2xl bg-[#180A1F] border border-[#3E1646] space-y-4 shadow-lg flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 border-b border-purple-950 pb-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <FileCheck2 className="w-5 h-5 text-amber-400 shrink-0" />
                  <h4 className="font-bold text-white text-xs sm:text-sm">MEB Hijyen Eğitimi Belgesi</h4>
                </div>
                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${hijyenDurum.rozetSinifi}`}>
                  {hijyenDurum.rozetMetni}
                </span>
              </div>

              {hijyenDurum.bilgiNotu && (
                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 flex items-start gap-2 leading-relaxed">
                  <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{hijyenDurum.bilgiNotu}</span>
                </div>
              )}

              {/* Kayıt / Belge Beyanı Senkron Seçici */}
              <div className="p-2.5 rounded-xl bg-[#240C28] border border-purple-900/60 space-y-1.5">
                <span className="block text-[10px] font-bold text-purple-200 uppercase tracking-wider">
                  Kayıt / Mevcut Belge Beyanınız
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setHijyenBeyan('evet');
                    }}
                    className={`py-1.5 px-2.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                      hijyenBeyan === 'evet'
                        ? 'bg-emerald-900/60 border-emerald-500 text-emerald-200'
                        : 'bg-[#180A1F] border-purple-800/50 text-gray-400 hover:text-white'
                    }`}
                  >
                    ✓ Evet, var
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setHijyenBeyan('hayir_alacagim');
                      setHijyenOnayli(false);
                      setHijyenOnayDurumu('yuklenmedi');
                    }}
                    className={`py-1.5 px-2.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                      hijyenBeyan === 'hayir_alacagim'
                        ? 'bg-amber-900/50 border-amber-500 text-amber-200'
                        : 'bg-[#180A1F] border-purple-800/50 text-gray-400 hover:text-white'
                    }`}
                  >
                    ⏳ Hayır, yok (Alacağım)
                  </button>
                </div>
              </div>

              <div className="text-[11px] text-gray-300 bg-purple-950/30 p-2.5 rounded-xl border border-purple-900/40 leading-relaxed">
                <p className="font-semibold text-[#DDAF53]">{RESMI_BELGE_REHBERI.hijyen.kanun}</p>
                <p className="mt-1 text-gray-400">{RESMI_BELGE_REHBERI.hijyen.nasilAlinir}</p>
                <a
                  href={RESMI_BELGE_REHBERI.hijyen.eDevletLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 text-amber-300 hover:text-white flex items-center gap-1 font-bold underline cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>e-Devlet MEB Sertifika Sorgulama Ekranı</span>
                </a>
              </div>

              <div className="space-y-2 pt-1">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-300 mb-1">e-Devlet Belge Barkod No</label>
                  <input
                    type="text"
                    value={hijyenNo}
                    onChange={(e) => {
                      const val = e.target.value;
                      setHijyenNo(val);
                      if (val.trim()) setHijyenBeyan('evet');
                    }}
                    placeholder="Örn: MEB-2026-AFY-..."
                    className="w-full bg-[#240C28] border border-purple-800/50 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-300 mb-1">Veren Kurum</label>
                  <input
                    type="text"
                    value={hijyenKurum}
                    onChange={(e) => setHijyenKurum(e.target.value)}
                    placeholder="Örn: Afyonkarahisar Halk Eğitimi Merkezi"
                    className="w-full bg-[#240C28] border border-purple-800/50 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-300 mb-1">Belge Veriliş Tarihi</label>
                  <input
                    type="date"
                    value={hijyenTarih}
                    onChange={(e) => setHijyenTarih(e.target.value)}
                    className="w-full bg-[#240C28] border border-purple-800/50 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <BelgeGorselYuklemeKutusu
                  etiket="Hijyen Belgesi Fotoğrafı"
                  gorselUrl={hijyenGorselUrl}
                  onGorselDegistir={(url) => {
                    setHijyenGorselUrl(url);
                    if (url) setHijyenBeyan('evet');
                  }}
                  onHata={(msg) => setHata(msg)}
                />
              </div>
            </div>

            <div className="pt-2 text-[10px] text-gray-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>Tarım & Orman Bakanlığı standartlarına tam uyumludur.</span>
            </div>
          </div>

          {/* 2. KART: Ev Mutfağı için Esnaf Vergi Muafiyeti / Ticari Mutfak için Vergi Levhası & İşletme Belgesi */}
          <div className="p-5 rounded-2xl bg-[#180A1F] border border-[#3E1646] space-y-4 shadow-lg flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 border-b border-purple-950 pb-3 flex-wrap">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0" />
                  <h4 className="font-bold text-white text-xs sm:text-sm">
                    {ticariMi ? 'Vergi Levhası / İşletme Belgesi' : 'GVK 9/10 Esnaf Vergi Muafiyeti'}
                  </h4>
                </div>
                <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${muafiyetDurum.rozetSinifi}`}>
                  {muafiyetDurum.rozetMetni}
                </span>
              </div>

              {muafiyetDurum.bilgiNotu && (
                <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 flex items-start gap-2 leading-relaxed">
                  <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>{muafiyetDurum.bilgiNotu}</span>
                </div>
              )}

              {/* Kayıt / Belge Beyanı Senkron Seçici */}
              <div className="p-2.5 rounded-xl bg-[#240C28] border border-purple-900/60 space-y-1.5">
                <span className="block text-[10px] font-bold text-purple-200 uppercase tracking-wider">
                  Kayıt / Mevcut Belge Beyanınız
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMuafiyetBeyan('evet');
                    }}
                    className={`py-1.5 px-2.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                      muafiyetBeyan === 'evet'
                        ? 'bg-emerald-900/60 border-emerald-500 text-emerald-200'
                        : 'bg-[#180A1F] border-purple-800/50 text-gray-400 hover:text-white'
                    }`}
                  >
                    ✓ Evet, var
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMuafiyetBeyan('hayir_alacagim');
                      setMuafiyetOnayli(false);
                      setMuafiyetOnayDurumu('yuklenmedi');
                    }}
                    className={`py-1.5 px-2.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                      muafiyetBeyan === 'hayir_alacagim'
                        ? 'bg-amber-900/50 border-amber-500 text-amber-200'
                        : 'bg-[#180A1F] border-purple-800/50 text-gray-400 hover:text-white'
                    }`}
                  >
                    {ticariMi ? '⏳ Eksik / Tamamlayacağım' : '⏳ Hayır, yok (Alacağım)'}
                  </button>
                </div>
              </div>

              <div className="text-[11px] text-gray-300 bg-purple-950/30 p-2.5 rounded-xl border border-purple-900/40 leading-relaxed">
                <p className="font-semibold text-[#DDAF53]">
                  {ticariMi ? RESMI_BELGE_REHBERI.ticariIsletme.kanun : RESMI_BELGE_REHBERI.esnafMuafiyeti.kanun}
                </p>
                <p className="mt-1 text-gray-400">
                  {ticariMi ? RESMI_BELGE_REHBERI.ticariIsletme.nasilAlinir : RESMI_BELGE_REHBERI.esnafMuafiyeti.nasilAlinir}
                </p>
                <a
                  href={ticariMi ? RESMI_BELGE_REHBERI.ticariIsletme.eDevletLink : RESMI_BELGE_REHBERI.esnafMuafiyeti.eDevletLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 text-amber-300 hover:text-white flex items-center gap-1 font-bold underline cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Dijital Vergi Dairesi (ivd.gib.gov.tr)</span>
                </a>
              </div>

              <div className="space-y-2 pt-1">
                <div>
                  <label className="block text-[11px] font-semibold text-gray-300 mb-1">
                    {ticariMi ? 'Vergi Kimlik No / İşletme Kayıt No' : 'Muafiyet Belge / Sicil No'}
                  </label>
                  <input
                    type="text"
                    value={muafiyetNo}
                    onChange={(e) => {
                      const val = e.target.value;
                      setMuafiyetNo(val);
                      if (val.trim()) setMuafiyetBeyan('evet');
                    }}
                    placeholder={ticariMi ? 'Örn: 1234567890 / TR-03-...' : 'Örn: GVK-03-2026-...'}
                    className="w-full bg-[#240C28] border border-purple-800/50 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-300 mb-1">
                    {ticariMi ? 'Bağlı Olunan Vergi Dairesi / Belediye' : 'Bağlı Olunan Vergi Dairesi'}
                  </label>
                  <input
                    type="text"
                    value={vergiDairesi}
                    onChange={(e) => setVergiDairesi(e.target.value)}
                    placeholder="Örn: Afyonkarahisar Kocatepe Vergi Dairesi"
                    className="w-full bg-[#240C28] border border-purple-800/50 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-gray-300 mb-1">Belge Veriliş Tarihi</label>
                  <input
                    type="date"
                    value={muafiyetTarih}
                    onChange={(e) => setMuafiyetTarih(e.target.value)}
                    className="w-full bg-[#240C28] border border-purple-800/50 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <BelgeGorselYuklemeKutusu
                  etiket={ticariMi ? 'Vergi Levhası / İşletme Belgesi Fotoğrafı' : 'Esnaf Muafiyet Belgesi Fotoğrafı'}
                  gorselUrl={muafiyetGorselUrl}
                  onGorselDegistir={(url) => {
                    setMuafiyetGorselUrl(url);
                    if (url) setMuafiyetBeyan('evet');
                  }}
                  onHata={(msg) => setHata(msg)}
                />
              </div>
            </div>

            <div className="pt-2 text-[10px] text-gray-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              <span>
                {ticariMi
                  ? 'Ticari işletmelerin yasal satış ve faturalandırma uyumluluğu için zorunludur.'
                  : 'Ev hanımları için şirket kurmadan yasal satış sağlar.'}
              </span>
            </div>
          </div>

          {/* 3. KART: Tarım ve Orman Bakanlığı Gıda İşletme Kayıt Belgesi */}
          <EkYasalBelgeKarti
            baslik={RESMI_BELGE_REHBERI.gidaIsletmeKayit.baslik}
            kanun={RESMI_BELGE_REHBERI.gidaIsletmeKayit.kanun}
            nasilAlinir={RESMI_BELGE_REHBERI.gidaIsletmeKayit.nasilAlinir}
            eDevletLink={RESMI_BELGE_REHBERI.gidaIsletmeKayit.eDevletLink}
            linkMetni="e-Devlet Gıda İşletme Kayıt Sorgulama"
            numaraEtiketi="İşletme Kayıt No (TR-03-...)"
            numaraPlaceholder="Örn: TR-03-K-001234"
            gorselEtiketi="İşletme Kayıt Belgesi Fotoğrafı"
            altNot="5996 sayılı kanun gereği hem ev hem ticari mutfaklar için zorunludur."
            belgeNo={isletmeKayitNo}
            gorselUrl={isletmeKayitGorselUrl}
            onayDurumu={isletmeKayitOnayDurumu}
            redSebebi={isletmeKayitRedSebebi}
            onBelgeNoDegistir={setIsletmeKayitNo}
            onGorselDegistir={setIsletmeKayitGorselUrl}
            onHata={(msg) => setHata(msg)}
          />

          {ticariMi && (
            <>
              {/* 4. KART (Ticari): İşyeri Açma ve Çalışma Ruhsatı */}
              <EkYasalBelgeKarti
                baslik={RESMI_BELGE_REHBERI.calismaRuhsati.baslik}
                kanun={RESMI_BELGE_REHBERI.calismaRuhsati.kanun}
                nasilAlinir={RESMI_BELGE_REHBERI.calismaRuhsati.nasilAlinir}
                eDevletLink={RESMI_BELGE_REHBERI.calismaRuhsati.eDevletLink}
                linkMetni="e-Devlet Belediye Ruhsat İşlemleri"
                numaraEtiketi="Ruhsat Belge No"
                numaraPlaceholder="Örn: RUH-2026-03..."
                gorselEtiketi="Çalışma Ruhsatı Fotoğrafı"
                altNot="Ticari restoran ve lokantalar için belediye ruhsatı zorunludur."
                belgeNo={calismaRuhsatiNo}
                gorselUrl={calismaRuhsatiGorselUrl}
                onayDurumu={calismaRuhsatiOnayDurumu}
                redSebebi={calismaRuhsatiRedSebebi}
                onBelgeNoDegistir={setCalismaRuhsatiNo}
                onGorselDegistir={setCalismaRuhsatiGorselUrl}
                onHata={(msg) => setHata(msg)}
              />

              {/* 5. KART (Ticari): Yetkili Kimlik & İmza Sirküleri / Beyannamesi */}
              <EkYasalBelgeKarti
                baslik={RESMI_BELGE_REHBERI.yetkiliKimlikImza.baslik}
                kanun={RESMI_BELGE_REHBERI.yetkiliKimlikImza.kanun}
                nasilAlinir={RESMI_BELGE_REHBERI.yetkiliKimlikImza.nasilAlinir}
                eDevletLink={RESMI_BELGE_REHBERI.yetkiliKimlikImza.eDevletLink}
                linkMetni="e-Devlet Yetkili Belge Doğrulama"
                numaraEtiketi="Yetkili T.C. Kimlik / Sicil No"
                numaraPlaceholder="Yetkili adı veya sicil no"
                gorselEtiketi="Yetkili Kimlik / İmza Beyannamesi Fotoğrafı"
                altNot="Hakediş ve ticari sözleşme doğrulaması için gereklidir."
                belgeNo={yetkiliKimlikNo}
                gorselUrl={yetkiliBelgeGorselUrl}
                onayDurumu={yetkiliBelgeOnayDurumu}
                redSebebi={yetkiliBelgeRedSebebi}
                onBelgeNoDegistir={setYetkiliKimlikNo}
                onGorselDegistir={setYetkiliBelgeGorselUrl}
                onHata={(msg) => setHata(msg)}
              />
            </>
          )}
        </div>
      )}

      {/* Kaydet Butonu */}
      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={kaydediliyor || yukleniyor}
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 text-gray-950 font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 cursor-pointer transition-all disabled:opacity-50"
        >
          {kaydediliyor ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{kaydediliyor ? 'Kaydediliyor...' : 'Belge Bilgilerini Kaydet ve Güncelle'}</span>
        </button>
      </div>
    </form>
  );
};
