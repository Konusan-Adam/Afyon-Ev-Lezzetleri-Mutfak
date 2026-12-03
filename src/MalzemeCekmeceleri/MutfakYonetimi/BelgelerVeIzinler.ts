/**
 * 🦁 Afyon Ev Lezzetleri — Ev Aşçısı Yasal Belgeler ve İzinler Modülü
 * 
 * Yasal Dayanaklar:
 * 1. 1593 Sayılı Umumi Hıfzıssıhha Kanunu & Hijyen Eğitimi Yönetmeliği (MEB / Halk Eğitim)
 * 2. 193 Sayılı Gelir Vergisi Kanunu Madde 9/10 ve 9/6 (Evde İmal Edilen Malların Satışında Esnaf Muafiyeti)
 */

export type BelgeOnayDurumu =
  | 'beklemede'
  | 'onay_bekliyor'
  | 'onaylandi'
  | 'reddedildi'
  | 'yuklenmedi';

export interface AsciYasalBelgeleri {
  // 1. Hijyen Belgesi
  hijyenBelgesiVarMi: boolean;
  hijyenBeyan?: 'evet' | 'alacagim' | 'hayir_alacagim' | string;
  hijyenBarkodNo?: string;
  hijyenBelgeGorseliUrl?: string;
  hijyenVerilisTarihi?: string;
  hijyenKurum?: string; // Örn: Afyonkarahisar Halk Eğitimi Merkezi
  hijyenOnayDurumu: BelgeOnayDurumu;
  hijyenRedSebebi?: string;

  // 2. Esnaf Vergi Muafiyet Belgesi
  esnafMuafiyetVarMi: boolean;
  muafiyetBeyan?: 'evet' | 'alacagim' | 'hayir_alacagim' | string;
  vergiMuafiyetNo?: string;
  vergiDairesi?: string; // Örn: Afyonkarahisar Kocatepe Vergi Dairesi
  muafiyetBelgeGorseliUrl?: string;
  muafiyetVerilisTarihi?: string;
  muafiyetOnayDurumu: BelgeOnayDurumu;
  muafiyetRedSebebi?: string;

  // 3. Genel Uyumluluk
  sonGuncellemeTarihi: string;
}

export const RESMI_BELGE_REHBERI = {
  hijyen: {
    baslik: 'MEB Onaylı Hijyen Eğitimi Belgesi',
    kanun: '1593 Sayılı Umumi Hıfzıssıhha Kanunu & Hijyen Eğitimi Yönetmeliği',
    nasilAlinir: 'Afyonkarahisar Merkez ve İlçe Halk Eğitimi Merkezlerinden veya e-Yaygın sistemi üzerinden 8 saatlik eğitimi tamamlayarak e-Devlet onaylı barkodlu belgenizi hemen alabilirsiniz.',
    eDevletLink: 'https://www.turkiye.gov.tr/meb-sertifika-bilgileri-sorgulama',
    zorunluMu: true,
  },
  esnafMuafiyeti: {
    baslik: 'Evden Satış Esnaf Vergi Muafiyet Belgesi',
    kanun: '193 Sayılı Gelir Vergisi Kanunu 9. Madde (6 ve 10 Nolu Bentler)',
    nasilAlinir: 'İnteraktif Vergi Dairesi (ivd.gib.gov.tr) veya e-Devlet üzerinden hiçbir harç veya vergi ödemeden "Evde İmal Edilen Malların İnternetten Satışına İlişkin Esnaf Muafiyeti Belgesi" talebinde bulunup anında alabilirsiniz.',
    eDevletLink: 'https://dijital.gib.gov.tr',
    zorunluMu: true,
  },
  ticariIsletme: {
    baslik: 'Vergi Levhası / İşletme & Gıda Kayıt Belgesi',
    kanun: '213 Sayılı VUK (Vergi Levhası) & 5996 Sayılı Gıda İşletme Kayıt / İşyeri Ruhsatı',
    nasilAlinir: 'Dijital Vergi Dairesi (ivd.gib.gov.tr) üzerinden güncel barkodlu Vergi Levhanızı veya İşletme Kayıt / Çalışma Ruhsatınızın fotoğrafını yükleyip vergi numaranızı giriniz.',
    eDevletLink: 'https://dijital.gib.gov.tr',
    zorunluMu: true,
  }
};

export type BelgeBeyanDurumu = 'evet' | 'hayir_alacagim' | '';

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
    belgelerVarMi === false ||
    belgeKayitBeyani === 'alacagim' ||
    belgeKayitBeyani === 'hayir_alacagim'
  ) {
    return 'hayir_alacagim';
  }
  if ((belgeNo && belgeNo.trim() !== '') || (gorselUrl && gorselUrl.trim() !== '')) {
    return 'evet';
  }
  if (belgeKayitBeyani === 'evet') return 'evet';
  if (kullaniciBeyani === 'evet' || kullaniciBeyani === 'hayir_alacagim' || kullaniciBeyani === 'alacagim') {
    return kullaniciBeyani === 'alacagim' ? 'hayir_alacagim' : kullaniciBeyani;
  }
  if (belgelerVarMi === true) return 'evet';
  return '';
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
    seciliBeyan === 'hayir_alacagim' ||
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
  return Boolean(kokOnayFlag && belgeVarMi === true);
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
  if (beyan === 'hayir_alacagim') {
    return {
      rozetMetni: 'Belge Yok (Alacağım)',
      rozetSinifi: 'bg-rose-950/80 text-rose-300 border-rose-700',
      bilgiNotu: `Belge Yok (Alacağım) beyanında bulundunuz. Belgenizi aldıktan sonra ${numaraAdi} bilginizi veya fotoğrafını buraya ekleyip kaydediniz.`,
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
  if (beyan === 'evet') {
    return {
      rozetMetni: 'Var Beyanı — No Girin',
      rozetSinifi: 'bg-amber-950/80 text-amber-300 border-amber-600',
      bilgiNotu: `Kayıtta "Evet, var" beyanında bulundunuz. Doğrulama için ${numaraAdi} bilginizi girip veya fotoğrafını yükleyip kaydediniz.`,
    };
  }
  return {
    rozetMetni: 'Eksik',
    rozetSinifi: 'bg-amber-950/80 text-amber-300 border-amber-700',
    bilgiNotu: '',
  };
}

export const EKSIK_BELGE_HATIRLATMA_ARALIGI_MS = 10 * 24 * 60 * 60 * 1000;

export interface EksikBelgeAnalizi {
  ticariMi: boolean;
  hijyenEksik: boolean;
  ikinciBelgeEksik: boolean;
  eksikBelgeler: string[];
  eksikVarMi: boolean;
  onGunlukUyariGerekliMi: boolean;
  sonHatirlatmaZamaniMs: number | null;
  kalanGun: number;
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
  const rol = mutfakKaydi?.rol || mutfakKaydi?.mutfak_turu || aktifKullanici?.rol || 'ev_mutfagi';
  const ticariMi = rol === 'ticari_restoran';
  const b = mutfakKaydi?.belgeler || {};

  const hijyenBilgiVar = Boolean(
    (typeof b.hijyenBelgeGorseliUrl === 'string' && b.hijyenBelgeGorseliUrl.trim()) ||
      (typeof b.hijyenBarkodNo === 'string' && b.hijyenBarkodNo.trim()) ||
      (typeof b.hijyenNo === 'string' && b.hijyenNo.trim())
  );
  const hijyenOnayli = Boolean(
    mutfakKaydi?.hijyen_onayli_mi === true || b.hijyenOnayDurumu === 'onaylandi'
  );
  const hijyenReddedildi = b.hijyenOnayDurumu === 'reddedildi';
  const hijyenEksik =
    hijyenReddedildi ||
    (!hijyenOnayli &&
      (!hijyenBilgiVar ||
        b.hijyenBelgesiVarMi === false ||
        b.hijyenBeyan === 'alacagim' ||
        b.hijyenBeyan === 'hayir_alacagim'));

  const ikinciBilgiVar = Boolean(
    (typeof b.muafiyetBelgeGorseliUrl === 'string' && b.muafiyetBelgeGorseliUrl.trim()) ||
      (typeof b.vergiLevhasiGorseliUrl === 'string' && b.vergiLevhasiGorseliUrl.trim()) ||
      (typeof b.vergiMuafiyetNo === 'string' && b.vergiMuafiyetNo.trim()) ||
      (typeof b.muafiyetNo === 'string' && b.muafiyetNo.trim())
  );
  const ikinciOnayli = Boolean(
    mutfakKaydi?.esnaf_muafiyet_onayli_mi === true || b.muafiyetOnayDurumu === 'onaylandi'
  );
  const ikinciReddedildi = b.muafiyetOnayDurumu === 'reddedildi';
  const ikinciBelgeEksik =
    ikinciReddedildi ||
    (!ikinciOnayli &&
      (!ikinciBilgiVar ||
        b.esnafMuafiyetVarMi === false ||
        b.muafiyetBeyan === 'alacagim' ||
        b.muafiyetBeyan === 'hayir_alacagim'));

  const eksikBelgeler: string[] = [];
  if (hijyenEksik) eksikBelgeler.push('MEB Hijyen Belgesi');
  if (ikinciBelgeEksik) {
    eksikBelgeler.push(ticariMi ? 'Vergi Levhası / İşletme Belgesi' : 'Esnaf Vergi Muafiyet Belgesi');
  }

  const eksikVarMi = eksikBelgeler.length > 0;
  if (!eksikVarMi) {
    return {
      ticariMi,
      hijyenEksik: false,
      ikinciBelgeEksik: false,
      eksikBelgeler: [],
      eksikVarMi: false,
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
  const onGunlukUyariGerekliMi = gecenMs >= EKSIK_BELGE_HATIRLATMA_ARALIGI_MS;
  const kalanMs = Math.max(0, EKSIK_BELGE_HATIRLATMA_ARALIGI_MS - gecenMs);
  const kalanGun = Math.ceil(kalanMs / (24 * 60 * 60 * 1000));

  return {
    ticariMi,
    hijyenEksik,
    ikinciBelgeEksik,
    eksikBelgeler,
    eksikVarMi: true,
    onGunlukUyariGerekliMi,
    sonHatirlatmaZamaniMs: referansMs,
    kalanGun,
  };
}

