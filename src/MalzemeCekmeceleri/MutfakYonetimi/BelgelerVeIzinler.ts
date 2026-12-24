/**
 * Afyon Ev Lezzetleri — Yöresel Mutfak & Ticari İşletme Yasal Belgeler ve İzinler Modülü
 *
 * Yasal Dayanaklar:
 * 1. 1593 Sayılı Umumi Hıfzıssıhha Kanunu & Hijyen Eğitimi Yönetmeliği (MEB / Halk Eğitim)
 * 2. 193 Sayılı Gelir Vergisi Kanunu Madde 9/10 ve 9/6 (GVK Onaylı Esnaf Muafiyeti)
 * 3. 5996 Sayılı Veteriner Hizmetleri, Bitki Sağlığı, Gıda ve Yem Kanunu (Gıda İşletme Kayıt Belgesi)
 * 4. 213 Sayılı VUK (Vergi Levhası) & İşyeri Açma ve Çalışma Ruhsatlarına İlişkin Yönetmelik
 */

export type VergiBelgeTuru = 'vergi_levhali' | 'gvk_onayli';

export const VERGI_BELGE_TURU_ETIKETLERI: Record<VergiBelgeTuru, string> = {
  vergi_levhali: 'Vergi Levhalı',
  gvk_onayli: 'GVK Onaylı',
};

export const SATICI_TURU_ETIKETLERI = {
  ticari_restoran: 'Ticari Mutfak / Restoran',
  ev_mutfagi: 'Ev Mutfağı',
} as const;

export type BelgeOnayDurumu =
  | 'beklemede'
  | 'onay_bekliyor'
  | 'onaylandi'
  | 'reddedildi'
  | 'yuklenmedi';

export interface AsciYasalBelgeleri {
  hijyenBelgesiVarMi: boolean;
  hijyenBeyan?: 'var' | 'alacagim' | 'evet' | 'hayir_alacagim' | string;
  hijyenBarkodNo?: string;
  hijyenBelgeGorseliUrl?: string;
  hijyenVerilisTarihi?: string;
  hijyenKurum?: string;
  hijyenOnayDurumu: BelgeOnayDurumu;
  hijyenRedSebebi?: string;

  esnafMuafiyetVarMi: boolean;
  vergiBelgeTuru?: VergiBelgeTuru | string;
  muafiyetBeyan?: 'var' | 'alacagim' | 'evet' | 'hayir_alacagim' | string;
  vergiMuafiyetNo?: string;
  vergiDairesi?: string;
  muafiyetBelgeGorseliUrl?: string;
  vergiLevhasiGorseliUrl?: string;
  muafiyetVerilisTarihi?: string;
  muafiyetOnayDurumu: BelgeOnayDurumu;
  muafiyetRedSebebi?: string;

  gidaKayitBeyan?: 'var' | 'alacagim' | string;
  gidaKayitVarMi?: boolean;
  gidaKayitNo?: string;
  gidaKayitKurum?: string;
  gidaKayitTarihi?: string;
  gidaKayitBelgeGorseliUrl?: string;
  gidaKayitOnayDurumu?: BelgeOnayDurumu;
  gidaKayitRedSebebi?: string;

  isletmeKayitNo?: string;
  isletmeKayitGorseliUrl?: string;
  isletmeKayitOnayDurumu?: BelgeOnayDurumu;
  isletmeKayitRedSebebi?: string;

  calismaRuhsatiNo?: string;
  calismaRuhsatiGorseliUrl?: string;
  calismaRuhsatiOnayDurumu?: BelgeOnayDurumu;
  calismaRuhsatiRedSebebi?: string;

  yetkiliKimlikNo?: string;
  yetkiliBelgeGorseliUrl?: string;
  yetkiliBelgeOnayDurumu?: BelgeOnayDurumu;
  yetkiliBelgeRedSebebi?: string;

  sonGuncellemeTarihi: string;
}

export const RESMI_BELGE_REHBERI = {
  hijyen: {
    baslik: 'MEB Onaylı Hijyen Eğitimi Belgesi',
    kanun: '1593 Sayılı Umumi Hıfzıssıhha Kanunu & Hijyen Eğitimi Yönetmeliği',
    nasilAlinir:
      'Afyonkarahisar Merkez ve İlçe Halk Eğitimi Merkezlerinden veya e-Yaygın sistemi üzerinden eğitimi tamamlayarak e-Devlet onaylı barkodlu belgenizi hemen alabilirsiniz.',
    eDevletLink: 'https://www.turkiye.gov.tr/meb-sertifika-bilgileri-sorgulama',
    zorunluMu: true,
  },
  esnafMuafiyeti: {
    baslik: 'GVK Onaylı Esnaf Vergi Muafiyet Belgesi',
    kanun: '193 Sayılı Gelir Vergisi Kanunu 9. Madde (6 ve 10 Nolu Bentler)',
    nasilAlinir:
      'İnteraktif Vergi Dairesi (ivd.gib.gov.tr) veya e-Devlet üzerinden "GVK Kapsamında Esnaf Muafiyeti Belgesi" talebinde bulunup anında alabilirsiniz.',
    eDevletLink: 'https://dijital.gib.gov.tr',
    zorunluMu: true,
  },
  ticariIsletme: {
    baslik: 'Vergi Levhalı İşletme Belgesi',
    kanun: '213 Sayılı Vergi Usul Kanunu (VUK)',
    nasilAlinir:
      'Dijital Vergi Dairesi (ivd.gib.gov.tr) üzerinden güncel barkodlu Vergi Levhanızı indirip fotoğrafını yükleyiniz ve vergi numaranızı giriniz.',
    eDevletLink: 'https://dijital.gib.gov.tr',
    zorunluMu: true,
  },
  gidaIsletmeKayit: {
    baslik: 'Tarım Bakanlığı Gıda İşletme Kayıt Belgesi',
    kanun: '5996 Sayılı Veteriner Hizmetleri, Bitki Sağlığı, Gıda ve Yem Kanunu',
    nasilAlinir:
      'Bağlı bulunduğunuz İl veya İlçe Tarım ve Orman Müdürlüğü’ne başvurarak hem yöresel mutfaklar hem de ticari restoranlar için Gıda İşletme Kayıt Belgesi alabilirsiniz.',
    eDevletLink: 'https://www.turkiye.gov.tr/tarim-ve-orman-bakanligi-gida-isletme-kayit',
    zorunluMu: true,
  },
  calismaRuhsati: {
    baslik: 'İşyeri Açma ve Çalışma Ruhsatı',
    kanun: 'İşyeri Açma ve Çalışma Ruhsatlarına İlişkin Yönetmelik',
    nasilAlinir:
      'Bağlı bulunduğunuz Belediyeden işletmenize ait İşyeri Açma ve Çalışma Ruhsatının fotoğrafını ve ruhsat numarasını ekleyiniz.',
    eDevletLink: 'https://www.turkiye.gov.tr',
    zorunluMu: true,
  },
  yetkiliKimlikImza: {
    baslik: 'Yetkili Kimlik & İmza Sirküleri / Beyannamesi',
    kanun: 'Ticari İşletme Yetkili Doğrulaması',
    nasilAlinir:
      'Şirket yetkilisi kimlik ön yüzü ile şahıs işletmelerinde imza beyannamesi, şirketlerde imza sirküleri görselini yükleyiniz.',
    eDevletLink: 'https://www.turkiye.gov.tr',
    zorunluMu: true,
  },
};

export type BelgeBeyanDurumu = 'var' | 'alacagim' | '';

export interface BelgeDurumOzeti {
  rozetMetni: string;
  rozetSinifi: string;
  bilgiNotu: string;
}

export function belgeBeyaniniCozumle(
  belgeNo?: string,
  belgelerVarMi?: boolean,
  kullaniciBeyani?: string,
  gorselUrl?: string,
  belgeKayitBeyani?: string
): BelgeBeyanDurumu {
  if (
    belgeKayitBeyani === 'alacagim' ||
    belgeKayitBeyani === 'hayir_alacagim' ||
    kullaniciBeyani === 'alacagim' ||
    kullaniciBeyani === 'hayir_alacagim'
  ) {
    return 'alacagim';
  }
  if ((belgeNo && belgeNo.trim() !== '') || (gorselUrl && gorselUrl.trim() !== '')) {
    return 'var';
  }
  if (belgeKayitBeyani === 'var' || belgeKayitBeyani === 'evet') return 'var';
  if (kullaniciBeyani === 'var' || kullaniciBeyani === 'evet') return 'var';
  if (belgelerVarMi === true) return 'var';
  return '';
}

export interface YasalBelgeOzeti {
  ticariMi: boolean;
  toplamBelge: number;
  onaylananBelge: number;
  tumuOnayliMi: boolean;
}

export function mutfakTicariMi(mutfakKaydi?: any, aktifKullanici?: any): boolean {
  const rol =
    mutfakKaydi?.rol ||
    mutfakKaydi?.mutfak_turu ||
    aktifKullanici?.rol ||
    (mutfakKaydi?.belgeler?.belgeTipi === 'ticari_isletme' ? 'ticari_restoran' : '');
  return rol === 'ticari_restoran';
}

export function mutfakYasalBelgeOzetiGetir(
  mutfakKaydi?: any,
  aktifKullanici?: any
): YasalBelgeOzeti {
  const ticariMi = mutfakTicariMi(mutfakKaydi, aktifKullanici);
  if (!mutfakKaydi) {
    return {
      ticariMi,
      toplamBelge: ticariMi ? 5 : 3,
      onaylananBelge: 0,
      tumuOnayliMi: false,
    };
  }

  const b = mutfakKaydi.belgeler || {};
  const hijyenOnayli = mutfakKaydi.hijyen_onayli_mi === true;
  const vergiMuafiyetOnayli = mutfakKaydi.esnaf_muafiyet_onayli_mi === true;
  const gidaKayitOnayli = mutfakKaydi.gida_kayit_onayli_mi === true;

  if (!ticariMi) {
    const onaylananBelge =
      (hijyenOnayli ? 1 : 0) + (vergiMuafiyetOnayli ? 1 : 0) + (gidaKayitOnayli ? 1 : 0);
    return {
      ticariMi: false,
      toplamBelge: 3,
      onaylananBelge,
      tumuOnayliMi: onaylananBelge === 3,
    };
  }

  const calismaRuhsatiOnayli = b.calismaRuhsatiOnayDurumu === 'onaylandi';
  const yetkiliOnayli = b.yetkiliBelgeOnayDurumu === 'onaylandi';
  const onaylananBelge =
    (hijyenOnayli ? 1 : 0) +
    (vergiMuafiyetOnayli ? 1 : 0) +
    (gidaKayitOnayli ? 1 : 0) +
    (calismaRuhsatiOnayli ? 1 : 0) +
    (yetkiliOnayli ? 1 : 0);

  return {
    ticariMi: true,
    toplamBelge: 5,
    onaylananBelge,
    tumuOnayliMi: onaylananBelge === 5,
  };
}

export function mutfakUcBelgeOnayliMi(mutfakKaydi?: any, aktifKullanici?: any): boolean {
  return mutfakYasalBelgeOzetiGetir(mutfakKaydi, aktifKullanici).tumuOnayliMi;
}

export function belgeGercektenOnayliMi(params: {
  kokOnayFlag?: boolean;
  onayDurumu?: string;
  belgeVarMi?: boolean;
  belgeBeyan?: string;
  seciliBeyan?: BelgeBeyanDurumu;
}): boolean {
  const { kokOnayFlag, onayDurumu, belgeVarMi, belgeBeyan, seciliBeyan } = params;

  if (
    kokOnayFlag !== true ||
    seciliBeyan === 'alacagim' ||
    belgeVarMi === false ||
    belgeBeyan === 'alacagim' ||
    belgeBeyan === 'hayir_alacagim' ||
    onayDurumu === 'yuklenmedi' ||
    onayDurumu === 'reddedildi' ||
    onayDurumu === 'beklemede' ||
    onayDurumu === 'onay_bekliyor'
  ) {
    return false;
  }

  if (onayDurumu === 'onaylandi') return true;
  return belgeVarMi === true;
}

export function belgeDurumOzetiGetir(
  onayliMi: boolean,
  belgeNo: string,
  beyan: BelgeBeyanDurumu,
  numaraAdi: string,
  gorselUrl?: string,
  onayDurumu?: string,
  redSebebi?: string
): BelgeDurumOzeti {
  if (beyan === 'alacagim') {
    return {
      rozetMetni: 'Belge Yok (Alacağım)',
      rozetSinifi: 'bg-rose-950/80 text-rose-300 border-rose-700',
      bilgiNotu: `Hayır, yok (Alacağım) beyanında bulundunuz. Belgenizi aldıktan sonra ${numaraAdi} bilginizi veya fotoğrafını buraya ekleyip kaydediniz.`,
    };
  }
  if (onayDurumu === 'reddedildi') {
    return {
      rozetMetni: '✕ Reddedildi',
      rozetSinifi: 'bg-rose-950/80 text-rose-300 border-rose-700',
      bilgiNotu: redSebebi
        ? `Belgeniz Patron Masası tarafından reddedildi: ${redSebebi}`
        : `Belgeniz Patron Masası tarafından reddedildi. Lütfen geçerli ${numaraAdi} veya belge görselini güncelleyiniz.`,
    };
  }
  if (
    onayliMi &&
    onayDurumu !== 'yuklenmedi' &&
    onayDurumu !== 'beklemede' &&
    onayDurumu !== 'onay_bekliyor'
  ) {
    return {
      rozetMetni: '✓ Patron Onaylı',
      rozetSinifi: 'bg-emerald-950/80 text-emerald-300 border-emerald-700',
      bilgiNotu: 'Belgeniz Patron Masası tarafından doğrulanıp onaylanmıştır.',
    };
  }
  if (
    belgeNo.trim() !== '' ||
    (gorselUrl && gorselUrl.trim() !== '') ||
    onayDurumu === 'beklemede' ||
    onayDurumu === 'onay_bekliyor'
  ) {
    return {
      rozetMetni: '⏳ Patron Onayı Bekleniyor',
      rozetSinifi: 'bg-sky-950/80 text-sky-300 border-sky-700',
      bilgiNotu: 'Belge bilginiz veya fotoğrafınız kaydedildi. Patron Masası doğrulaması bekleniyor.',
    };
  }
  if (beyan === 'var') {
    return {
      rozetMetni: 'Var Beyanı — No/Görsel Girin',
      rozetSinifi: 'bg-amber-950/80 text-amber-300 border-amber-600',
      bilgiNotu: `"Evet, belgem var" seçtiniz. Kaydetmek için ${numaraAdi} bilginizi girin veya belge görselini yükleyin.`,
    };
  }
  return {
    rozetMetni: 'Belge Girilmedi',
    rozetSinifi: 'bg-rose-950/80 text-amber-300 border-amber-500/70',
    bilgiNotu: `Bu belge için henüz seçim veya yükleme yapılmadı. "Evet, belgem var" seçip ${numaraAdi} / görsel yükleyin ya da "Hayır, yok (Alacağım)" seçeneğini işaretleyin.`,
  };
}

export interface UcZorunluBelgeGirdisi {
  hijyenBeyan: BelgeBeyanDurumu;
  hijyenBarkodNo?: string;
  hijyenKurum?: string;
  hijyenVerilisTarihi?: string;
  hijyenBelgeGorseliUrl?: string;

  muafiyetBeyan: BelgeBeyanDurumu;
  vergiMuafiyetNo?: string;
  vergiDairesi?: string;
  muafiyetVerilisTarihi?: string;
  muafiyetBelgeGorseliUrl?: string;

  gidaKayitBeyan: BelgeBeyanDurumu;
  gidaKayitNo?: string;
  gidaKayitKurum?: string;
  gidaKayitTarihi?: string;
  gidaKayitBelgeGorseliUrl?: string;
}

export function tekBelgeDogrula(params: {
  belgeAdi: string;
  beyan: BelgeBeyanDurumu;
  numara?: string;
  gorselUrl?: string;
}): string | null {
  const { belgeAdi, beyan, numara, gorselUrl } = params;
  if (beyan !== 'var' && beyan !== 'alacagim') {
    return `${belgeAdi} için "Evet, belgem var" veya "Hayır, yok (Alacağım)" seçimi yapmanız zorunludur.`;
  }
  if (beyan === 'var' && !(numara || '').trim() && !(gorselUrl || '').trim()) {
    return `${belgeAdi} için "Evet, belgem var" seçtiniz; lütfen belge/barkod/kayıt numarası girin veya belge fotoğrafını yükleyin.`;
  }
  return null;
}

export function ucZorunluBelgeDogrula(girdi: UcZorunluBelgeGirdisi): string | null {
  return (
    tekBelgeDogrula({
      belgeAdi: 'MEB Hijyen Eğitimi Sertifikası',
      beyan: girdi.hijyenBeyan,
      numara: girdi.hijyenBarkodNo,
      gorselUrl: girdi.hijyenBelgeGorseliUrl,
    }) ||
    tekBelgeDogrula({
      belgeAdi: 'Vergi / Muafiyet Belgesi (Vergi Levhalı veya GVK Onaylı)',
      beyan: girdi.muafiyetBeyan,
      numara: girdi.vergiMuafiyetNo,
      gorselUrl: girdi.muafiyetBelgeGorseliUrl,
    }) ||
    tekBelgeDogrula({
      belgeAdi: 'Gıda Kayıt / İşletme Belgesi',
      beyan: girdi.gidaKayitBeyan,
      numara: girdi.gidaKayitNo,
      gorselUrl: girdi.gidaKayitBelgeGorseliUrl,
    })
  );
}

// 3 günde bir zil + bildirim aralığı
export const EKSIK_BELGE_HATIRLATMA_ARALIGI_MS = 3 * 24 * 60 * 60 * 1000;

export type BelgeAdimKimligi =
  | 'hijyen'
  | 'esnaf_muafiyeti'
  | 'isletme_kayit'
  | 'calisma_ruhsati'
  | 'yetkili_kimlik';

export interface SiraliBelgeAdimi {
  kimlik: BelgeAdimKimligi;
  adimNo: number;
  baslik: string;
  kisaBaslik: string;
  aciklama: string;
  tamamlandiMi: boolean;
  onayDurumu: string;
}

export interface EksikBelgeAnalizi {
  ticariMi: boolean;
  hijyenEksik: boolean;
  ikinciBelgeEksik: boolean;
  isletmeKayitEksik: boolean;
  calismaRuhsatiEksik: boolean;
  yetkiliBelgeEksik: boolean;
  eksikBelgeler: string[];
  adimlar: SiraliBelgeAdimi[];
  siradakiEksikAdim: SiraliBelgeAdimi | null;
  toplamZorunluSayi: number;
  tamamlananZorunluSayi: number;
  eksikVarMi: boolean;
  ucGunlukUyariGerekliMi: boolean;
  onGunlukUyariGerekliMi: boolean;
  sonHatirlatmaZamaniMs: number | null;
  kalanGun: number;
}

export interface KacirilanSiparisOzeti {
  sayi: number;
  toplamTutar: number;
  sonTarih?: string;
}

function tarihMsCoz(deger?: unknown): number | null {
  if (typeof deger === 'number' && Number.isFinite(deger) && deger > 0) return deger;
  if (typeof deger === 'string' && deger.trim()) {
    const parsed = Date.parse(deger.trim());
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  return null;
}

export function eksikBelgeHatirlatmaAnahtari(mutfakId: string): string {
  return `afyon_mutfak_eksik_belge_hatirlatma_${mutfakId || 'genel'}`;
}

export function eksikBelgeHatirlatmaZamaniOku(mutfakId: string, mutfakKaydi?: any): number | null {
  const fbMs = tarihMsCoz(mutfakKaydi?.belgeler?.sonHatirlatmaTarihi);
  let yerelMs: number | null = null;
  try {
    if (typeof localStorage !== 'undefined') {
      yerelMs = tarihMsCoz(localStorage.getItem(eksikBelgeHatirlatmaAnahtari(mutfakId)));
    }
  } catch {}
  if (fbMs && yerelMs) return Math.max(fbMs, yerelMs);
  return fbMs || yerelMs;
}

export function eksikBelgeHatirlatmaZamaniKaydet(mutfakId: string, tarihIso?: string): string {
  const iso = tarihIso || new Date().toISOString();
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(eksikBelgeHatirlatmaAnahtari(mutfakId), iso);
    }
  } catch {}
  return iso;
}

export function eksikBelgeDurumuAnalizEt(
  mutfakId: string,
  mutfakKaydi?: any,
  aktifKullanici?: any
): EksikBelgeAnalizi {
  const ticariMi = mutfakTicariMi(mutfakKaydi, aktifKullanici);
  const b = mutfakKaydi?.belgeler || {};

  const hijyenBilgiVar = Boolean(
    (typeof b.hijyenBelgeGorseliUrl === 'string' && b.hijyenBelgeGorseliUrl.trim()) ||
      (typeof b.hijyenBarkodNo === 'string' && b.hijyenBarkodNo.trim()) ||
      (typeof b.hijyenNo === 'string' && b.hijyenNo.trim())
  );
  const hijyenOnayli =
    mutfakKaydi?.hijyen_onayli_mi === true &&
    b.hijyenBelgesiVarMi !== false &&
    b.hijyenBeyan !== 'alacagim' &&
    b.hijyenBeyan !== 'hayir_alacagim' &&
    b.hijyenOnayDurumu !== 'reddedildi' &&
    b.hijyenOnayDurumu !== 'yuklenmedi' &&
    b.hijyenOnayDurumu !== 'beklemede' &&
    b.hijyenOnayDurumu !== 'onay_bekliyor';
  const hijyenReddedildi = b.hijyenOnayDurumu === 'reddedildi';
  const hijyenEksik =
    hijyenReddedildi ||
    (!hijyenOnayli &&
      (!hijyenBilgiVar ||
        b.hijyenBelgesiVarMi === false ||
        b.hijyenBeyan === 'alacagim' ||
        b.hijyenBeyan === 'hayir_alacagim'));

  const ikinciGorselVar = Boolean(
    (typeof b.muafiyetBelgeGorseliUrl === 'string' && b.muafiyetBelgeGorseliUrl.trim()) ||
      (typeof b.vergiLevhasiGorseliUrl === 'string' && b.vergiLevhasiGorseliUrl.trim())
  );
  const ikinciNoVar = Boolean(
    (typeof b.vergiMuafiyetNo === 'string' && b.vergiMuafiyetNo.trim()) ||
      (typeof b.muafiyetNo === 'string' && b.muafiyetNo.trim())
  );
  const ikinciBilgiVar = ticariMi
    ? ikinciGorselVar || (b.muafiyetBeyan === 'var' && ikinciNoVar)
    : ikinciGorselVar || ikinciNoVar;
  const ikinciOnayli =
    mutfakKaydi?.esnaf_muafiyet_onayli_mi === true &&
    b.esnafMuafiyetVarMi !== false &&
    b.muafiyetBeyan !== 'alacagim' &&
    b.muafiyetBeyan !== 'hayir_alacagim' &&
    b.muafiyetOnayDurumu !== 'reddedildi' &&
    b.muafiyetOnayDurumu !== 'yuklenmedi' &&
    b.muafiyetOnayDurumu !== 'beklemede' &&
    b.muafiyetOnayDurumu !== 'onay_bekliyor';
  const ikinciReddedildi = b.muafiyetOnayDurumu === 'reddedildi';
  const ikinciBelgeEksik =
    ikinciReddedildi ||
    (!ikinciOnayli &&
      (!ikinciBilgiVar ||
        b.esnafMuafiyetVarMi === false ||
        b.muafiyetBeyan === 'alacagim' ||
        b.muafiyetBeyan === 'hayir_alacagim'));

  const isletmeKayitBilgiVar = Boolean(
    (typeof b.gidaKayitBelgeGorseliUrl === 'string' && b.gidaKayitBelgeGorseliUrl.trim()) ||
      (typeof b.gidaKayitNo === 'string' && b.gidaKayitNo.trim()) ||
      (typeof b.isletmeKayitGorseliUrl === 'string' && b.isletmeKayitGorseliUrl.trim()) ||
      (typeof b.isletmeKayitNo === 'string' && b.isletmeKayitNo.trim())
  );
  const gidaKayitDurum = b.gidaKayitOnayDurumu || b.isletmeKayitOnayDurumu;
  const isletmeKayitOnayli =
    mutfakKaydi?.gida_kayit_onayli_mi === true &&
    b.gidaKayitVarMi !== false &&
    b.gidaKayitBeyan !== 'alacagim' &&
    b.gidaKayitBeyan !== 'hayir_alacagim' &&
    gidaKayitDurum !== 'reddedildi' &&
    gidaKayitDurum !== 'yuklenmedi' &&
    gidaKayitDurum !== 'beklemede' &&
    gidaKayitDurum !== 'onay_bekliyor';
  const isletmeKayitReddedildi = gidaKayitDurum === 'reddedildi';
  const isletmeKayitEksik =
    isletmeKayitReddedildi ||
    (!isletmeKayitOnayli &&
      (!isletmeKayitBilgiVar ||
        b.gidaKayitVarMi === false ||
        b.gidaKayitBeyan === 'alacagim'));

  const calismaRuhsatiBilgiVar = Boolean(
    (typeof b.calismaRuhsatiGorseliUrl === 'string' && b.calismaRuhsatiGorseliUrl.trim()) ||
      (typeof b.calismaRuhsatiNo === 'string' && b.calismaRuhsatiNo.trim())
  );
  const calismaRuhsatiOnayli = b.calismaRuhsatiOnayDurumu === 'onaylandi';
  const calismaRuhsatiReddedildi = b.calismaRuhsatiOnayDurumu === 'reddedildi';
  const calismaRuhsatiEksik =
    ticariMi &&
    (calismaRuhsatiReddedildi || (!calismaRuhsatiOnayli && !calismaRuhsatiBilgiVar));

  const yetkiliBilgiVar = Boolean(
    (typeof b.yetkiliBelgeGorseliUrl === 'string' && b.yetkiliBelgeGorseliUrl.trim()) ||
      (typeof b.yetkiliKimlikNo === 'string' && b.yetkiliKimlikNo.trim())
  );
  const yetkiliOnayli = b.yetkiliBelgeOnayDurumu === 'onaylandi';
  const yetkiliReddedildi = b.yetkiliBelgeOnayDurumu === 'reddedildi';
  const yetkiliBelgeEksik =
    ticariMi && (yetkiliReddedildi || (!yetkiliOnayli && !yetkiliBilgiVar));

  const adimlar: SiraliBelgeAdimi[] = [
    {
      kimlik: 'hijyen',
      adimNo: 1,
      baslik: 'MEB Hijyen Eğitimi Belgesi',
      kisaBaslik: 'Hijyen Belgesi',
      aciklama: 'e-Devlet veya Halk Eğitim üzerinden alınan barkodlu hijyen belgesi fotoğrafı ya da numarası.',
      tamamlandiMi: !hijyenEksik,
      onayDurumu: b.hijyenOnayDurumu || (hijyenOnayli ? 'onaylandi' : 'yuklenmedi'),
    },
    {
      kimlik: 'esnaf_muafiyeti',
      adimNo: 2,
      baslik: ticariMi ? 'Vergi Levhası' : 'GVK Esnaf Muafiyet Belgesi',
      kisaBaslik: ticariMi ? 'Vergi Levhası' : 'GVK Muafiyet',
      aciklama: ticariMi
        ? 'Dijital Vergi Dairesi üzerinden alınan güncel barkodlu Vergi Levhası.'
        : 'e-Devlet / İnteraktif Vergi Dairesi üzerinden alınan GVK Onaylı Esnaf Muafiyet Belgesi.',
      tamamlandiMi: !ikinciBelgeEksik,
      onayDurumu: b.muafiyetOnayDurumu || (ikinciOnayli ? 'onaylandi' : 'yuklenmedi'),
    },
    {
      kimlik: 'isletme_kayit',
      adimNo: 3,
      baslik: ticariMi
        ? 'Tarım Gıda İşletme Kayıt Belgesi'
        : 'Gıda Kayıt / Ev Üretimi Belgesi (Tarım Md.)',
      kisaBaslik: ticariMi ? 'Gıda İşletme' : 'Gıda Kayıt',
      aciklama:
        'İl/İlçe Tarım ve Orman Müdürlüğünden alınan Gıda Kayıt / İşletme Belgesi (TR-03-...).',
      tamamlandiMi: !isletmeKayitEksik,
      onayDurumu: gidaKayitDurum || (isletmeKayitOnayli ? 'onaylandi' : 'yuklenmedi'),
    },
  ];

  if (ticariMi) {
    adimlar.push(
      {
        kimlik: 'calisma_ruhsati',
        adimNo: 4,
        baslik: 'İşyeri Açma ve Çalışma Ruhsatı',
        kisaBaslik: 'Çalışma Ruhsatı',
        aciklama: 'Belediyeden alınan İşyeri Açma ve Çalışma Ruhsatı fotoğrafı veya numarası.',
        tamamlandiMi: !calismaRuhsatiEksik,
        onayDurumu: b.calismaRuhsatiOnayDurumu || (calismaRuhsatiOnayli ? 'onaylandi' : 'yuklenmedi'),
      },
      {
        kimlik: 'yetkili_kimlik',
        adimNo: 5,
        baslik: 'Yetkili Kimlik & İmza Beyannamesi',
        kisaBaslik: 'Yetkili Kimlik',
        aciklama: 'İşletme yetkilisi kimlik ve imza beyannamesi / sirküleri görseli.',
        tamamlandiMi: !yetkiliBelgeEksik,
        onayDurumu: b.yetkiliBelgeOnayDurumu || (yetkiliOnayli ? 'onaylandi' : 'yuklenmedi'),
      }
    );
  }

  const eksikBelgeler: string[] = adimlar
    .filter((a) => !a.tamamlandiMi)
    .map((a) => a.baslik);

  const siradakiEksikAdim = adimlar.find((a) => !a.tamamlandiMi) || null;
  const toplamZorunluSayi = adimlar.length;
  const tamamlananZorunluSayi = adimlar.filter((a) => a.tamamlandiMi).length;

  const eksikVarMi = siradakiEksikAdim !== null;
  if (!eksikVarMi) {
    return {
      ticariMi,
      hijyenEksik: false,
      ikinciBelgeEksik: false,
      isletmeKayitEksik: false,
      calismaRuhsatiEksik: false,
      yetkiliBelgeEksik: false,
      eksikBelgeler: [],
      adimlar,
      siradakiEksikAdim: null,
      toplamZorunluSayi,
      tamamlananZorunluSayi,
      eksikVarMi: false,
      ucGunlukUyariGerekliMi: false,
      onGunlukUyariGerekliMi: false,
      sonHatirlatmaZamaniMs: null,
      kalanGun: 0,
    };
  }

  const kayitliHatirlatmaMs = eksikBelgeHatirlatmaZamaniOku(mutfakId, mutfakKaydi);
  const olusturmaMs = tarihMsCoz(mutfakKaydi?.olusturma_tarihi || aktifKullanici?.olusturma_tarihi);
  const referansMs = kayitliHatirlatmaMs ?? olusturmaMs;
  const simdi = Date.now();
  const gecenMs = referansMs ? Math.max(0, simdi - referansMs) : EKSIK_BELGE_HATIRLATMA_ARALIGI_MS;
  const ucGunlukUyariGerekliMi = gecenMs >= EKSIK_BELGE_HATIRLATMA_ARALIGI_MS;
  const kalanMs = Math.max(0, EKSIK_BELGE_HATIRLATMA_ARALIGI_MS - gecenMs);
  const kalanGun = Math.ceil(kalanMs / (24 * 60 * 60 * 1000));

  return {
    ticariMi,
    hijyenEksik,
    ikinciBelgeEksik,
    isletmeKayitEksik,
    calismaRuhsatiEksik,
    yetkiliBelgeEksik,
    eksikBelgeler,
    adimlar,
    siradakiEksikAdim,
    toplamZorunluSayi,
    tamamlananZorunluSayi,
    eksikVarMi: true,
    ucGunlukUyariGerekliMi,
    onGunlukUyariGerekliMi: ucGunlukUyariGerekliMi,
    sonHatirlatmaZamaniMs: referansMs,
    kalanGun,
  };
}

export function kacirilanSiparisOzetGetir(
  mutfakKaydi?: any,
  koleksiyonKayitlari?: any[]
): KacirilanSiparisOzeti {
  const dokSayi = Number(mutfakKaydi?.kacirilan_siparis_sayisi || 0);
  const dokTutar = Number(mutfakKaydi?.kacirilan_siparis_tutari || 0);
  const liste = Array.isArray(koleksiyonKayitlari) ? koleksiyonKayitlari : [];
  const listeTutar = liste.reduce(
    (acc, k) => acc + Number(k?.toplam_tutar || k?.tutar || k?.sepet_tutari || 0),
    0
  );
  const sayi = Math.max(dokSayi, liste.length);
  const toplamTutar = Math.max(dokTutar, listeTutar);
  const sonTarih =
    mutfakKaydi?.son_kacirilan_siparis_tarihi ||
    liste[0]?.olusturma_tarihi ||
    undefined;

  return {
    sayi: Number.isFinite(sayi) ? sayi : 0,
    toplamTutar: Number.isFinite(toplamTutar) ? Math.round(toplamTutar) : 0,
    sonTarih,
  };
}
