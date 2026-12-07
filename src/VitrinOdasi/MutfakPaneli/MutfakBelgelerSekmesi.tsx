import React, { useState, useEffect, useMemo, useRef } from 'react';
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
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';
import {
  RESMI_BELGE_REHBERI,
  BelgeBeyanDurumu,
  BelgeAdimKimligi,
  SiraliBelgeAdimi,
  belgeBeyaniniCozumle,
  belgeDurumOzetiGetir,
  belgeGercektenOnayliMi,
} from '@/src/MalzemeCekmeceleri/MutfakYonetimi/BelgelerVeIzinler';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import { belgeCanliDinle, belgeGetir, belgeKaydet } from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { patronBildirimiEkle } from '@/src/MalzemeCekmeceleri/PatronBildirimServisi';
import { kullaniciHafizasiKullan } from '@/src/OrtakHavuz/KullaniciHafizasi';
import { mutfakRoluMu } from '@/src/MalzemeCekmeceleri/Mutfak/mutfakKullaniciSorgusu';
import { BelgeGorselYuklemeKutusu } from './BelgeGorselYuklemeKutusu';
import { EkYasalBelgeKarti } from './EkYasalBelgeKarti';
import { BelgeAdimCubugu } from './BelgeAdimCubugu';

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
  const [adimGecisMesaji, setAdimGecisMesaji] = useState<string | null>(null);
  const [hata, setHata] = useState<string | null>(null);
  const [aktifAdim, setAktifAdim] = useState<BelgeAdimKimligi>('hijyen');
  const [tumunuGoster, setTumunuGoster] = useState(false);
  const ilkAdimSecildiRef = useRef(false);
  const formAlaniRef = useRef<HTMLFormElement>(null);

  const hedefMutfakBelgeId = mutfakKaydi?.id || mutfakKaydi?.kimlik || mutfakId;

  useEffect(() => {
    let aktif = true;
    const yukle = async () => {
      setYukleniyor(true);

      let bulunanMutfak = mutfakKaydi || null;
      let kullaniciKaydi: any = aktifKullanici || null;

      if (canliFirebaseAktifMi() && hedefMutfakBelgeId) {
        try {
          const eslesenMutfak = await belgeGetir<any>('mutfaklar', hedefMutfakBelgeId);
          if (eslesenMutfak) bulunanMutfak = eslesenMutfak;

          const kullaniciId =
            eslesenMutfak?.sahip_id ||
            aktifKullanici?.kimlik ||
            aktifKullanici?.id ||
            hedefMutfakBelgeId;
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

        if (!ilkAdimSecildiRef.current) {
          const rol = bulunanMutfak?.rol || bulunanMutfak?.mutfak_turu || kullaniciKaydi?.rol || 'ev_mutfagi';
          const ticari = rol === 'ticari_restoran';
          const hEksik =
            b.hijyenOnayDurumu === 'reddedildi' ||
            (!hGercekOnayli && (!(hNo.trim() || hGorsel.trim()) || hBeyan === 'hayir_alacagim'));
          const mEksik =
            b.muafiyetOnayDurumu === 'reddedildi' ||
            (!mGercekOnayli && (!(mNo.trim() || mGorsel.trim()) || mBeyan === 'hayir_alacagim'));
          const ikEksik =
            b.isletmeKayitOnayDurumu === 'reddedildi' ||
            (b.isletmeKayitOnayDurumu !== 'onaylandi' && !(ikNo.trim() || ikGorsel.trim()));
          const crEksik =
            ticari &&
            (b.calismaRuhsatiOnayDurumu === 'reddedildi' ||
              (b.calismaRuhsatiOnayDurumu !== 'onaylandi' && !(crNo.trim() || crGorsel.trim())));
          const ykEksik =
            ticari &&
            (b.yetkiliBelgeOnayDurumu === 'reddedildi' ||
              (b.yetkiliBelgeOnayDurumu !== 'onaylandi' && !(ykNo.trim() || ykGorsel.trim())));

          if (hEksik) setAktifAdim('hijyen');
          else if (mEksik) setAktifAdim('esnaf_muafiyeti');
          else if (ikEksik) setAktifAdim('isletme_kayit');
          else if (crEksik) setAktifAdim('calisma_ruhsati');
          else if (ykEksik) setAktifAdim('yetkili_kimlik');
          else setAktifAdim('hijyen');
          ilkAdimSecildiRef.current = true;
        }

        setYukleniyor(false);
      }
    };
    yukle();

    const abonelikDurdur =
      canliFirebaseAktifMi() && hedefMutfakBelgeId
        ? belgeCanliDinle<any>('mutfaklar', hedefMutfakBelgeId, (guncelMutfak) => {
            if (!aktif || !guncelMutfak) return;
            const b = guncelMutfak.belgeler || {};
            const hGercekOnayli = belgeGercektenOnayliMi({
              kokOnayFlag: Boolean(guncelMutfak.hijyen_onayli_mi),
              onayDurumu: b.hijyenOnayDurumu,
              belgeVarMi: b.hijyenBelgesiVarMi,
              belgeBeyan: b.hijyenBeyan,
              seciliBeyan: b.hijyenBeyan || '',
            });
            const mGercekOnayli = belgeGercektenOnayliMi({
              kokOnayFlag: Boolean(guncelMutfak.esnaf_muafiyet_onayli_mi),
              onayDurumu: b.muafiyetOnayDurumu,
              belgeVarMi: b.esnafMuafiyetVarMi,
              belgeBeyan: b.muafiyetBeyan,
              seciliBeyan: b.muafiyetBeyan || '',
            });

            setHijyenOnayli(hGercekOnayli);
            if (b.hijyenOnayDurumu) setHijyenOnayDurumu(b.hijyenOnayDurumu);
            setHijyenRedSebebi(b.hijyenRedSebebi || '');

            setMuafiyetOnayli(mGercekOnayli);
            if (b.muafiyetOnayDurumu) setMuafiyetOnayDurumu(b.muafiyetOnayDurumu);
            setMuafiyetRedSebebi(b.muafiyetRedSebebi || '');

            if (b.isletmeKayitOnayDurumu) setIsletmeKayitOnayDurumu(b.isletmeKayitOnayDurumu);
            setIsletmeKayitRedSebebi(b.isletmeKayitRedSebebi || '');

            if (b.calismaRuhsatiOnayDurumu) setCalismaRuhsatiOnayDurumu(b.calismaRuhsatiOnayDurumu);
            setCalismaRuhsatiRedSebebi(b.calismaRuhsatiRedSebebi || '');

            if (b.yetkiliBelgeOnayDurumu) setYetkiliBelgeOnayDurumu(b.yetkiliBelgeOnayDurumu);
            setYetkiliBelgeRedSebebi(b.yetkiliBelgeRedSebebi || '');
          })
        : () => {};

    return () => {
      aktif = false;
      abonelikDurdur();
    };
  }, [hedefMutfakBelgeId, mutfakKaydi?.id, mutfakKaydi?.kimlik, aktifKullanici?.kimlik, aktifKullanici?.hijyen_belgesi_durumu, aktifKullanici?.esnaf_muafiyet_durumu]);

  const guncelle = async (e: React.FormEvent) => {
    e.preventDefault();
    setHata(null);
    setKaydedildi(false);

    if (!tumunuGoster) {
      const aktifAdimBosMu =
        (aktifAdim === 'hijyen' && !hijyenNo.trim() && !hijyenGorselUrl.trim() && !hijyenBeyan) ||
        (aktifAdim === 'esnaf_muafiyeti' && !muafiyetNo.trim() && !muafiyetGorselUrl.trim() && !muafiyetBeyan) ||
        (aktifAdim === 'isletme_kayit' && !isletmeKayitNo.trim() && !isletmeKayitGorselUrl.trim()) ||
        (aktifAdim === 'calisma_ruhsati' && !calismaRuhsatiNo.trim() && !calismaRuhsatiGorselUrl.trim()) ||
        (aktifAdim === 'yetkili_kimlik' && !yetkiliKimlikNo.trim() && !yetkiliBelgeGorselUrl.trim());
      if (aktifAdimBosMu) {
        setHata('Lütfen bu adımdaki belge numarasını veya fotoğrafını ekleyiniz (ya da beyanınızı seçiniz).');
        return;
      }
    }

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

      if (canliFirebaseAktifMi() && hedefMutfakBelgeId) {
        const mutfak = (await belgeGetir<any>('mutfaklar', hedefMutfakBelgeId)) || mutfakKaydi;
        const hedefId = mutfak?.id || mutfak?.kimlik || hedefMutfakBelgeId;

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

      // Sıradaki eksik belgeye otomatik geç (adım adım rehber)
      const hTamam =
        yeniHijyenOnayDurumu === 'onaylandi' ||
        (hijyenVarMi && Boolean(temizHijyenNo || temizHijyenGorsel));
      const mTamam =
        yeniMuafiyetOnayDurumu === 'onaylandi' ||
        (muafiyetVarMi && Boolean(temizMuafiyetNo || temizMuafiyetGorsel));
      const ikTamam =
        yeniIsletmeKayitOnayDurumu === 'onaylandi' ||
        Boolean(temizIsletmeKayitNo || temizIsletmeKayitGorsel);
      const crTamam =
        !ticariKayitMi ||
        yeniCalismaRuhsatiOnayDurumu === 'onaylandi' ||
        Boolean(temizCalismaRuhsatiNo || temizCalismaRuhsatiGorsel);
      const ykTamam =
        !ticariKayitMi ||
        yeniYetkiliBelgeOnayDurumu === 'onaylandi' ||
        Boolean(temizYetkiliKimlikNo || temizYetkiliBelgeGorsel);

      const guncelSiraliTamamDurumu: Array<{ kimlik: BelgeAdimKimligi; baslik: string; tamam: boolean }> = [
        { kimlik: 'hijyen', baslik: 'MEB Hijyen Eğitimi Belgesi', tamam: hTamam },
        {
          kimlik: 'esnaf_muafiyeti',
          baslik: ticariKayitMi ? 'Vergi Levhası / İşletme Belgesi' : 'Esnaf Vergi Muafiyet Belgesi',
          tamam: mTamam,
        },
        { kimlik: 'isletme_kayit', baslik: 'Tarım Bakanlığı Gıda İşletme Kayıt Belgesi', tamam: ikTamam },
      ];
      if (ticariKayitMi) {
        guncelSiraliTamamDurumu.push(
          { kimlik: 'calisma_ruhsati', baslik: 'İşyeri Açma ve Çalışma Ruhsatı', tamam: crTamam },
          { kimlik: 'yetkili_kimlik', baslik: 'Yetkili Kimlik & İmza Beyannamesi', tamam: ykTamam }
        );
      }

      const mevcutAdimBilgisi = guncelSiraliTamamDurumu.find((a) => a.kimlik === aktifAdim);
      const siradakiEksik = guncelSiraliTamamDurumu.find((a) => !a.tamam && a.kimlik !== aktifAdim)
        || guncelSiraliTamamDurumu.find((a) => !a.tamam);

      if (!tumunuGoster && mevcutAdimBilgisi?.tamam && siradakiEksik && siradakiEksik.kimlik !== aktifAdim) {
        setAktifAdim(siradakiEksik.kimlik);
        setAdimGecisMesaji(
          `${mevcutAdimBilgisi.baslik} kaydedildi! Şimdi sıradaki adım olan ${siradakiEksik.baslik} belgesini yükleyebilirsiniz.`
        );
        setTimeout(() => {
          formAlaniRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
      } else {
        setAdimGecisMesaji(null);
      }

      setKaydedildi(true);
      setTimeout(() => setKaydedildi(false), 4500);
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

  const acikAdimlar: SiraliBelgeAdimi[] = useMemo(() => {
    const [hKayitBeyan, hKayitNo = '', , , hKayitGorsel = ''] = baslangicHijyenImza.split('|');
    const kayitliHijyenTamam =
      hijyenOnayDurumu === 'onaylandi' ||
      (hijyenOnayDurumu !== 'reddedildi' &&
        hKayitBeyan !== 'hayir_alacagim' &&
        Boolean(hKayitNo.trim() || hKayitGorsel.trim()));

    const [mKayitBeyan, mKayitNo = '', , , mKayitGorsel = ''] = baslangicMuafiyetImza.split('|');
    const kayitliMuafiyetTamam =
      muafiyetOnayDurumu === 'onaylandi' ||
      (muafiyetOnayDurumu !== 'reddedildi' &&
        mKayitBeyan !== 'hayir_alacagim' &&
        Boolean(mKayitNo.trim() || mKayitGorsel.trim()));

    const kayitliMuafiyetVerisiVar = Boolean(
      mKayitNo.trim() ||
        mKayitGorsel.trim() ||
        muafiyetOnayDurumu === 'onaylandi' ||
        muafiyetOnayDurumu === 'reddedildi'
    );

    const [ikKayitNo = '', ikKayitGorsel = ''] = baslangicIsletmeKayitImza.split('|');
    const kayitliIsletmeTamam =
      isletmeKayitOnayDurumu === 'onaylandi' ||
      (isletmeKayitOnayDurumu !== 'reddedildi' &&
        Boolean(ikKayitNo.trim() || ikKayitGorsel.trim()));
    const kayitliIsletmeVerisiVar = Boolean(
      ikKayitNo.trim() ||
        ikKayitGorsel.trim() ||
        isletmeKayitOnayDurumu === 'onaylandi' ||
        isletmeKayitOnayDurumu === 'reddedildi'
    );

    const [crKayitNo = '', crKayitGorsel = ''] = baslangicRuhsatImza.split('|');
    const kayitliRuhsatTamam =
      calismaRuhsatiOnayDurumu === 'onaylandi' ||
      (calismaRuhsatiOnayDurumu !== 'reddedildi' &&
        Boolean(crKayitNo.trim() || crKayitGorsel.trim()));
    const kayitliRuhsatVerisiVar = Boolean(
      crKayitNo.trim() ||
        crKayitGorsel.trim() ||
        calismaRuhsatiOnayDurumu === 'onaylandi' ||
        calismaRuhsatiOnayDurumu === 'reddedildi'
    );

    const [ykKayitNo = '', ykKayitGorsel = ''] = baslangicYetkiliImza.split('|');
    const kayitliYetkiliTamam =
      yetkiliBelgeOnayDurumu === 'onaylandi' ||
      (yetkiliBelgeOnayDurumu !== 'reddedildi' &&
        Boolean(ykKayitNo.trim() || ykKayitGorsel.trim()));
    const kayitliYetkiliVerisiVar = Boolean(
      ykKayitNo.trim() ||
        ykKayitGorsel.trim() ||
        yetkiliBelgeOnayDurumu === 'onaylandi' ||
        yetkiliBelgeOnayDurumu === 'reddedildi'
    );

    const liste: SiraliBelgeAdimi[] = [
      {
        kimlik: 'hijyen',
        adimNo: 1,
        baslik: 'MEB Hijyen Eğitimi Belgesi',
        kisaBaslik: 'Hijyen Belgesi',
        aciklama: 'e-Devlet veya Halk Eğitim barkodlu hijyen belgesi.',
        tamamlandiMi: kayitliHijyenTamam,
        onayDurumu: hijyenOnayDurumu,
      },
    ];

    if (kayitliHijyenTamam || kayitliMuafiyetVerisiVar) {
      liste.push({
        kimlik: 'esnaf_muafiyeti',
        adimNo: 2,
        baslik: ticariMi ? 'Vergi Levhası / İşletme Belgesi' : 'Esnaf Vergi Muafiyet Belgesi',
        kisaBaslik: ticariMi ? 'Vergi Levhası' : 'Esnaf Muafiyeti',
        aciklama: ticariMi ? 'Güncel vergi levhası.' : 'GVK 9/10 esnaf vergi muafiyet belgesi.',
        tamamlandiMi: kayitliMuafiyetTamam,
        onayDurumu: muafiyetOnayDurumu,
      });
    }

    if ((kayitliHijyenTamam && kayitliMuafiyetTamam) || kayitliIsletmeVerisiVar) {
      liste.push({
        kimlik: 'isletme_kayit',
        adimNo: 3,
        baslik: 'Tarım Bakanlığı Gıda İşletme Kayıt Belgesi',
        kisaBaslik: 'İşletme Kayıt',
        aciklama: 'Tarım ve Orman Bakanlığı Gıda İşletme Kayıt Belgesi.',
        tamamlandiMi: kayitliIsletmeTamam,
        onayDurumu: isletmeKayitOnayDurumu,
      });
    }

    if (ticariMi) {
      if (
        (kayitliHijyenTamam && kayitliMuafiyetTamam && kayitliIsletmeTamam) ||
        kayitliRuhsatVerisiVar
      ) {
        liste.push({
          kimlik: 'calisma_ruhsati',
          adimNo: 4,
          baslik: 'İşyeri Açma ve Çalışma Ruhsatı',
          kisaBaslik: 'Çalışma Ruhsatı',
          aciklama: 'Belediye çalışma ruhsatı.',
          tamamlandiMi: kayitliRuhsatTamam,
          onayDurumu: calismaRuhsatiOnayDurumu,
        });
      }

      if (
        (kayitliHijyenTamam &&
          kayitliMuafiyetTamam &&
          kayitliIsletmeTamam &&
          kayitliRuhsatTamam) ||
        kayitliYetkiliVerisiVar
      ) {
        liste.push({
          kimlik: 'yetkili_kimlik',
          adimNo: 5,
          baslik: 'Yetkili Kimlik & İmza Beyannamesi',
          kisaBaslik: 'Yetkili Kimlik',
          aciklama: 'Yetkili kimlik ve imza beyannamesi.',
          tamamlandiMi: kayitliYetkiliTamam,
          onayDurumu: yetkiliBelgeOnayDurumu,
        });
      }
    }

    return liste;
  }, [
    ticariMi,
    baslangicHijyenImza,
    hijyenOnayDurumu,
    baslangicMuafiyetImza,
    muafiyetOnayDurumu,
    baslangicIsletmeKayitImza,
    isletmeKayitOnayDurumu,
    baslangicRuhsatImza,
    calismaRuhsatiOnayDurumu,
    baslangicYetkiliImza,
    yetkiliBelgeOnayDurumu,
  ]);

  const aktifAdimIndeks = Math.max(
    0,
    acikAdimlar.findIndex((a) => a.kimlik === aktifAdim)
  );
  const kartGoster = (kimlik: BelgeAdimKimligi) =>
    acikAdimlar.some((a) => a.kimlik === kimlik) && (tumunuGoster || aktifAdim === kimlik);

  return (
    <form ref={formAlaniRef} onSubmit={guncelle} className="space-y-5">
      {/* Üst Bilgilendirme Kartı */}
      <div className="p-4 rounded-2xl bg-[#1A081D] border border-amber-500/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-amber-500/20 to-purple-900/50 border border-amber-500/30 flex items-center justify-center shrink-0">
            <Award className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h3 className="font-extrabold text-white text-sm sm:text-base flex items-center gap-2 flex-wrap">
              <span>
                {acikAdimlar.length <= 1 ? `${mutfakAdi} — Hijyen Belgesi` : `${mutfakAdi} — Resmi Belgeler`}
              </span>
              {yasalUygunMu ? (
                <span className="text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-700 px-2 py-0.5 rounded-full font-bold">
                  ✓ Onaylı
                </span>
              ) : (
                <span className="text-[10px] bg-amber-950 text-amber-300 border border-amber-700 px-2 py-0.5 rounded-full font-bold">
                  ⏳ Belge / Onay Bekleniyor
                </span>
              )}
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              {acikAdimlar.length <= 1
                ? 'e-Devlet veya Halk Eğitim üzerinden aldığınız hijyen belgenizi girip kaydediniz.'
                : 'Belge bilgilerinizi girip kaydettiğinizde Patron incelemesine iletilir.'}
            </p>
          </div>
        </div>
      </div>

      {!yukleniyor && (
        <BelgeAdimCubugu
          acikAdimlar={acikAdimlar}
          aktifAdim={aktifAdim}
          tumunuGoster={tumunuGoster}
          onAdimSec={(kimlik) => {
            setTumunuGoster(false);
            setAktifAdim(kimlik);
            setAdimGecisMesaji(null);
          }}
          onTumunuGosterDegistir={() => {
            setTumunuGoster((prev) => !prev);
            setAdimGecisMesaji(null);
          }}
        />
      )}

      {hata && (
        <div className="p-3 bg-rose-950/80 border border-rose-600 text-rose-200 text-xs rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{hata}</span>
        </div>
      )}

      {kaydedildi && (
        <div className="p-3.5 bg-emerald-950/80 border border-emerald-600 text-emerald-200 text-xs rounded-xl flex items-center gap-2.5 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>
            {adimGecisMesaji ||
              'Belge bilgileriniz ve beyan durumunuz veritabanına kalıcı olarak kaydedildi ve incelemeye iletildi.'}
          </span>
        </div>
      )}

      {yukleniyor ? (
        <div className="py-10 flex items-center justify-center gap-2 text-xs text-purple-300">
          <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
          <span>Mutfak belge kayıtları yükleniyor...</span>
        </div>
      ) : (
        <div className={tumunuGoster ? 'grid grid-cols-1 md:grid-cols-2 gap-6' : 'max-w-2xl mx-auto w-full'}>
          {/* 1. KART: MEB Hijyen Eğitimi Belgesi */}
          {kartGoster('hijyen') && (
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
          )}

          {/* 2. KART: Ev Mutfağı için Esnaf Vergi Muafiyeti / Ticari Mutfak için Vergi Levhası & İşletme Belgesi */}
          {kartGoster('esnaf_muafiyeti') && (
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
          )}

          {/* 3. KART: Tarım ve Orman Bakanlığı Gıda İşletme Kayıt Belgesi */}
          {kartGoster('isletme_kayit') && (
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
          )}

          {ticariMi && (
            <>
              {/* 4. KART (Ticari): İşyeri Açma ve Çalışma Ruhsatı */}
              {kartGoster('calisma_ruhsati') && (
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
              )}

              {/* 5. KART (Ticari): Yetkili Kimlik & İmza Sirküleri / Beyannamesi */}
              {kartGoster('yetkili_kimlik') && (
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
              )}
            </>
          )}
        </div>
      )}

      {/* Kaydet & Açık Belgeler Arası Geçiş Kontrolleri */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        {!tumunuGoster && acikAdimlar.length > 1 ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={aktifAdimIndeks === 0}
              onClick={() => {
                if (aktifAdimIndeks > 0) {
                  setAktifAdim(acikAdimlar[aktifAdimIndeks - 1].kimlik);
                  setAdimGecisMesaji(null);
                }
              }}
              className="px-3.5 py-2 rounded-xl bg-[#240C28] hover:bg-purple-900/60 border border-purple-800/60 text-purple-200 text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Önceki</span>
            </button>
            {aktifAdimIndeks < acikAdimlar.length - 1 && (
              <button
                type="button"
                onClick={() => {
                  setAktifAdim(acikAdimlar[aktifAdimIndeks + 1].kimlik);
                  setAdimGecisMesaji(null);
                }}
                className="px-3.5 py-2 rounded-xl bg-[#240C28] hover:bg-purple-900/60 border border-purple-800/60 text-purple-200 text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
              >
                <span>Sonraki</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        ) : (
          <div />
        )}

        <button
          type="submit"
          disabled={kaydediliyor || yukleniyor}
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 text-gray-950 font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 cursor-pointer transition-all disabled:opacity-50 ml-auto"
        >
          {kaydediliyor ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{kaydediliyor ? 'Kaydediliyor...' : 'Belgeyi Kaydet'}</span>
        </button>
      </div>
    </form>
  );
};
