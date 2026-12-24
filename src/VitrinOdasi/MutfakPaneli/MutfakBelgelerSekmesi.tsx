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
  VergiBelgeTuru,
  belgeBeyaniniCozumle,
  belgeDurumOzetiGetir,
  belgeGercektenOnayliMi,
  mutfakTicariMi,
  mutfakUcBelgeOnayliMi,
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

export const MutfakBelgelerSekmesi: React.FC<MutfakBelgelerSekmesiProps> = ({
  mutfakId,
  mutfakAdi,
  mutfakKaydi,
}) => {
  const { aktifKullanici, aktifKullaniciBilgisiGuncelle } = kullaniciHafizasiKullan();

  // 1. MEB Hijyen Eğitimi Sertifikası
  const [hijyenNo, setHijyenNo] = useState('');
  const [hijyenKurum, setHijyenKurum] = useState('');
  const [hijyenTarih, setHijyenTarih] = useState('');
  const [hijyenOnayli, setHijyenOnayli] = useState(false);
  const [hijyenOnayDurumu, setHijyenOnayDurumu] = useState<string>('yuklenmedi');
  const [hijyenRedSebebi, setHijyenRedSebebi] = useState<string>('');
  const [hijyenBeyan, setHijyenBeyan] = useState<BelgeBeyanDurumu>('');
  const [hijyenGorselUrl, setHijyenGorselUrl] = useState('');
  const [baslangicHijyenImza, setBaslangicHijyenImza] = useState('');

  // 2. Vergi / Muafiyet Belgesi (Vergi Levhalı / GVK Onaylı)
  const [vergiBelgeTuru, setVergiBelgeTuru] = useState<VergiBelgeTuru>('gvk_onayli');
  const [muafiyetNo, setMuafiyetNo] = useState('');
  const [vergiDairesi, setVergiDairesi] = useState('');
  const [muafiyetTarih, setMuafiyetTarih] = useState('');
  const [muafiyetOnayli, setMuafiyetOnayli] = useState(false);
  const [muafiyetOnayDurumu, setMuafiyetOnayDurumu] = useState<string>('yuklenmedi');
  const [muafiyetRedSebebi, setMuafiyetRedSebebi] = useState<string>('');
  const [muafiyetBeyan, setMuafiyetBeyan] = useState<BelgeBeyanDurumu>('');
  const [muafiyetGorselUrl, setMuafiyetGorselUrl] = useState('');
  const [baslangicMuafiyetImza, setBaslangicMuafiyetImza] = useState('');

  // 3. Gıda Kayıt / İşletme Belgesi (Tarım Md.)
  const [gidaKayitNo, setGidaKayitNo] = useState('');
  const [gidaKayitKurum, setGidaKayitKurum] = useState('');
  const [gidaKayitTarihi, setGidaKayitTarihi] = useState('');
  const [gidaKayitOnayli, setGidaKayitOnayli] = useState(false);
  const [gidaKayitOnayDurumu, setGidaKayitOnayDurumu] = useState<string>('yuklenmedi');
  const [gidaKayitRedSebebi, setGidaKayitRedSebebi] = useState<string>('');
  const [gidaKayitBeyan, setGidaKayitBeyan] = useState<BelgeBeyanDurumu>('');
  const [gidaKayitGorselUrl, setGidaKayitGorselUrl] = useState('');
  const [baslangicGidaKayitImza, setBaslangicGidaKayitImza] = useState('');

  // Ticari Ek Belgeler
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
  const [canliMutfakKaydi, setCanliMutfakKaydi] = useState<any>(mutfakKaydi || null);
  const ilkAdimSecildiRef = useRef(false);
  const formAlaniRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (mutfakKaydi) {
      setCanliMutfakKaydi(mutfakKaydi);
    }
  }, [mutfakKaydi]);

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
        setCanliMutfakKaydi(bulunanMutfak);
        const b = bulunanMutfak?.belgeler || {};

        // 1. Hijyen Belgesi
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
          hBeyan === 'alacagim'
            ? 'yuklenmedi'
            : b.hijyenOnayDurumu || (hGercekOnayli ? 'onaylandi' : 'yuklenmedi')
        );
        setHijyenRedSebebi(b.hijyenRedSebebi || '');
        setHijyenGorselUrl(hGorsel);
        setHijyenBeyan(hBeyan);
        setBaslangicHijyenImza(`${hBeyan}|${hNo}|${hKurum}|${hTarih}|${hGorsel}`);

        // 2. Vergi Muafiyeti / Levhası
        const yuklenenTicariMi = mutfakTicariMi(bulunanMutfak, kullaniciKaydi || aktifKullanici);
        const mNo =
          b.vergiMuafiyetNo ||
          b.muafiyetNo ||
          (yuklenenTicariMi ? bulunanMutfak?.vergi_no || kullaniciKaydi?.vergi_no || '' : '');
        const vDairesi =
          b.vergiDairesi ||
          (yuklenenTicariMi ? bulunanMutfak?.vergi_dairesi || kullaniciKaydi?.vergi_dairesi || '' : '');
        const mTarih = b.muafiyetVerilisTarihi || b.muafiyetTarih || '';
        const mGorsel = b.muafiyetBelgeGorseliUrl || b.vergiLevhasiGorseliUrl || '';
        const mBeyan = belgeBeyaniniCozumle(
          mGorsel || !yuklenenTicariMi ? mNo : b.muafiyetBeyan === 'var' ? mNo : '',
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

        const yuklenenVergiTuru: VergiBelgeTuru = yuklenenTicariMi ? 'vergi_levhali' : 'gvk_onayli';

        setVergiBelgeTuru(yuklenenVergiTuru);
        setMuafiyetNo(mNo);
        setVergiDairesi(vDairesi);
        setMuafiyetTarih(mTarih);
        setMuafiyetOnayli(mGercekOnayli);
        setMuafiyetOnayDurumu(
          mBeyan === 'alacagim'
            ? 'yuklenmedi'
            : b.muafiyetOnayDurumu || (mGercekOnayli ? 'onaylandi' : 'yuklenmedi')
        );
        setMuafiyetRedSebebi(b.muafiyetRedSebebi || '');
        setMuafiyetGorselUrl(mGorsel);
        setMuafiyetBeyan(mBeyan);
        setBaslangicMuafiyetImza(`${yuklenenVergiTuru}|${mBeyan}|${mNo}|${vDairesi}|${mTarih}|${mGorsel}`);

        // 3. Gıda Kayıt / İşletme Belgesi (Tarım Md.)
        const gkNo = b.gidaKayitNo || b.isletmeKayitNo || '';
        const gkKurum = b.gidaKayitKurum || '';
        const gkTarih = b.gidaKayitTarihi || '';
        const gkGorsel = b.gidaKayitBelgeGorseliUrl || b.isletmeKayitGorseliUrl || '';
        const gkBeyan = belgeBeyaniniCozumle(
          gkNo,
          b.gidaKayitVarMi,
          kullaniciKaydi?.gida_kayit_durumu,
          gkGorsel,
          b.gidaKayitBeyan
        );
        const gkGercekOnayli = belgeGercektenOnayliMi({
          kokOnayFlag: Boolean(bulunanMutfak?.gida_kayit_onayli_mi),
          onayDurumu: b.gidaKayitOnayDurumu || b.isletmeKayitOnayDurumu,
          belgeVarMi: b.gidaKayitVarMi,
          belgeBeyan: b.gidaKayitBeyan,
          seciliBeyan: gkBeyan,
        });

        setGidaKayitNo(gkNo);
        setGidaKayitKurum(gkKurum);
        setGidaKayitTarihi(gkTarih);
        setGidaKayitOnayli(gkGercekOnayli);
        setGidaKayitOnayDurumu(
          gkBeyan === 'alacagim'
            ? 'yuklenmedi'
            : b.gidaKayitOnayDurumu ||
              b.isletmeKayitOnayDurumu ||
              (gkGercekOnayli ? 'onaylandi' : 'yuklenmedi')
        );
        setGidaKayitRedSebebi(b.gidaKayitRedSebebi || b.isletmeKayitRedSebebi || '');
        setGidaKayitGorselUrl(gkGorsel);
        setGidaKayitBeyan(gkBeyan);
        setBaslangicGidaKayitImza(`${gkBeyan}|${gkNo}|${gkKurum}|${gkTarih}|${gkGorsel}`);

        // 4. Çalışma Ruhsatı (Ticari)
        const crNo = b.calismaRuhsatiNo || '';
        const crGorsel = b.calismaRuhsatiGorseliUrl || '';
        setCalismaRuhsatiNo(crNo);
        setCalismaRuhsatiGorselUrl(crGorsel);
        setCalismaRuhsatiOnayDurumu(
          b.calismaRuhsatiOnayDurumu || (crNo || crGorsel ? 'beklemede' : 'yuklenmedi')
        );
        setCalismaRuhsatiRedSebebi(b.calismaRuhsatiRedSebebi || '');
        setBaslangicRuhsatImza(`${crNo}|${crGorsel}`);

        // 5. Yetkili Kimlik & İmza (Ticari)
        const ykNo = b.yetkiliKimlikNo || '';
        const ykGorsel = b.yetkiliBelgeGorseliUrl || '';
        setYetkiliKimlikNo(ykNo);
        setYetkiliBelgeGorselUrl(ykGorsel);
        setYetkiliBelgeOnayDurumu(
          b.yetkiliBelgeOnayDurumu || (ykNo || ykGorsel ? 'beklemede' : 'yuklenmedi')
        );
        setYetkiliBelgeRedSebebi(b.yetkiliBelgeRedSebebi || '');
        setBaslangicYetkiliImza(`${ykNo}|${ykGorsel}`);

        if (!ilkAdimSecildiRef.current) {
          const rol =
            bulunanMutfak?.rol ||
            bulunanMutfak?.mutfak_turu ||
            kullaniciKaydi?.rol ||
            'ev_mutfagi';
          const ticari = rol === 'ticari_restoran';
          const hEksik =
            b.hijyenOnayDurumu === 'reddedildi' ||
            (!hGercekOnayli && (!(hNo.trim() || hGorsel.trim()) || hBeyan === 'alacagim'));
          const mEksik =
            b.muafiyetOnayDurumu === 'reddedildi' ||
            (!mGercekOnayli && (!(mNo.trim() || mGorsel.trim()) || mBeyan === 'alacagim'));
          const gkEksik =
            (b.gidaKayitOnayDurumu || b.isletmeKayitOnayDurumu) === 'reddedildi' ||
            (!gkGercekOnayli && (!(gkNo.trim() || gkGorsel.trim()) || gkBeyan === 'alacagim'));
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
          else if (gkEksik) setAktifAdim('isletme_kayit');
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
            setCanliMutfakKaydi(guncelMutfak);
            const b = guncelMutfak.belgeler || {};
            const hGercekOnayli = belgeGercektenOnayliMi({
              kokOnayFlag: guncelMutfak.hijyen_onayli_mi === true,
              onayDurumu: b.hijyenOnayDurumu,
              belgeVarMi: b.hijyenBelgesiVarMi,
              belgeBeyan: b.hijyenBeyan,
              seciliBeyan: b.hijyenBeyan || '',
            });
            const mGercekOnayli = belgeGercektenOnayliMi({
              kokOnayFlag: guncelMutfak.esnaf_muafiyet_onayli_mi === true,
              onayDurumu: b.muafiyetOnayDurumu,
              belgeVarMi: b.esnafMuafiyetVarMi,
              belgeBeyan: b.muafiyetBeyan,
              seciliBeyan: b.muafiyetBeyan || '',
            });
            const gkGercekOnayli = belgeGercektenOnayliMi({
              kokOnayFlag: guncelMutfak.gida_kayit_onayli_mi === true,
              onayDurumu: b.gidaKayitOnayDurumu || b.isletmeKayitOnayDurumu,
              belgeVarMi: b.gidaKayitVarMi,
              belgeBeyan: b.gidaKayitBeyan,
              seciliBeyan: b.gidaKayitBeyan || '',
            });

            setHijyenOnayli(hGercekOnayli);
            setHijyenOnayDurumu(
              hGercekOnayli
                ? 'onaylandi'
                : b.hijyenOnayDurumu && b.hijyenOnayDurumu !== 'onaylandi'
                ? b.hijyenOnayDurumu
                : b.hijyenBeyan === 'var'
                ? 'beklemede'
                : 'yuklenmedi'
            );
            setHijyenRedSebebi(b.hijyenRedSebebi || '');

            setMuafiyetOnayli(mGercekOnayli);
            setMuafiyetOnayDurumu(
              mGercekOnayli
                ? 'onaylandi'
                : b.muafiyetOnayDurumu && b.muafiyetOnayDurumu !== 'onaylandi'
                ? b.muafiyetOnayDurumu
                : b.muafiyetBeyan === 'var'
                ? 'beklemede'
                : 'yuklenmedi'
            );
            setMuafiyetRedSebebi(b.muafiyetRedSebebi || '');

            setGidaKayitOnayli(gkGercekOnayli);
            const gkHamDurum = b.gidaKayitOnayDurumu || b.isletmeKayitOnayDurumu;
            setGidaKayitOnayDurumu(
              gkGercekOnayli
                ? 'onaylandi'
                : gkHamDurum && gkHamDurum !== 'onaylandi'
                ? gkHamDurum
                : b.gidaKayitBeyan === 'var'
                ? 'beklemede'
                : 'yuklenmedi'
            );
            setGidaKayitRedSebebi(b.gidaKayitRedSebebi || b.isletmeKayitRedSebebi || '');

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
  }, [hedefMutfakBelgeId, mutfakKaydi?.id, mutfakKaydi?.kimlik, aktifKullanici?.kimlik]);

  // Belge Doğrulama ve Güncelleme Fonksiyonu
  const guncelle = async (e: React.FormEvent) => {
    e.preventDefault();
    setHata(null);
    setKaydedildi(false);

    // Kural 2: Boş Var Beyanı Yasak Kontrolleri
    if (hijyenBeyan === 'var' && !hijyenNo.trim() && !hijyenGorselUrl.trim()) {
      setHata(
        'MEB Hijyen Sertifikası için "Evet, belgem var" seçtiniz; lütfen belge barkod numarası giriniz veya belge fotoğrafını yükleyiniz.'
      );
      return;
    }
    if (muafiyetBeyan === 'var' && !muafiyetNo.trim() && !muafiyetGorselUrl.trim()) {
      setHata(
        'Vergi / Muafiyet Belgesi için "Evet, belgem var" seçtiniz; lütfen vergi/muafiyet numarası giriniz veya belge fotoğrafını yükleyiniz.'
      );
      return;
    }
    if (gidaKayitBeyan === 'var' && !gidaKayitNo.trim() && !gidaKayitGorselUrl.trim()) {
      setHata(
        'Gıda Kayıt / İşletme Belgesi için "Evet, belgem var" seçtiniz; lütfen kayıt numarası giriniz veya belge fotoğrafını yükleyiniz.'
      );
      return;
    }

    if (!tumunuGoster) {
      if (aktifAdim === 'hijyen') {
        if (!hijyenBeyan) {
          setHata('Lütfen MEB Hijyen Eğitimi Sertifikası için "Evet, belgem var" veya "Hayır, yok (Alacağım)" seçimi yapınız.');
          return;
        }
      } else if (aktifAdim === 'esnaf_muafiyeti') {
        if (!muafiyetBeyan) {
          setHata('Lütfen Vergi / Muafiyet Belgesi için "Evet, belgem var" veya "Hayır, yok (Alacağım)" seçimi yapınız.');
          return;
        }
      } else if (aktifAdim === 'isletme_kayit') {
        if (!gidaKayitBeyan) {
          setHata('Lütfen Gıda Kayıt / İşletme Belgesi için "Evet, belgem var" veya "Hayır, yok (Alacağım)" seçimi yapınız.');
          return;
        }
      } else if (aktifAdim === 'calisma_ruhsati') {
        if (!calismaRuhsatiNo.trim() && !calismaRuhsatiGorselUrl.trim()) {
          setHata('Lütfen çalışma ruhsatı numarasını veya fotoğrafını giriniz.');
          return;
        }
      } else if (aktifAdim === 'yetkili_kimlik') {
        if (!yetkiliKimlikNo.trim() && !yetkiliBelgeGorselUrl.trim()) {
          setHata('Lütfen yetkili kimlik numarasını veya fotoğrafını giriniz.');
          return;
        }
      }
    } else {
      if (!hijyenBeyan || !muafiyetBeyan || !gidaKayitBeyan) {
        setHata('Lütfen 3 zorunlu belge için de "Evet, belgem var" veya "Hayır, yok (Alacağım)" seçiminizi tamamlayınız.');
        return;
      }
    }

    setKaydediliyor(true);
    try {
      const sonHijyenBeyan: BelgeBeyanDurumu = hijyenBeyan || 'alacagim';
      const sonMuafiyetBeyan: BelgeBeyanDurumu = muafiyetBeyan || 'alacagim';
      const sonGidaKayitBeyan: BelgeBeyanDurumu = gidaKayitBeyan || 'alacagim';

      const hijyenVarMi = sonHijyenBeyan === 'var';
      const muafiyetVarMi = sonMuafiyetBeyan === 'var';
      const gidaKayitVarMi = sonGidaKayitBeyan === 'var';

      const temizHijyenNo = hijyenVarMi ? hijyenNo.trim() : '';
      const temizHijyenKurum = hijyenVarMi ? hijyenKurum.trim() : '';
      const temizHijyenTarih = hijyenVarMi ? hijyenTarih : '';
      const temizHijyenGorsel = hijyenVarMi ? hijyenGorselUrl.trim() : '';

      const temizMuafiyetNo = muafiyetVarMi ? muafiyetNo.trim() : '';
      const temizVergiDairesi = muafiyetVarMi ? vergiDairesi.trim() : '';
      const temizMuafiyetTarih = muafiyetVarMi ? muafiyetTarih : '';
      const temizMuafiyetGorsel = muafiyetVarMi ? muafiyetGorselUrl.trim() : '';

      const temizGidaKayitNo = gidaKayitVarMi ? gidaKayitNo.trim() : '';
      const temizGidaKayitKurum = gidaKayitVarMi ? gidaKayitKurum.trim() : '';
      const temizGidaKayitTarih = gidaKayitVarMi ? gidaKayitTarihi : '';
      const temizGidaKayitGorsel = gidaKayitVarMi ? gidaKayitGorselUrl.trim() : '';

      const temizCalismaRuhsatiNo = calismaRuhsatiNo.trim();
      const temizCalismaRuhsatiGorsel = calismaRuhsatiGorselUrl.trim();
      const temizYetkiliKimlikNo = yetkiliKimlikNo.trim();
      const temizYetkiliBelgeGorsel = yetkiliBelgeGorselUrl.trim();

      const guncelHijyenImza = `${sonHijyenBeyan}|${temizHijyenNo}|${temizHijyenKurum}|${temizHijyenTarih}|${temizHijyenGorsel}`;
      const guncelMuafiyetImza = `${vergiBelgeTuru}|${sonMuafiyetBeyan}|${temizMuafiyetNo}|${temizVergiDairesi}|${temizMuafiyetTarih}|${temizMuafiyetGorsel}`;
      const guncelGidaKayitImza = `${sonGidaKayitBeyan}|${temizGidaKayitNo}|${temizGidaKayitKurum}|${temizGidaKayitTarih}|${temizGidaKayitGorsel}`;
      const guncelRuhsatImza = `${temizCalismaRuhsatiNo}|${temizCalismaRuhsatiGorsel}`;
      const guncelYetkiliImza = `${temizYetkiliKimlikNo}|${temizYetkiliBelgeGorsel}`;

      const hijyenDegistiMi = guncelHijyenImza !== baslangicHijyenImza;
      const muafiyetDegistiMi = guncelMuafiyetImza !== baslangicMuafiyetImza;
      const gidaKayitDegistiMi = guncelGidaKayitImza !== baslangicGidaKayitImza;
      const ruhsatDegistiMi = guncelRuhsatImza !== baslangicRuhsatImza;
      const yetkiliDegistiMi = guncelYetkiliImza !== baslangicYetkiliImza;

      // Veritabanındaki mevcut kayıtları ezmeden birleştirme kuralı (Rule 3)
      let eskiBelgeler: any = {};
      let mevcutMutfakDoc: any = null;
      const hedefId = hedefMutfakBelgeId;

      if (canliFirebaseAktifMi() && hedefId) {
        mevcutMutfakDoc = (await belgeGetir<any>('mutfaklar', hedefId)) || mutfakKaydi;
        eskiBelgeler = mevcutMutfakDoc?.belgeler || {};
      }

      // Patron tarafından daha önce onaylanmış durumu koruma mantığı
      const yeniHijyenOnayDurumu = !hijyenVarMi
        ? 'yuklenmedi'
        : !hijyenDegistiMi && (eskiBelgeler.hijyenOnayDurumu === 'onaylandi' || mevcutMutfakDoc?.hijyen_onayli_mi)
        ? 'onaylandi'
        : 'beklemede';

      const yeniMuafiyetOnayDurumu = !muafiyetVarMi
        ? 'yuklenmedi'
        : !muafiyetDegistiMi && (eskiBelgeler.muafiyetOnayDurumu === 'onaylandi' || mevcutMutfakDoc?.esnaf_muafiyet_onayli_mi)
        ? 'onaylandi'
        : 'beklemede';

      const yeniGidaKayitOnayDurumu = !gidaKayitVarMi
        ? 'yuklenmedi'
        : !gidaKayitDegistiMi && (eskiBelgeler.gidaKayitOnayDurumu === 'onaylandi' || eskiBelgeler.isletmeKayitOnayDurumu === 'onaylandi' || mevcutMutfakDoc?.gida_kayit_onayli_mi)
        ? 'onaylandi'
        : 'beklemede';

      const yeniCalismaRuhsatiOnayDurumu =
        !temizCalismaRuhsatiNo && !temizCalismaRuhsatiGorsel
          ? 'yuklenmedi'
          : !ruhsatDegistiMi && eskiBelgeler.calismaRuhsatiOnayDurumu === 'onaylandi'
          ? 'onaylandi'
          : 'beklemede';

      const yeniYetkiliBelgeOnayDurumu =
        !temizYetkiliKimlikNo && !temizYetkiliBelgeGorsel
          ? 'yuklenmedi'
          : !yetkiliDegistiMi && eskiBelgeler.yetkiliBelgeOnayDurumu === 'onaylandi'
          ? 'onaylandi'
          : 'beklemede';

      const yeniHijyenOnayliMi = hijyenVarMi && yeniHijyenOnayDurumu === 'onaylandi' && mevcutMutfakDoc?.hijyen_onayli_mi === true;
      const yeniMuafiyetOnayliMi = muafiyetVarMi && yeniMuafiyetOnayDurumu === 'onaylandi' && mevcutMutfakDoc?.esnaf_muafiyet_onayli_mi === true;
      const yeniGidaKayitOnayliMi = gidaKayitVarMi && yeniGidaKayitOnayDurumu === 'onaylandi' && mevcutMutfakDoc?.gida_kayit_onayli_mi === true;
      const tumUcBelgeOnayli = yeniHijyenOnayliMi && yeniMuafiyetOnayliMi && yeniGidaKayitOnayliMi;

      const ticariKayitMi = mutfakTicariMi(
        mevcutMutfakDoc || mutfakKaydi,
        aktifKullanici
      );
      const etkinVergiBelgeTuru: VergiBelgeTuru = ticariKayitMi ? 'vergi_levhali' : 'gvk_onayli';
      const tumBelgelerOnayli =
        tumUcBelgeOnayli &&
        (!ticariKayitMi ||
          (yeniCalismaRuhsatiOnayDurumu === 'onaylandi' &&
            yeniYetkiliBelgeOnayDurumu === 'onaylandi'));

      const belgelerVerisi = {
        ...eskiBelgeler,
        belgeTipi: ticariKayitMi ? 'ticari_isletme' : 'ev_mutfagi',

        hijyenBelgesiVarMi: hijyenVarMi,
        hijyenBeyan: sonHijyenBeyan,
        hijyenBarkodNo: temizHijyenNo,
        hijyenBelgeGorseliUrl: temizHijyenGorsel,
        hijyenKurum: temizHijyenKurum,
        hijyenVerilisTarihi: temizHijyenTarih,
        hijyenOnayDurumu: yeniHijyenOnayDurumu,

        esnafMuafiyetVarMi: muafiyetVarMi,
        vergiBelgeTuru: etkinVergiBelgeTuru,
        muafiyetBeyan: sonMuafiyetBeyan,
        vergiMuafiyetNo: temizMuafiyetNo,
        muafiyetBelgeGorseliUrl: temizMuafiyetGorsel,
        ...(ticariKayitMi
          ? { vergiLevhasiGorseliUrl: temizMuafiyetGorsel }
          : {}),
        vergiDairesi: temizVergiDairesi,
        muafiyetVerilisTarihi: temizMuafiyetTarih,
        muafiyetOnayDurumu: yeniMuafiyetOnayDurumu,

        gidaKayitBeyan: sonGidaKayitBeyan,
        gidaKayitVarMi,
        gidaKayitNo: temizGidaKayitNo,
        gidaKayitKurum: temizGidaKayitKurum,
        gidaKayitTarihi: temizGidaKayitTarih,
        gidaKayitBelgeGorseliUrl: temizGidaKayitGorsel,
        gidaKayitOnayDurumu: yeniGidaKayitOnayDurumu,

        isletmeKayitNo: temizGidaKayitNo,
        isletmeKayitGorseliUrl: temizGidaKayitGorsel,
        isletmeKayitOnayDurumu: yeniGidaKayitOnayDurumu,

        calismaRuhsatiNo: temizCalismaRuhsatiNo,
        calismaRuhsatiGorseliUrl: temizCalismaRuhsatiGorsel,
        calismaRuhsatiOnayDurumu: yeniCalismaRuhsatiOnayDurumu,

        yetkiliKimlikNo: temizYetkiliKimlikNo,
        yetkiliBelgeGorseliUrl: temizYetkiliBelgeGorsel,
        yetkiliBelgeOnayDurumu: yeniYetkiliBelgeOnayDurumu,

        sonGuncellemeTarihi: new Date().toISOString(),
      };

      if (canliFirebaseAktifMi() && hedefId) {
        const basarili = await belgeKaydet('mutfaklar', hedefId, {
          ...(mevcutMutfakDoc || {}),
          id: hedefId,
          ad: mevcutMutfakDoc?.ad || mutfakAdi,
          ...(ticariKayitMi && temizMuafiyetNo ? { vergi_no: temizMuafiyetNo } : {}),
          ...(ticariKayitMi && temizVergiDairesi ? { vergi_dairesi: temizVergiDairesi } : {}),
          hijyen_onayli_mi: yeniHijyenOnayliMi,
          esnaf_muafiyet_onayli_mi: yeniMuafiyetOnayliMi,
          gida_kayit_onayli_mi: yeniGidaKayitOnayliMi,
          onayli_mi: Boolean(mevcutMutfakDoc?.onayli_mi && tumBelgelerOnayli),
          belgeler: belgelerVerisi,
        });

        if (!basarili) {
          setHata('Belge bilgileri veritabanına kaydedilemedi.');
          return;
        }

        const kullaniciHedefId =
          mevcutMutfakDoc?.sahip_id ||
          aktifKullanici?.kimlik ||
          aktifKullanici?.id ||
          hedefId;
        if (kullaniciHedefId && mutfakRoluMu(aktifKullanici?.rol)) {
          await belgeKaydet('kullanicilar', kullaniciHedefId, {
            hijyen_belgesi_durumu: sonHijyenBeyan,
            esnaf_muafiyet_durumu: sonMuafiyetBeyan,
            gida_kayit_durumu: sonGidaKayitBeyan,
            hijyen_onayli_mi: yeniHijyenOnayliMi,
            esnaf_muafiyet_onayli_mi: yeniMuafiyetOnayliMi,
            gida_kayit_onayli_mi: yeniGidaKayitOnayliMi,
          });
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

      setGidaKayitBeyan(sonGidaKayitBeyan);
      setGidaKayitOnayli(yeniGidaKayitOnayliMi);
      setGidaKayitOnayDurumu(yeniGidaKayitOnayDurumu);
      setBaslangicGidaKayitImza(guncelGidaKayitImza);
      if (!gidaKayitVarMi) {
        setGidaKayitNo('');
        setGidaKayitKurum('');
        setGidaKayitTarihi('');
        setGidaKayitGorselUrl('');
      }

      setCalismaRuhsatiOnayDurumu(yeniCalismaRuhsatiOnayDurumu);
      setBaslangicRuhsatImza(guncelRuhsatImza);
      setYetkiliBelgeOnayDurumu(yeniYetkiliBelgeOnayDurumu);
      setBaslangicYetkiliImza(guncelYetkiliImza);

      if (aktifKullanici) {
        aktifKullaniciBilgisiGuncelle({
          hijyen_belgesi_durumu: sonHijyenBeyan,
          esnaf_muafiyet_durumu: sonMuafiyetBeyan,
          gida_kayit_durumu: sonGidaKayitBeyan,
          hijyen_onayli_mi: yeniHijyenOnayliMi,
          esnaf_muafiyet_onayli_mi: yeniMuafiyetOnayliMi,
          gida_kayit_onayli_mi: yeniGidaKayitOnayliMi,
        });
      }

      // Yalnızca en az bir gerçek belge numarası veya görseli ilk kez girildiğinde ya da yenilendiğinde bildirim gönder (Rule 3)
      const hijyenYeniBelgeVar = hijyenDegistiMi && hijyenVarMi && Boolean(temizHijyenNo || temizHijyenGorsel);
      const muafiyetYeniBelgeVar = muafiyetDegistiMi && muafiyetVarMi && Boolean(temizMuafiyetNo || temizMuafiyetGorsel);
      const gidaYeniBelgeVar = gidaKayitDegistiMi && gidaKayitVarMi && Boolean(temizGidaKayitNo || temizGidaKayitGorsel);
      const ruhsatYeniBelgeVar = ruhsatDegistiMi && Boolean(temizCalismaRuhsatiNo || temizCalismaRuhsatiGorsel);
      const yetkiliYeniBelgeVar = yetkiliDegistiMi && Boolean(temizYetkiliKimlikNo || temizYetkiliBelgeGorsel);

      const gercekBelgeEklendiMi =
        hijyenYeniBelgeVar || muafiyetYeniBelgeVar || gidaYeniBelgeVar || ruhsatYeniBelgeVar || yetkiliYeniBelgeVar;

      if (gercekBelgeEklendiMi) {
        patronBildirimiEkle(
          'belge_ekle',
          'Mutfak Resmi Belgeleri Güncellendi 📜',
          `${mutfakAdi} resmi belge bilgisi/görseli yükledi. İnceleme için hazır.`,
          mutfakId
        );
      }

      // Sıradaki eksik belgeye otomatik geçiş (Adım Adım Rehber)
      const hTamam = yeniHijyenOnayDurumu === 'onaylandi' || (hijyenVarMi && Boolean(temizHijyenNo || temizHijyenGorsel));
      const mTamam = yeniMuafiyetOnayDurumu === 'onaylandi' || (muafiyetVarMi && Boolean(temizMuafiyetNo || temizMuafiyetGorsel));
      const gkTamam = yeniGidaKayitOnayDurumu === 'onaylandi' || (gidaKayitVarMi && Boolean(temizGidaKayitNo || temizGidaKayitGorsel));
      const crTamam = !ticariKayitMi || yeniCalismaRuhsatiOnayDurumu === 'onaylandi' || Boolean(temizCalismaRuhsatiNo || temizCalismaRuhsatiGorsel);
      const ykTamam = !ticariKayitMi || yeniYetkiliBelgeOnayDurumu === 'onaylandi' || Boolean(temizYetkiliKimlikNo || temizYetkiliBelgeGorsel);

      const guncelSiraliTamamDurumu: Array<{ kimlik: BelgeAdimKimligi; baslik: string; tamam: boolean }> = [
        { kimlik: 'hijyen', baslik: 'MEB Hijyen Eğitimi Sertifikası', tamam: hTamam },
        {
          kimlik: 'esnaf_muafiyeti',
          baslik:
            vergiBelgeTuru === 'vergi_levhali'
              ? 'Vergi / Muafiyet Belgesi (Vergi Levhalı)'
              : 'Vergi / Muafiyet Belgesi (GVK Onaylı)',
          tamam: mTamam,
        },
        { kimlik: 'isletme_kayit', baslik: 'Gıda Kayıt / İşletme Belgesi (Tarım Md.)', tamam: gkTamam },
      ];
      if (ticariKayitMi) {
        guncelSiraliTamamDurumu.push(
          { kimlik: 'calisma_ruhsati', baslik: 'İşyeri Açma ve Çalışma Ruhsatı', tamam: crTamam },
          { kimlik: 'yetkili_kimlik', baslik: 'Yetkili Kimlik & İmza Beyannamesi', tamam: ykTamam }
        );
      }

      const mevcutAdimBilgisi = guncelSiraliTamamDurumu.find((a) => a.kimlik === aktifAdim);
      const siradakiEksik =
        guncelSiraliTamamDurumu.find((a) => !a.tamam && a.kimlik !== aktifAdim) ||
        guncelSiraliTamamDurumu.find((a) => !a.tamam);

      if (!tumunuGoster && mevcutAdimBilgisi?.tamam && siradakiEksik && siradakiEksik.kimlik !== aktifAdim) {
        setAktifAdim(siradakiEksik.kimlik);
        setAdimGecisMesaji(
          `${mevcutAdimBilgisi.baslik} kaydedildi! Sıradaki belge: ${siradakiEksik.baslik}.`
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
    hijyenBeyan !== 'alacagim' &&
    hijyenOnayli &&
    hijyenOnayDurumu === 'onaylandi' &&
    canliMutfakKaydi?.hijyen_onayli_mi === true;

  const efektifMuafiyetOnayli =
    muafiyetBeyan !== 'alacagim' &&
    muafiyetOnayli &&
    muafiyetOnayDurumu === 'onaylandi' &&
    canliMutfakKaydi?.esnaf_muafiyet_onayli_mi === true;

  const efektifGidaKayitOnayli =
    gidaKayitBeyan !== 'alacagim' &&
    gidaKayitOnayli &&
    gidaKayitOnayDurumu === 'onaylandi' &&
    canliMutfakKaydi?.gida_kayit_onayli_mi === true;

  const onaylananUcBelgeSayisi =
    (efektifHijyenOnayli ? 1 : 0) +
    (efektifMuafiyetOnayli ? 1 : 0) +
    (efektifGidaKayitOnayli ? 1 : 0);

  const ticariMi = mutfakTicariMi(canliMutfakKaydi || mutfakKaydi, aktifKullanici);

  const toplamBelgeSayisi = ticariMi ? 5 : 3;
  const onaylananToplamBelgeSayisi =
    onaylananUcBelgeSayisi +
    (ticariMi
      ? (calismaRuhsatiOnayDurumu === 'onaylandi' ? 1 : 0) +
        (yetkiliBelgeOnayDurumu === 'onaylandi' ? 1 : 0)
      : 0);

  const yasalUygunMu =
    mutfakUcBelgeOnayliMi(canliMutfakKaydi || mutfakKaydi, aktifKullanici) &&
    efektifHijyenOnayli &&
    efektifMuafiyetOnayli &&
    efektifGidaKayitOnayli &&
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

  const vergiLevhaliMi = ticariMi;

  const muafiyetDurum = belgeDurumOzetiGetir(
    efektifMuafiyetOnayli,
    muafiyetNo,
    muafiyetBeyan,
    vergiLevhaliMi ? 'Vergi Kimlik / Levha No' : 'GVK Muafiyet Belge / Sicil No',
    muafiyetGorselUrl,
    muafiyetOnayDurumu,
    muafiyetRedSebebi
  );

  const gidaKayitDurum = belgeDurumOzetiGetir(
    efektifGidaKayitOnayli,
    gidaKayitNo,
    gidaKayitBeyan,
    'Gıda Kayıt / İşletme No (TR-03-...)',
    gidaKayitGorselUrl,
    gidaKayitOnayDurumu,
    gidaKayitRedSebebi
  );

  // 3 Zorunlu Belge Her Mutfakta Her Zaman Listelenir (Kural 1 & 2)
  const acikAdimlar: SiraliBelgeAdimi[] = useMemo(() => {
    const kayitliHijyenTamam =
      hijyenOnayDurumu === 'onaylandi' ||
      (hijyenOnayDurumu !== 'reddedildi' &&
        hijyenBeyan === 'var' &&
        Boolean(hijyenNo.trim() || hijyenGorselUrl.trim()));

    const kayitliMuafiyetTamam =
      muafiyetOnayDurumu === 'onaylandi' ||
      (muafiyetOnayDurumu !== 'reddedildi' &&
        muafiyetBeyan === 'var' &&
        Boolean(muafiyetNo.trim() || muafiyetGorselUrl.trim()));

    const kayitliGidaKayitTamam =
      gidaKayitOnayDurumu === 'onaylandi' ||
      (gidaKayitOnayDurumu !== 'reddedildi' &&
        gidaKayitBeyan === 'var' &&
        Boolean(gidaKayitNo.trim() || gidaKayitGorselUrl.trim()));

    const kayitliRuhsatTamam =
      calismaRuhsatiOnayDurumu === 'onaylandi' ||
      (calismaRuhsatiOnayDurumu !== 'reddedildi' &&
        Boolean(calismaRuhsatiNo.trim() || calismaRuhsatiGorselUrl.trim()));

    const kayitliYetkiliTamam =
      yetkiliBelgeOnayDurumu === 'onaylandi' ||
      (yetkiliBelgeOnayDurumu !== 'reddedildi' &&
        Boolean(yetkiliKimlikNo.trim() || yetkiliBelgeGorselUrl.trim()));

    const liste: SiraliBelgeAdimi[] = [
      {
        kimlik: 'hijyen',
        adimNo: 1,
        baslik: 'MEB Hijyen Eğitimi Sertifikası',
        kisaBaslik: 'Hijyen Belgesi',
        aciklama: 'e-Devlet veya Halk Eğitim barkodlu hijyen belgesi.',
        tamamlandiMi: kayitliHijyenTamam,
        onayDurumu: hijyenOnayDurumu,
      },
      {
        kimlik: 'esnaf_muafiyeti',
        adimNo: 2,
        baslik: vergiLevhaliMi ? 'Vergi Levhası' : 'GVK Esnaf Muafiyet Belgesi',
        kisaBaslik: vergiLevhaliMi ? 'Vergi Levhası' : 'GVK Muafiyet',
        aciklama: vergiLevhaliMi
          ? 'Güncel barkodlu vergi levhası.'
          : 'GVK Onaylı esnaf vergi muafiyet belgesi.',
        tamamlandiMi: kayitliMuafiyetTamam,
        onayDurumu: muafiyetOnayDurumu,
      },
      {
        kimlik: 'isletme_kayit',
        adimNo: 3,
        baslik: ticariMi
          ? 'Tarım Gıda İşletme Kayıt Belgesi'
          : 'Gıda Kayıt / Ev Üretimi Belgesi (Tarım Md.)',
        kisaBaslik: ticariMi ? 'Gıda İşletme' : 'Gıda Kayıt',
        aciklama: 'Tarım ve Orman Bakanlığı Gıda İşletme Kayıt Belgesi (TR-03-...).',
        tamamlandiMi: kayitliGidaKayitTamam,
        onayDurumu: gidaKayitOnayDurumu,
      },
    ];

    if (ticariMi) {
      liste.push(
        {
          kimlik: 'calisma_ruhsati',
          adimNo: 4,
          baslik: 'İşyeri Açma ve Çalışma Ruhsatı',
          kisaBaslik: 'Çalışma Ruhsatı',
          aciklama: 'Belediye çalışma ruhsatı.',
          tamamlandiMi: kayitliRuhsatTamam,
          onayDurumu: calismaRuhsatiOnayDurumu,
        },
        {
          kimlik: 'yetkili_kimlik',
          adimNo: 5,
          baslik: 'Yetkili Kimlik & İmza Beyannamesi',
          kisaBaslik: 'Yetkili Kimlik',
          aciklama: 'Yetkili kimlik ve imza beyannamesi.',
          tamamlandiMi: kayitliYetkiliTamam,
          onayDurumu: yetkiliBelgeOnayDurumu,
        }
      );
    }

    return liste;
  }, [
    ticariMi,
    vergiLevhaliMi,
    hijyenOnayDurumu,
    hijyenBeyan,
    hijyenNo,
    hijyenGorselUrl,
    muafiyetOnayDurumu,
    muafiyetBeyan,
    muafiyetNo,
    muafiyetGorselUrl,
    gidaKayitOnayDurumu,
    gidaKayitBeyan,
    gidaKayitNo,
    gidaKayitGorselUrl,
    calismaRuhsatiOnayDurumu,
    calismaRuhsatiNo,
    calismaRuhsatiGorselUrl,
    yetkiliBelgeOnayDurumu,
    yetkiliKimlikNo,
    yetkiliBelgeGorselUrl,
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
              <span>{mutfakAdi} — Resmi Belgeler ve İzinler</span>
              <span className="text-[10px] bg-purple-950 text-purple-200 border border-purple-700 px-2.5 py-0.5 rounded-full font-bold">
                {ticariMi ? '🏢 Ticari Mutfak (5 Belge)' : '🏠 Ev Mutfağı (3 Belge)'}
              </span>
              {yasalUygunMu ? (
                <span className="text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-700 px-2.5 py-0.5 rounded-full font-bold tabular-nums">
                  ✓ Yasal Onaylı ({toplamBelgeSayisi}/{toplamBelgeSayisi})
                </span>
              ) : (
                <span className="text-[10px] bg-amber-950 text-amber-300 border border-amber-700 px-2.5 py-0.5 rounded-full font-bold tabular-nums">
                  ⚠️ Belge Bekliyor ({onaylananToplamBelgeSayisi}/{toplamBelgeSayisi})
                </span>
              )}
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              {ticariMi
                ? 'Ticari mutfak / restoran için 5 zorunlu ticari belgenizi girip kaydettiğinizde Patron onay masasına iletilir.'
                : 'Ev mutfağı için 3 zorunlu belgenizi girip kaydettiğinizde Patron onay masasına iletilir.'}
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
          {/* 1. KART: MEB Hijyen Eğitimi Sertifikası */}
          {kartGoster('hijyen') && (
            <div className="p-5 rounded-2xl bg-[#180A1F] border border-[#3E1646] space-y-4 shadow-lg flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 border-b border-purple-950 pb-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    <FileCheck2 className="w-5 h-5 text-amber-400 shrink-0" />
                    <h4 className="font-bold text-white text-xs sm:text-sm">1. MEB Hijyen Eğitimi Sertifikası</h4>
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

                {/* Belge Beyanı Seçici */}
                <div className="p-2.5 rounded-xl bg-[#240C28] border border-purple-900/60 space-y-1.5">
                  <span className="block text-[10px] font-bold text-purple-200 uppercase tracking-wider">
                    Mevcut Belge Beyanınız <span className="text-amber-400">*</span>
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setHijyenBeyan('var')}
                      className={`py-2 px-2.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                        hijyenBeyan === 'var'
                          ? 'bg-emerald-900/60 border-emerald-500 text-emerald-200'
                          : 'bg-[#180A1F] border-purple-800/50 text-gray-400 hover:text-white'
                      }`}
                    >
                      ✓ Evet, belgem var
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setHijyenBeyan('alacagim');
                        setHijyenOnayli(false);
                        setHijyenOnayDurumu('yuklenmedi');
                        setHijyenNo('');
                        setHijyenKurum('');
                        setHijyenTarih('');
                        setHijyenGorselUrl('');
                      }}
                      className={`py-2 px-2.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                        hijyenBeyan === 'alacagim'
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

                {hijyenBeyan === 'var' && (
                  <div className="space-y-2 pt-1 border-t border-purple-900/40">
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-300 mb-1">
                        e-Devlet Belge Barkod No
                      </label>
                      <input
                        type="text"
                        value={hijyenNo}
                        onChange={(e) => setHijyenNo(e.target.value)}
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
                      onGorselDegistir={(url) => setHijyenGorselUrl(url)}
                      onHata={(msg) => setHata(msg)}
                    />
                  </div>
                )}
              </div>

              <div className="pt-2 text-[10px] text-gray-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>1593 Sayılı Kanun ve MEB Hijyen Eğitimi standartlarına tam uyumludur.</span>
              </div>
            </div>
          )}

          {/* 2. KART: Vergi / Muafiyet (Vergi Levhalı / GVK Onaylı) */}
          {kartGoster('esnaf_muafiyeti') && (
            <div className="p-5 rounded-2xl bg-[#180A1F] border border-[#3E1646] space-y-4 shadow-lg flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 border-b border-purple-950 pb-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-amber-400 shrink-0" />
                    <h4 className="font-bold text-white text-xs sm:text-sm">
                      2. {vergiLevhaliMi ? 'Vergi Levhası (Ticari İşletme)' : 'GVK Esnaf Muafiyet Belgesi (Ev Mutfağı)'}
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

                {/* Kayıt Türüne Göre Kilitli Belge Kapsamı */}
                <div className="px-3 py-2 rounded-xl bg-[#240C28] border border-purple-900/60 flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-bold text-purple-200">Zorunlu Belge Türü:</span>
                  <span className="font-extrabold text-amber-300">
                    {vergiLevhaliMi ? 'Vergi Levhası (Ticari Mutfak)' : 'GVK Esnaf Muafiyeti (Ev Mutfağı)'}
                  </span>
                </div>

                {/* Belge Beyanı Seçici */}
                <div className="p-2.5 rounded-xl bg-[#240C28] border border-purple-900/60 space-y-1.5">
                  <span className="block text-[10px] font-bold text-purple-200 uppercase tracking-wider">
                    Mevcut Belge Beyanınız <span className="text-amber-400">*</span>
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setMuafiyetBeyan('var')}
                      className={`py-2 px-2.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                        muafiyetBeyan === 'var'
                          ? 'bg-emerald-900/60 border-emerald-500 text-emerald-200'
                          : 'bg-[#180A1F] border-purple-800/50 text-gray-400 hover:text-white'
                      }`}
                    >
                      ✓ Evet, belgem var
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMuafiyetBeyan('alacagim');
                        setMuafiyetOnayli(false);
                        setMuafiyetOnayDurumu('yuklenmedi');
                        setMuafiyetNo('');
                        setVergiDairesi('');
                        setMuafiyetTarih('');
                        setMuafiyetGorselUrl('');
                      }}
                      className={`py-2 px-2.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                        muafiyetBeyan === 'alacagim'
                          ? 'bg-amber-900/50 border-amber-500 text-amber-200'
                          : 'bg-[#180A1F] border-purple-800/50 text-gray-400 hover:text-white'
                      }`}
                    >
                      {vergiLevhaliMi ? '⏳ Eksik / Tamamlayacağım' : '⏳ Hayır, yok (Alacağım)'}
                    </button>
                  </div>
                </div>

                <div className="text-[11px] text-gray-300 bg-purple-950/30 p-2.5 rounded-xl border border-purple-900/40 leading-relaxed">
                  <p className="font-semibold text-[#DDAF53]">
                    {vergiLevhaliMi ? RESMI_BELGE_REHBERI.ticariIsletme.kanun : RESMI_BELGE_REHBERI.esnafMuafiyeti.kanun}
                  </p>
                  <p className="mt-1 text-gray-400">
                    {vergiLevhaliMi ? RESMI_BELGE_REHBERI.ticariIsletme.nasilAlinir : RESMI_BELGE_REHBERI.esnafMuafiyeti.nasilAlinir}
                  </p>
                  <a
                    href={vergiLevhaliMi ? RESMI_BELGE_REHBERI.ticariIsletme.eDevletLink : RESMI_BELGE_REHBERI.esnafMuafiyeti.eDevletLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 text-amber-300 hover:text-white flex items-center gap-1 font-bold underline cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Dijital Vergi Dairesi (ivd.gib.gov.tr)</span>
                  </a>
                </div>

                {muafiyetBeyan === 'var' && (
                  <div className="space-y-2 pt-1 border-t border-purple-900/40">
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-300 mb-1">
                        {vergiLevhaliMi ? 'Vergi Kimlik No / Sicil No' : 'GVK Muafiyet Belge / Sicil No'}
                      </label>
                      <input
                        type="text"
                        value={muafiyetNo}
                        onChange={(e) => setMuafiyetNo(e.target.value)}
                        placeholder={vergiLevhaliMi ? 'Örn: 1234567890' : 'Örn: GVK-03-2026-...'}
                        className="w-full bg-[#240C28] border border-purple-800/50 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-amber-400"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-gray-300 mb-1">
                        Bağlı Olunan Vergi Dairesi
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
                      etiket={vergiLevhaliMi ? 'Vergi Levhası Fotoğrafı' : 'GVK Onaylı Muafiyet Belgesi Fotoğrafı'}
                      gorselUrl={muafiyetGorselUrl}
                      onGorselDegistir={(url) => setMuafiyetGorselUrl(url)}
                      onHata={(msg) => setHata(msg)}
                    />
                  </div>
                )}
              </div>

              <div className="pt-2 text-[10px] text-gray-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>
                  {vergiLevhaliMi
                    ? 'Vergi Levhalı işletmelerin yasal satış ve faturalandırma uyumluluğu için zorunludur.'
                    : 'GVK Onaylı üreticiler için yasal satış ve mevzuat uyumluluğu sağlar.'}
                </span>
              </div>
            </div>
          )}

          {/* 3. KART: Tarım ve Orman Bakanlığı Gıda Kayıt / İşletme Belgesi */}
          {kartGoster('isletme_kayit') && (
            <div className="p-5 rounded-2xl bg-[#180A1F] border border-[#3E1646] space-y-4 shadow-lg flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 border-b border-purple-950 pb-3 flex-wrap">
                  <div className="flex items-center gap-2">
                    <FileCheck2 className="w-5 h-5 text-amber-400 shrink-0" />
                    <h4 className="font-bold text-white text-xs sm:text-sm">
                      3. Gıda Kayıt / İşletme Belgesi (Tarım Md.)
                    </h4>
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${gidaKayitDurum.rozetSinifi}`}>
                    {gidaKayitDurum.rozetMetni}
                  </span>
                </div>

                {gidaKayitDurum.bilgiNotu && (
                  <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 flex items-start gap-2 leading-relaxed">
                    <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <span>{gidaKayitDurum.bilgiNotu}</span>
                  </div>
                )}

                {/* Belge Beyanı Seçici */}
                <div className="p-2.5 rounded-xl bg-[#240C28] border border-purple-900/60 space-y-1.5">
                  <span className="block text-[10px] font-bold text-purple-200 uppercase tracking-wider">
                    Mevcut Belge Beyanınız <span className="text-amber-400">*</span>
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setGidaKayitBeyan('var')}
                      className={`py-2 px-2.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                        gidaKayitBeyan === 'var'
                          ? 'bg-emerald-900/60 border-emerald-500 text-emerald-200'
                          : 'bg-[#180A1F] border-purple-800/50 text-gray-400 hover:text-white'
                      }`}
                    >
                      ✓ Evet, belgem var
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setGidaKayitBeyan('alacagim');
                        setGidaKayitOnayli(false);
                        setGidaKayitOnayDurumu('yuklenmedi');
                        setGidaKayitNo('');
                        setGidaKayitKurum('');
                        setGidaKayitTarihi('');
                        setGidaKayitGorselUrl('');
                      }}
                      className={`py-2 px-2.5 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                        gidaKayitBeyan === 'alacagim'
                          ? 'bg-amber-900/50 border-amber-500 text-amber-200'
                          : 'bg-[#180A1F] border-purple-800/50 text-gray-400 hover:text-white'
                      }`}
                    >
                      ⏳ Hayır, yok (Alacağım)
                    </button>
                  </div>
                </div>

                <div className="text-[11px] text-gray-300 bg-purple-950/30 p-2.5 rounded-xl border border-purple-900/40 leading-relaxed">
                  <p className="font-semibold text-[#DDAF53]">{RESMI_BELGE_REHBERI.gidaIsletmeKayit.kanun}</p>
                  <p className="mt-1 text-gray-400">{RESMI_BELGE_REHBERI.gidaIsletmeKayit.nasilAlinir}</p>
                  <a
                    href={RESMI_BELGE_REHBERI.gidaIsletmeKayit.eDevletLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 text-amber-300 hover:text-white flex items-center gap-1 font-bold underline cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>e-Devlet Gıda İşletme Kayıt Sorgulama</span>
                  </a>
                </div>

                {gidaKayitBeyan === 'var' && (
                  <div className="space-y-2 pt-1 border-t border-purple-900/40">
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-300 mb-1">
                        Gıda Kayıt / İşletme No (TR-03-...)
                      </label>
                      <input
                        type="text"
                        value={gidaKayitNo}
                        onChange={(e) => setGidaKayitNo(e.target.value)}
                        placeholder="Örn: TR-03-K-001234"
                        className="w-full bg-[#240C28] border border-purple-800/50 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-amber-400"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-gray-300 mb-1">
                        Veren Tarım Müdürlüğü
                      </label>
                      <input
                        type="text"
                        value={gidaKayitKurum}
                        onChange={(e) => setGidaKayitKurum(e.target.value)}
                        placeholder="Örn: Afyonkarahisar İl Tarım ve Orman Müdürlüğü"
                        className="w-full bg-[#240C28] border border-purple-800/50 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-gray-300 mb-1">Belge Veriliş Tarihi</label>
                      <input
                        type="date"
                        value={gidaKayitTarihi}
                        onChange={(e) => setGidaKayitTarihi(e.target.value)}
                        className="w-full bg-[#240C28] border border-purple-800/50 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>

                    <BelgeGorselYuklemeKutusu
                      etiket="Gıda Kayıt Belgesi Fotoğrafı"
                      gorselUrl={gidaKayitGorselUrl}
                      onGorselDegistir={(url) => setGidaKayitGorselUrl(url)}
                      onHata={(msg) => setHata(msg)}
                    />
                  </div>
                )}
              </div>

              <div className="pt-2 text-[10px] text-gray-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>5996 sayılı kanun gereği yöresel mutfaklar ve restoranlar için zorunludur.</span>
              </div>
            </div>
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

      {/* Kaydet & Adımlar Arası Geçiş */}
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
          <span>{kaydediliyor ? 'Kaydediliyor...' : 'Belgeleri Kaydet'}</span>
        </button>
      </div>
    </form>
  );
};
