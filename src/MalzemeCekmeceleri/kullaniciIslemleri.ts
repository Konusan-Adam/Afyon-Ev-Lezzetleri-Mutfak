import { Kullanici } from '@/src/veritabani/VeriTipleri';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import { belgeKaydet, belgeGetir } from '@/src/veritabani/FirebaseKoleksiyonServisi';
import {
  testKullaniciDogrula,
  testKullaniciEkle,
  TestKullaniciKaydi
} from '@/src/veritabani/CanliVeriYardimcisi';
import {
  mutfakKullanicisiniSorgula,
  mutfakRoluMu,
  YETKISIZ_ROL_UYARISI,
} from '@/src/MalzemeCekmeceleri/Mutfak/mutfakKullaniciSorgusu';
import { telefonGecerliMi } from './Dogrulama/telefonDogrulayici';
import { epostaGecerliMi } from './Dogrulama/epostaDogrulayici';
import {
  vergiNoGecerliMi,
  vergiDairesiGecerliMi,
} from './Dogrulama/ticariBilgiDogrulayici';
import { mariadbEpostaGonder } from '@/src/veritabani/MariaDBApiServisi';
import { patronBildirimiEkle } from '@/src/MalzemeCekmeceleri/PatronBildirimServisi';
import {
  hukukiSozlesmeleriGetir,
} from '@/src/MalzemeCekmeceleri/HukukVeSozlesmeler/hukukDeposu';
import type { HukukiSozlesme } from '@/src/MalzemeCekmeceleri/HukukVeSozlesmeler/tipler';
import { hukukiDelilDamgalaVeKaydet } from '@/src/MalzemeCekmeceleri/HukukVeSozlesmeler/hukukiDelilServisi';
import {
  GUVENLIK_SORULARI,
  GUVENLIK_SORUSU_ONEM_ACIKLAMASI,
  guvenlikCevabiniStandartlastir,
  kullaniciGuvenlikSorusuGetir,
  sifreSifirlaGuvenlikSorusuIle,
  telefonRakamlariniTemizle,
} from './GuvenlikSorusuServisi';

export {
  GUVENLIK_SORULARI,
  GUVENLIK_SORUSU_ONEM_ACIKLAMASI,
  kullaniciGuvenlikSorusuGetir,
  sifreSifirlaGuvenlikSorusuIle,
};

function telefonTemizle(tel: string): string {
  return telefonRakamlariniTemizle(tel);
}

export function hassasKullaniciAlanlariniTemizle<T>(kullanici: T): T {
  if (!kullanici || typeof kullanici !== 'object') return kullanici;
  const {
    sifre: _sifre,
    sifre_hash: _sifreHash,
    guvenlik_cevabi: _guvenlikCevabi,
    guvenlikCevabi: _guvenlikCevabiCamel,
    ...temizKullanici
  } = kullanici as Record<string, unknown>;
  return temizKullanici as T;
}

async function metinSha256Hesapla(metin: string): Promise<string> {
  try {
    if (typeof crypto === 'undefined' || !crypto.subtle) return '';
    const encoded = new TextEncoder().encode(metin);
    const digest = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return '';
  }
}

export async function veritabaninaKullaniciKaydet(
  yeniKullanici: Omit<Kullanici, 'kimlik' | 'onayli_mi' | 'olusturma_tarihi'> & {
    sifre?: string;
    vergi_no?: string;
    vergi_dairesi?: string;
    guvenlik_sorusu?: string;
    guvenlik_cevabi?: string;
    adres?: string;
    calisma_modeli?: string;
    hijyen_belgesi_durumu?: string;
    hijyen_belge_gorsel_url?: string;
    esnaf_muafiyet_durumu?: string;
    ikinci_belge_gorsel_url?: string;
    gida_kayit_durumu?: string;
    hijyen_onayli_mi?: boolean;
    esnaf_muafiyet_onayli_mi?: boolean;
    gida_kayit_onayli_mi?: boolean;
    belgeler?: any;
    sozlesme_onayli?: boolean;
    kvkk_onayli?: boolean;
    onaylanan_sozlesmeler?: HukukiSozlesme[];
  }
): Promise<Kullanici | null> {
  const dogrulama = telefonGecerliMi(yeniKullanici.telefon);
  if (!dogrulama.gecerli) {
    console.warn('Geçersiz telefon numarası ile kayıt reddedildi:', yeniKullanici.telefon);
    return null;
  }

  const epostaDogrulama = epostaGecerliMi(yeniKullanici.eposta);
  if (!epostaDogrulama.gecerli) {
    console.warn('Geçersiz e-posta adresi ile kayıt reddedildi:', yeniKullanici.eposta);
    return null;
  }

  if (!mutfakRoluMu(yeniKullanici.rol)) {
    console.warn('Bu modülden yalnızca mutfak hesabı oluşturulabilir:', yeniKullanici.rol);
    return null;
  }

  const ticariKayitKontrol = yeniKullanici.rol === 'ticari_restoran';
  let temizVergiNo = '';
  let temizVergiDairesi = '';
  if (ticariKayitKontrol && yeniKullanici.vergi_no) {
    const vNoSonuc = vergiNoGecerliMi(yeniKullanici.vergi_no);
    if (vNoSonuc.gecerli) {
      temizVergiNo = vNoSonuc.temizDeger;
    }
  }
  if (ticariKayitKontrol && yeniKullanici.vergi_dairesi) {
    const vDaireSonuc = vergiDairesiGecerliMi(yeniKullanici.vergi_dairesi);
    if (vDaireSonuc.gecerli) {
      temizVergiDairesi = vDaireSonuc.temizDeger;
    }
  }

  const sifreMetni = (yeniKullanici.sifre || '').trim();
  if (sifreMetni.length < 4) {
    console.warn('En az 4 karakter şifre girilmeden mutfak kaydı oluşturulamaz.');
    return null;
  }

  const standartTelefon = telefonTemizle(yeniKullanici.telefon);

  // Aynı telefon numarasıyla yalnızca mutfak rolünde ikinci bir kayıt açılmasını engelle; diğer rollere dokunma
  if (canliFirebaseAktifMi()) {
    try {
      const { kullanici: mevcutMutfak } = await mutfakKullanicisiniSorgula(standartTelefon);
      if (mevcutMutfak) {
        console.warn('Bu telefon numarası ile zaten kayıtlı bir mutfak hesabı var:', standartTelefon);
        return null;
      }
    } catch {}
  }

  const duzgunTelefon = standartTelefon.startsWith('0') ? standartTelefon : `0${standartTelefon}`;
  const kimlikId = standartTelefon ? `mutfak_${duzgunTelefon}` : `usr_${Date.now()}`;
  const simdiIso = new Date().toISOString();

  const ticariMi = yeniKullanici.rol === 'ticari_restoran';

  const hBeyanRaw = yeniKullanici.hijyen_belgesi_durumu || '';
  const hijyenBeyanSon: 'var' | 'alacagim' | '' =
    hBeyanRaw === 'var' || hBeyanRaw === 'evet'
      ? 'var'
      : hBeyanRaw === 'alacagim' || hBeyanRaw === 'hayir_alacagim'
      ? 'alacagim'
      : '';
  const hijyenVarMi = hijyenBeyanSon === 'var';
  const hijyenGorselSon = hijyenVarMi ? (yeniKullanici.hijyen_belge_gorsel_url || '').trim() : '';
  const hijyenGercekBelge = hijyenVarMi && Boolean(hijyenGorselSon);

  const mBeyanRaw = yeniKullanici.esnaf_muafiyet_durumu || '';
  const muafiyetBeyanSon: 'var' | 'alacagim' | '' =
    mBeyanRaw === 'var' || mBeyanRaw === 'evet'
      ? 'var'
      : mBeyanRaw === 'alacagim' || mBeyanRaw === 'hayir_alacagim'
      ? 'alacagim'
      : '';
  const muafiyetVarMi = muafiyetBeyanSon === 'var';
  const muafiyetGorselSon = muafiyetVarMi ? (yeniKullanici.ikinci_belge_gorsel_url || '').trim() : '';
  const muafiyetGercekBelge = muafiyetVarMi && Boolean(muafiyetGorselSon);

  const gBeyanRaw = yeniKullanici.gida_kayit_durumu || '';
  const gidaKayitBeyanSon: 'var' | 'alacagim' | '' =
    gBeyanRaw === 'var' || gBeyanRaw === 'evet'
      ? 'var'
      : gBeyanRaw === 'alacagim' || gBeyanRaw === 'hayir_alacagim'
      ? 'alacagim'
      : '';
  const gidaKayitVarMi = gidaKayitBeyanSon === 'var';

  const basvuruBelgeleri = yeniKullanici.belgeler || {
    belgeTipi: ticariMi ? 'ticari_isletme' : 'ev_mutfagi',
    hijyenBeyan: hijyenBeyanSon,
    hijyenBelgesiVarMi: hijyenVarMi,
    hijyenBarkodNo: '',
    hijyenKurum: '',
    hijyenVerilisTarihi: '',
    hijyenBelgeGorseliUrl: hijyenGorselSon,
    hijyenOnayDurumu: hijyenGercekBelge ? 'beklemede' : 'yuklenmedi',

    muafiyetBeyan: muafiyetBeyanSon,
    esnafMuafiyetVarMi: muafiyetVarMi,
    vergiBelgeTuru: ticariMi ? 'vergi_levhali' : 'gvk_onayli',
    vergiMuafiyetNo: ticariMi ? temizVergiNo : '',
    vergiDairesi: ticariMi ? temizVergiDairesi : '',
    muafiyetVerilisTarihi: '',
    muafiyetBelgeGorseliUrl: muafiyetGorselSon,
    ...(ticariMi ? { vergiLevhasiGorseliUrl: muafiyetGorselSon } : {}),
    muafiyetOnayDurumu: muafiyetGercekBelge ? 'beklemede' : 'yuklenmedi',

    gidaKayitBeyan: gidaKayitBeyanSon,
    gidaKayitVarMi,
    gidaKayitNo: '',
    gidaKayitKurum: '',
    gidaKayitTarihi: '',
    gidaKayitBelgeGorseliUrl: '',
    gidaKayitOnayDurumu: 'yuklenmedi',

    isletmeKayitNo: '',
    isletmeKayitGorseliUrl: '',
    isletmeKayitOnayDurumu: 'yuklenmedi',
    ...(ticariMi
      ? {
          calismaRuhsatiOnayDurumu: 'yuklenmedi',
          yetkiliBelgeOnayDurumu: 'yuklenmedi',
        }
      : {}),
    sonHatirlatmaTarihi: simdiIso,
    sonGuncellemeTarihi: simdiIso,
  };

  const enAzBirGercekBelgeGirildiMi = hijyenGercekBelge || muafiyetGercekBelge;

  const tamAdres = (yeniKullanici.adres || '').trim() || `${yeniKullanici.ilce || 'Merkez'}, Afyonkarahisar`;

  const kullaniciKaydi: any = {
    id: kimlikId,
    kimlik: kimlikId,
    ad_soyad: yeniKullanici.ad_soyad ? yeniKullanici.ad_soyad.trim() : 'İsimsiz',
    telefon: duzgunTelefon,
    telefon_numarasi: duzgunTelefon,
    eposta: epostaDogrulama.temizEposta,
    sifre: sifreMetni,
    rol: yeniKullanici.rol,
    isletme_adi: yeniKullanici.isletme_adi || '',
    ...(ticariMi ? { vergi_no: temizVergiNo, vergi_dairesi: temizVergiDairesi } : {}),
    arac_tipi: yeniKullanici.arac_tipi || '',
    ilce: yeniKullanici.ilce || 'Merkez',
    adres: tamAdres,
    calisma_modeli: yeniKullanici.calisma_modeli || 'sadece_site_uygulama',
    hijyen_belgesi_durumu: hijyenBeyanSon,
    esnaf_muafiyet_durumu: muafiyetBeyanSon,
    gida_kayit_durumu: gidaKayitBeyanSon,
    hijyen_onayli_mi: false,
    esnaf_muafiyet_onayli_mi: false,
    gida_kayit_onayli_mi: false,
    guvenlik_sorusu: (yeniKullanici.guvenlik_sorusu || '').trim(),
    guvenlik_cevabi: guvenlikCevabiniStandartlastir(yeniKullanici.guvenlik_cevabi || ''),
    aktif: yeniKullanici.rol === 'musteri',
    onayli_mi: yeniKullanici.rol === 'musteri',
    onay_durumu: yeniKullanici.rol === 'musteri' ? 'onaylandi' : 'beklemede',
    askida_mi: false,
    olusturma_tarihi: simdiIso,
  };

  // Yerel test deposuna her zaman kaydet
  testKullaniciEkle(kullaniciKaydi as unknown as TestKullaniciKaydi);

  // Yasal Sözleşme Onaylarını ve Hijyen/Muafiyet Beyanını Zaman Damgasıyla Mühürle
  try {
    const sozlesmeler = hukukiSozlesmeleriGetir();
    const damgaGorevleri: Promise<unknown>[] = [];
    const damgalananTurler = new Set<string>();

    const dinamikOnaylar = Array.isArray(yeniKullanici.onaylanan_sozlesmeler)
      ? yeniKullanici.onaylanan_sozlesmeler
      : [];

    for (const soz of dinamikOnaylar) {
      if (!soz?.tur || damgalananTurler.has(soz.tur)) continue;
      damgalananTurler.add(soz.tur);
      damgaGorevleri.push(
        hukukiDelilDamgalaVeKaydet({
          sozlesmeTuru: soz.tur,
          sozlesmeVersiyonu: soz.versiyon || '1.0.0',
          sozlesmeIcerigi: soz.icerik,
          ilgiliKayitId: kimlikId,
          kullaniciKimlik: kimlikId,
          kullaniciTelefon: duzgunTelefon,
          kullaniciAdSoyad: kullaniciKaydi.ad_soyad,
          islemTuru: 'kayit',
          onaylandiMi: true,
          ekDetay: {
            isletmeAdi: kullaniciKaydi.isletme_adi,
            eposta: kullaniciKaydi.eposta,
            calismaModeli: kullaniciKaydi.calisma_modeli,
            hijyenBelgesiDurumu: kullaniciKaydi.hijyen_belgesi_durumu,
            esnafMuafiyetDurumu: kullaniciKaydi.esnaf_muafiyet_durumu,
          },
        })
      );
    }

    if (yeniKullanici.sozlesme_onayli && !damgalananTurler.has('mutfak_kayit_sozlesmesi')) {
      damgalananTurler.add('mutfak_kayit_sozlesmesi');
      damgaGorevleri.push(
        hukukiDelilDamgalaVeKaydet({
          sozlesmeTuru: 'mutfak_kayit_sozlesmesi',
          sozlesmeVersiyonu: sozlesmeler.mutfak_kayit_sozlesmesi?.versiyon || '1.0.0',
          sozlesmeIcerigi: sozlesmeler.mutfak_kayit_sozlesmesi?.icerik,
          ilgiliKayitId: kimlikId,
          kullaniciKimlik: kimlikId,
          kullaniciTelefon: duzgunTelefon,
          kullaniciAdSoyad: kullaniciKaydi.ad_soyad,
          islemTuru: 'kayit',
          onaylandiMi: true,
          ekDetay: {
            isletmeAdi: kullaniciKaydi.isletme_adi,
            eposta: kullaniciKaydi.eposta,
            calismaModeli: kullaniciKaydi.calisma_modeli,
            hijyenBelgesiDurumu: kullaniciKaydi.hijyen_belgesi_durumu,
            esnafMuafiyetDurumu: kullaniciKaydi.esnaf_muafiyet_durumu,
          },
        })
      );
    }

    if (yeniKullanici.kvkk_onayli && !damgalananTurler.has('kvkk_aydinlatma')) {
      damgalananTurler.add('kvkk_aydinlatma');
      damgaGorevleri.push(
        hukukiDelilDamgalaVeKaydet({
          sozlesmeTuru: 'kvkk_aydinlatma',
          sozlesmeVersiyonu: sozlesmeler.kvkk_aydinlatma?.versiyon || '1.0.0',
          sozlesmeIcerigi: sozlesmeler.kvkk_aydinlatma?.icerik,
          ilgiliKayitId: kimlikId,
          kullaniciKimlik: kimlikId,
          kullaniciTelefon: duzgunTelefon,
          kullaniciAdSoyad: kullaniciKaydi.ad_soyad,
          islemTuru: 'kayit',
          onaylandiMi: true,
          ekDetay: {
            isletmeAdi: kullaniciKaydi.isletme_adi,
            eposta: kullaniciKaydi.eposta,
          },
        })
      );
    }

    if (yeniKullanici.hijyen_belgesi_durumu || yeniKullanici.esnaf_muafiyet_durumu) {
      const turEtiketi =
        yeniKullanici.rol === 'ticari_restoran'
          ? 'Ticari İşletme / Belgeli Mutfak'
          : 'Şube Altı Üretici / Şef';
      const ikinciBelgeEtiketi =
        yeniKullanici.rol === 'ticari_restoran'
          ? 'Vergi / Muafiyet Belgesi (Vergi Levhalı)'
          : 'Vergi / Muafiyet Belgesi (GVK Onaylı)';
      const beyanMetni = `Mutfak Basvuru Beyani | Tur: ${turEtiketi} | Isletme: ${kullaniciKaydi.isletme_adi} | Hijyen Belgesi: ${kullaniciKaydi.hijyen_belgesi_durumu} | ${ikinciBelgeEtiketi}: ${kullaniciKaydi.esnaf_muafiyet_durumu}`;
      damgaGorevleri.push(
        hukukiDelilDamgalaVeKaydet({
          sozlesmeTuru: 'hijyen_esnaf_muafiyet_onayi',
          sozlesmeVersiyonu: '1.0.0',
          sozlesmeIcerigi: beyanMetni,
          ilgiliKayitId: kimlikId,
          kullaniciKimlik: kimlikId,
          kullaniciTelefon: duzgunTelefon,
          kullaniciAdSoyad: kullaniciKaydi.ad_soyad,
          islemTuru: 'kayit',
          onaylandiMi: true,
          ekDetay: {
            mutfakTuru: yeniKullanici.rol,
            eposta: kullaniciKaydi.eposta,
            hijyenBelgesiDurumu: kullaniciKaydi.hijyen_belgesi_durumu,
            esnafMuafiyetDurumu: kullaniciKaydi.esnaf_muafiyet_durumu,
          },
        })
      );
    }

    if (damgaGorevleri.length > 0) {
      await Promise.allSettled(damgaGorevleri);
    }
  } catch (hata) {
    console.warn('Hukuki onay zaman damgası kaydedilemedi:', hata);
  }

  // Patron Canlı Bildirimi Tetikle
  if (yeniKullanici.rol === 'musteri') {
    patronBildirimiEkle('yeni_musteri', 'Yeni Müşteri Kaydı', `${kullaniciKaydi.ad_soyad} (${kullaniciKaydi.telefon}) sisteme üye oldu.`);
  } else if (yeniKullanici.rol === 'ev_mutfagi' || yeniKullanici.rol === 'ticari_restoran') {
    const turEtiketi =
      yeniKullanici.rol === 'ticari_restoran'
        ? 'Ticari İşletme / Belgeli Mutfak'
        : 'Şube Altı Üretici / Şef';
    patronBildirimiEkle(
      'yeni_mutfak',
      `Yeni ${turEtiketi} Kaydı`,
      `${kullaniciKaydi.isletme_adi || kullaniciKaydi.ad_soyad} (${turEtiketi}) sisteme kayıt oldu. Evrak tamamlama sürecinde.`,
      kimlikId
    );
    if (enAzBirGercekBelgeGirildiMi) {
      patronBildirimiEkle(
        'belge_ekle',
        'Yeni Mutfak Belgesi Eklendi 📜',
        `${kullaniciKaydi.isletme_adi || kullaniciKaydi.ad_soyad} kayıt sırasında resmi belge bilgisi/görseli yükledi.`,
        kimlikId
      );
    }
  } else if (yeniKullanici.rol === 'kurye') {
    patronBildirimiEkle('yeni_kurye', 'Yeni Kurye Başvurusu 🛵', `${kullaniciKaydi.ad_soyad} kurye olmak için başvurdu. Onay bekliyor.`, kimlikId);
  }

  // Canlı Firebase aktifse Firestore'a kaydet
  if (canliFirebaseAktifMi()) {
    try {
      await belgeKaydet('kullanicilar', kimlikId, kullaniciKaydi);

      // Eğer mutfak ise mutfaklar koleksiyonuna ekle (Onay Bekliyor statüsünde)
      if (yeniKullanici.rol === 'ev_mutfagi' || yeniKullanici.rol === 'ticari_restoran') {
        const mutfakIsmi =
          yeniKullanici.isletme_adi && yeniKullanici.isletme_adi.trim() !== ''
            ? yeniKullanici.isletme_adi.trim()
            : yeniKullanici.ad_soyad.trim();

        await belgeKaydet('mutfaklar', kimlikId, {
          id: kimlikId,
          kimlik: kimlikId,
          ad: mutfakIsmi,
          mutfak_adi: mutfakIsmi,
          rol: yeniKullanici.rol,
          mutfak_turu: yeniKullanici.rol,
          aciklama:
            yeniKullanici.rol === 'ticari_restoran'
              ? 'Afyonkarahisar lezzetlerini taze ve özenle hazırlayan yöresel mutfak / işletme.'
              : 'Afyonkarahisar anne eliyle taze pişirilen sıcak ev lezzetleri.',
          adres: tamAdres,
          ilce: yeniKullanici.ilce || 'Merkez',
          mahalle: `${yeniKullanici.ilce || 'Merkez'}, Afyonkarahisar`,
          telefon: standartTelefon,
          eposta: epostaDogrulama.temizEposta,
          ...(ticariMi ? { vergi_no: temizVergiNo, vergi_dairesi: temizVergiDairesi } : {}),
          calisma_modeli: kullaniciKaydi.calisma_modeli,
          min_siparis_tutari: 100,
          hazirlanma_suresi: '25-35 dk',
          calisma_saatleri: '09:00 - 21:00',
          acik_mi: false,
          puan: 5.0,
          gorsel_url: '',
          sahip_id: kimlikId,
          aktif: false,
          onayli_mi: false,
          onay_durumu: 'beklemede',
          askida_mi: false,
          hijyen_onayli_mi: false,
          esnaf_muafiyet_onayli_mi: false,
          gida_kayit_onayli_mi: false,
          belgeler: basvuruBelgeleri,
          olusturma_tarihi: simdiIso,
        });

        void mariadbEpostaGonder({
          sablon: 'hosgeldin',
          alici_eposta: epostaDogrulama.temizEposta,
          hedef_id: kimlikId,
          telefon: standartTelefon,
          alici_adi: kullaniciKaydi.ad_soyad,
          veri: {
            ad_soyad: kullaniciKaydi.ad_soyad,
            rol_etiketi:
              yeniKullanici.rol === 'ticari_restoran'
                ? 'Ticari Mutfak / Restoran'
                : 'Ev Mutfağı',
          },
        });
      }
    } catch (hata) {
      console.warn('Firebase kullanıcı/mutfak kayıt hatası:', hata);
    }
  }

  return hassasKullaniciAlanlariniTemizle(kullaniciKaydi);
}

export interface MutfakGirisSonucu {
  kullanici: Kullanici | null;
  hataMesaji?: string;
}

export interface HesapDurumSonucu {
  izinli: boolean;
  satisIzinliMi?: boolean;
  sebep?: 'yetkisiz_rol' | 'askida' | 'reddedildi' | 'onaysiz';
  hataMesaji?: string;
}

export function mutfakHesapDurumuKontrolEt(
  kullaniciDoc: any,
  mutfakDoc?: any
): HesapDurumSonucu {
  if (!kullaniciDoc || !mutfakRoluMu(kullaniciDoc.rol)) {
    return {
      izinli: false,
      satisIzinliMi: false,
      sebep: 'yetkisiz_rol',
      hataMesaji: YETKISIZ_ROL_UYARISI,
    };
  }

  if (kullaniciDoc.askida_mi === true || mutfakDoc?.askida_mi === true) {
    return {
      izinli: false,
      satisIzinliMi: false,
      sebep: 'askida',
      hataMesaji:
        'Mutfağınız geçici olarak askıya alınmıştır. Lütfen yönetim ile iletişime geçiniz.',
    };
  }

  if (
    kullaniciDoc.onay_durumu === 'reddedildi' ||
    mutfakDoc?.onay_durumu === 'reddedildi'
  ) {
    return {
      izinli: false,
      satisIzinliMi: false,
      sebep: 'reddedildi',
      hataMesaji:
        'Mutfak başvurunuz onaylanmamıştır. Evrak ve detaylar için yönetim ile iletişime geçiniz.',
    };
  }

  const ticariMi =
    (mutfakDoc?.rol || mutfakDoc?.mutfak_turu || kullaniciDoc.rol) === 'ticari_restoran';
  const ticariEkBelgelerOnayliMi =
    !ticariMi ||
    (mutfakDoc?.belgeler?.calismaRuhsatiOnayDurumu === 'onaylandi' &&
      mutfakDoc?.belgeler?.yetkiliBelgeOnayDurumu === 'onaylandi');

  const tumBelgelerOnayliMi =
    mutfakDoc?.hijyen_onayli_mi === true &&
    mutfakDoc?.esnaf_muafiyet_onayli_mi === true &&
    mutfakDoc?.gida_kayit_onayli_mi === true &&
    ticariEkBelgelerOnayliMi;

  // Resmi evrakları onaylanmamış mutfaklar panele girebilir fakat satış alamaz (siparişler kaçırılan siparişlere düşer)
  const acikcaBeklemedeMi =
    mutfakDoc?.onay_durumu === 'beklemede' ||
    (kullaniciDoc.onay_durumu === 'beklemede' && mutfakDoc?.onay_durumu !== 'onaylandi') ||
    !tumBelgelerOnayliMi;

  if (acikcaBeklemedeMi && (!tumBelgelerOnayliMi || (mutfakDoc?.onayli_mi !== true && kullaniciDoc.onayli_mi !== true))) {
    return {
      izinli: true,
      satisIzinliMi: false,
      sebep: 'onaysiz',
      hataMesaji:
        'Resmi belgeleriniz onaylanana kadar mutfağınız satış alımına kapalıdır. Menünüzü hazırlayabilir ve belgelerinizi Belgelerim sekmesinden yükleyebilirsiniz.',
    };
  }

  return { izinli: true, satisIzinliMi: true };
}

export function mutfakGirisIzinliMi(durum: HesapDurumSonucu): boolean {
  return durum.izinli || durum.sebep === 'onaysiz' || durum.sebep === 'reddedildi';
}

export async function veritabanindanKullaniciGirisYaptirDetayli(
  telefon: string,
  sifre: string
): Promise<MutfakGirisSonucu> {
  const dogrulama = telefonGecerliMi(telefon);
  if (!dogrulama.gecerli) {
    console.warn('Geçersiz telefon formatı ile giriş denemesi:', telefon);
    return {
      kullanici: null,
      hataMesaji: dogrulama.hata || 'Lütfen geçerli bir cep telefonu numarası giriniz.',
    };
  }

  const standartTelefon = telefonTemizle(telefon);
  const girilenSifre = (sifre || '').trim();
  if (!girilenSifre) {
    return {
      kullanici: null,
      hataMesaji: 'Lütfen şifrenizi giriniz.',
    };
  }

  // Önce Firebase'den yalnızca telefon + mutfak rolü şartıyla sorgula (Canlı Otorite)
  if (canliFirebaseAktifMi()) {
    try {
      const { kullanici: bulunan, yetkisizRolVarMi } = await mutfakKullanicisiniSorgula(standartTelefon);
      if (bulunan) {
        if (!mutfakRoluMu(bulunan.rol)) {
          return { kullanici: null, hataMesaji: YETKISIZ_ROL_UYARISI };
        }

        const kayitliSifre = typeof (bulunan as any).sifre === 'string' ? (bulunan as any).sifre : '';
        const kayitliHash = typeof (bulunan as any).sifre_hash === 'string' ? (bulunan as any).sifre_hash : '';
        if (!kayitliSifre && !kayitliHash) {
          console.warn('Şifre kaydı bulunmayan hesapla giriş engellendi:', standartTelefon);
          return {
            kullanici: null,
            hataMesaji: 'Hesabınız için şifre tanımlı değil. Lütfen "Şifremi Unuttum?" üzerinden yeni şifre belirleyiniz.',
          };
        }

        let sifreDogruMu = Boolean(kayitliSifre && kayitliSifre === girilenSifre);
        if (!sifreDogruMu && kayitliHash) {
          const girilenHash = await metinSha256Hesapla(girilenSifre);
          sifreDogruMu = Boolean(girilenHash && kayitliHash === girilenHash);
        }

        if (!sifreDogruMu) {
          console.warn('Hatalı şifre girişi:', standartTelefon);
          return {
            kullanici: null,
            hataMesaji: 'Giriş başarısız! Telefon numarası veya şifre hatalı, lütfen kontrol edin.',
          };
        }

        const mutfakBelgeId = bulunan.id || bulunan.kimlik;
        const mutfakDoc = mutfakBelgeId
          ? await belgeGetir<any>('mutfaklar', mutfakBelgeId).catch(() => null)
          : null;
        const durum = mutfakHesapDurumuKontrolEt(bulunan, mutfakDoc);
        if (!mutfakGirisIzinliMi(durum)) {
          return { kullanici: null, hataMesaji: durum.hataMesaji };
        }

        return { kullanici: hassasKullaniciAlanlariniTemizle(bulunan) as Kullanici };
      }

      if (yetkisizRolVarMi) {
        console.warn('Yetkisiz rol ile mutfak paneline giriş engellendi:', standartTelefon);
        return { kullanici: null, hataMesaji: YETKISIZ_ROL_UYARISI };
      }

      console.warn('Firebase veritabanında bu telefonla kayıtlı mutfak hesabı bulunamadı:', standartTelefon);
      return {
        kullanici: null,
        hataMesaji: 'Giriş başarısız! Telefon numarası veya şifre hatalı, lütfen kontrol edin.',
      };
    } catch (hata) {
      console.warn('Firebase kullanıcı giriş okuma hatası:', hata);
    }
  }

  // Yalnızca Firebase çevrimdışı ise yerel test deposundan kontrol et (rol ve aktiflik kilidiyle)
  const yerelKullanici = testKullaniciDogrula(standartTelefon, girilenSifre) as Kullanici | null;
  if (yerelKullanici) {
    const durum = mutfakHesapDurumuKontrolEt(yerelKullanici);
    if (!mutfakGirisIzinliMi(durum)) {
      return { kullanici: null, hataMesaji: durum.hataMesaji };
    }
  }
  return { kullanici: hassasKullaniciAlanlariniTemizle(yerelKullanici) };
}

export async function veritabanindanKullaniciGirisYaptir(
  telefon: string,
  sifre: string
): Promise<Kullanici | null> {
  const sonuc = await veritabanindanKullaniciGirisYaptirDetayli(telefon, sifre);
  return sonuc.kullanici;
}
