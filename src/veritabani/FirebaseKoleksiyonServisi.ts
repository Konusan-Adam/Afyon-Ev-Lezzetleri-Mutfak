import { canliFirebaseAktifMi } from './FirebaseIstemcisi';
import {
  mariadbAktifSiparislerGetir,
  mariadbBelgeEkle,
  mariadbBelgeGetir,
  mariadbBelgeKaydet,
  mariadbBelgeSil,
  mariadbDegisiklikDinle,
  mariadbKoleksiyonGetir,
  mariadbSiparisOlusturAtomik,
  mariadbSorgula,
} from './MariaDBApiServisi';

export { canliFirebaseAktifMi, mariadbSiparisOlusturAtomik };

export type WhereFilterOp =
  | '<'
  | '<='
  | '=='
  | '!='
  | '>='
  | '>'
  | 'array-contains'
  | 'in'
  | 'not-in'
  | 'array-contains-any';

const CANLI_KRITIK_KOLEKSIYONLAR = new Set<string>([
  'siparisler',
  'sube_siparisleri',
  'kacirilan_siparisler',
  'kurye_konumlari',
  'ortak_sepetler',
  'ortak_sepet_elemanlari',
  'ortak_sepet_katilimcilari',
  'sepet_elemanlari',
  'patron_bildirimleri',
  'canli_trafik',
]);

// Aktif sipariş ve bildirim koleksiyonları sekme arka plandayken de yoklamayı sürdürür (document.hidden / sekmeGizliMi engeli yok)
const ARKA_PLANDA_AKTIF_KOLEKSIYONLAR = new Set<string>([
  'siparisler',
  'sube_siparisleri',
  'kacirilan_siparisler',
  'patron_bildirimleri',
]);

const IMLECLI_AKTIF_KOLEKSIYONLAR = new Set<string>([
  'siparisler',
  'sube_siparisleri',
  'patron_bildirimleri',
]);

const CANLI_IMLECLI_YOKLAMA_MS = 1000;
const CANLI_KRITIK_YOKLAMA_MS = 3000;
const STANDART_YOKLAMA_MS = 5000;

function koleksiyonYoklamaAraligiGetir(koleksiyonAdi: string): number {
  if (IMLECLI_AKTIF_KOLEKSIYONLAR.has(koleksiyonAdi)) {
    return CANLI_IMLECLI_YOKLAMA_MS;
  }
  return CANLI_KRITIK_KOLEKSIYONLAR.has(koleksiyonAdi)
    ? CANLI_KRITIK_YOKLAMA_MS
    : STANDART_YOKLAMA_MS;
}

function tanimsizAlanlariTemizle(obj: any): any {
  if (obj === null || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(tanimsizAlanlariTemizle);
  const sonuc: any = {};
  for (const anahtar of Object.keys(obj)) {
    const deger = obj[anahtar];
    if (deger !== undefined) {
      sonuc[anahtar] = tanimsizAlanlariTemizle(deger);
    }
  }
  return sonuc;
}

function filtreDegeriHazirla(
  operator: WhereFilterOp,
  deger: unknown
): { gecerli: boolean; deger: unknown } {
  if (operator === 'in' || operator === 'array-contains-any' || operator === 'not-in') {
    if (!Array.isArray(deger)) return { gecerli: false, deger: [] };
    const temizListe = Array.from(
      new Set(deger.filter((x) => x !== undefined && x !== null && String(x).trim() !== ''))
    );
    if (temizListe.length === 0) return { gecerli: false, deger: [] };
    return { gecerli: true, deger: temizListe.slice(0, 30) };
  }
  if (deger === undefined || deger === null) return { gecerli: false, deger: null };
  return { gecerli: true, deger };
}

function istemciTarafindaFiltrele<T>(
  liste: T[],
  alanAdi: string,
  operator: WhereFilterOp,
  deger: unknown
): T[] {
  return liste.filter((kayit: any) => {
    const alanDegeri = kayit?.[alanAdi];
    if (operator === '==') return alanDegeri === deger;
    if (operator === '!=') return alanDegeri !== deger;
    if (operator === 'in' && Array.isArray(deger)) return deger.includes(alanDegeri);
    if (operator === 'not-in' && Array.isArray(deger)) return !deger.includes(alanDegeri);
    if (operator === 'array-contains' && Array.isArray(alanDegeri)) {
      return alanDegeri.includes(deger);
    }
    if (operator === 'array-contains-any' && Array.isArray(alanDegeri) && Array.isArray(deger)) {
      return deger.some((v) => alanDegeri.includes(v));
    }
    if (operator === '>' && alanDegeri !== undefined) return alanDegeri > (deger as any);
    if (operator === '>=') return alanDegeri !== undefined && alanDegeri >= (deger as any);
    if (operator === '<' && alanDegeri !== undefined) return alanDegeri < (deger as any);
    if (operator === '<=' && alanDegeri !== undefined) return alanDegeri <= (deger as any);
    return true;
  });
}

async function mariadbFiltreliSorguCalistir<T>(
  koleksiyonAdi: string,
  alanAdi: string,
  operator: WhereFilterOp,
  hazirDeger: unknown,
  maxKayit: number
): Promise<T[]> {
  if (alanAdi === '__name__' || alanAdi === 'id') {
    const idListesi = Array.isArray(hazirDeger)
      ? hazirDeger.map((v) => String(v))
      : [String(hazirDeger)];
    return mariadbSorgula<T>(koleksiyonAdi, {
      belge_idleri: idListesi,
      maks: maxKayit,
    });
  }

  if (operator === '==') {
    return mariadbSorgula<T>(koleksiyonAdi, {
      alan: alanAdi,
      deger: hazirDeger,
      maks: maxKayit,
    });
  }

  if (operator === 'in' && Array.isArray(hazirDeger)) {
    return mariadbSorgula<T>(koleksiyonAdi, {
      alan: alanAdi,
      degerler: hazirDeger,
      maks: maxKayit,
    });
  }

  const tumu = await mariadbKoleksiyonGetir<T>(koleksiyonAdi, Math.max(maxKayit, 300));
  return istemciTarafindaFiltrele(tumu, alanAdi, operator, hazirDeger).slice(0, maxKayit);
}

const YOKLAMA_DEGISIKLIK_YOK = Symbol('yoklama_degisiklik_yok');

function mariadbCanliYoklamaBaslat<T>(
  koleksiyonAdi: string,
  veriCek: () => Promise<T | typeof YOKLAMA_DEGISIKLIK_YOK>,
  geriCagirim: (veri: T) => void,
  secenekler?: { aralikMs?: number; arkaPlandaDurdur?: boolean }
): () => void {
  let kapandi = false;
  let devamEdiyor = false;
  let bekleyenYenileme = false;
  let sonImza: string | null = null;
  let zamanlayiciId: number | null = null;

  const arkaPlandaDurdur =
    secenekler?.arkaPlandaDurdur ?? !ARKA_PLANDA_AKTIF_KOLEKSIYONLAR.has(koleksiyonAdi);
  const hedeflenenAralik = secenekler?.aralikMs ?? koleksiyonYoklamaAraligiGetir(koleksiyonAdi);
  const guvenliAralik = Math.max(1000, Math.min(10000, hedeflenenAralik));

  const sekmeGizliMi = () =>
    arkaPlandaDurdur &&
    typeof document !== 'undefined' &&
    (document.hidden || document.visibilityState === 'hidden');

  const zamanlayiciDurdur = () => {
    if (zamanlayiciId !== null && typeof window !== 'undefined') {
      window.clearInterval(zamanlayiciId);
      zamanlayiciId = null;
    }
  };

  const yenile = async () => {
    if (kapandi) return;
    if (sekmeGizliMi()) {
      bekleyenYenileme = true;
      zamanlayiciDurdur();
      return;
    }
    if (devamEdiyor) {
      bekleyenYenileme = true;
      return;
    }
    devamEdiyor = true;
    bekleyenYenileme = false;
    try {
      const sonuc = await veriCek();
      if (kapandi || sonuc === YOKLAMA_DEGISIKLIK_YOK) return;
      const yeniImza = JSON.stringify(sonuc);
      if (sonImza === null || yeniImza !== sonImza) {
        sonImza = yeniImza;
        geriCagirim(sonuc);
      }
    } catch (hata) {
      console.warn(`MySQL ${koleksiyonAdi} canlı yenileme hatası:`, hata);
    } finally {
      devamEdiyor = false;
      if (bekleyenYenileme && !kapandi && !sekmeGizliMi()) {
        bekleyenYenileme = false;
        void yenile();
      }
    }
  };

  const zamanlayiciBaslat = () => {
    if (kapandi || typeof window === 'undefined' || zamanlayiciId !== null || sekmeGizliMi()) {
      return;
    }
    zamanlayiciId = window.setInterval(() => {
      if (sekmeGizliMi()) {
        zamanlayiciDurdur();
        return;
      }
      void yenile();
    }, guvenliAralik);
  };

  if (!sekmeGizliMi()) {
    void yenile();
    zamanlayiciBaslat();
  }

  const yazmaAbonelikDurdur = mariadbDegisiklikDinle(koleksiyonAdi, () => {
    if (!sekmeGizliMi()) {
      void yenile();
    } else {
      bekleyenYenileme = true;
    }
  });

  const fcmTetikDinle = () => {
    if (!ARKA_PLANDA_AKTIF_KOLEKSIYONLAR.has(koleksiyonAdi)) return;
    void yenile();
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('afyon_fcm_bildirim_geldi', fcmTetikDinle);
  }

  const gorunurlukDinle = () => {
    if (sekmeGizliMi()) {
      zamanlayiciDurdur();
    } else {
      zamanlayiciBaslat();
      void yenile();
    }
  };
  if (typeof document !== 'undefined' && arkaPlandaDurdur) {
    document.addEventListener('visibilitychange', gorunurlukDinle);
  }

  return () => {
    kapandi = true;
    yazmaAbonelikDurdur();
    zamanlayiciDurdur();
    if (typeof window !== 'undefined') {
      window.removeEventListener('afyon_fcm_bildirim_geldi', fcmTetikDinle);
    }
    if (typeof document !== 'undefined' && arkaPlandaDurdur) {
      document.removeEventListener('visibilitychange', gorunurlukDinle);
    }
  };
}

export async function aktifSiparisleriGetir<T = any>(secenek?: {
  koleksiyon?: string;
  mutfakIdleri?: string[];
  kuryeId?: string;
  subeId?: string;
  maks?: number;
}): Promise<T[]> {
  const sonuc = await mariadbAktifSiparislerGetir<T>({
    koleksiyon: secenek?.koleksiyon || 'siparisler',
    mutfakIdleri: secenek?.mutfakIdleri,
    kuryeId: secenek?.kuryeId,
    subeId: secenek?.subeId,
    maks: secenek?.maks ?? 500,
  });
  return sonuc.veriler;
}

export function aktifSiparisleriCanliDinle<T = any>(
  secenek: {
    koleksiyon?: string;
    mutfakIdleri?: string[];
    kuryeId?: string;
    subeId?: string;
    maks?: number;
  },
  geriCagirim: (veriler: T[]) => void
): () => void {
  const hedefKoleksiyon = secenek?.koleksiyon || 'siparisler';
  const siparisHaritasi = new Map<string, T>();
  let sonZaman: string | undefined = undefined;
  let ilkYuklemeTamamlandi = false;

  return mariadbCanliYoklamaBaslat<T[]>(
    hedefKoleksiyon,
    async () => {
      const sonuc = await mariadbAktifSiparislerGetir<T>({
        koleksiyon: hedefKoleksiyon,
        mutfakIdleri: secenek?.mutfakIdleri,
        kuryeId: secenek?.kuryeId,
        subeId: secenek?.subeId,
        sonZaman,
        maks: secenek?.maks ?? 500,
      });

      if (sonuc.sonZaman && String(sonuc.sonZaman).trim() !== '') {
        sonZaman = String(sonuc.sonZaman).trim();
      } else if (sonuc.veriler.length > 0) {
        let enYeni = sonZaman || '';
        sonuc.veriler.forEach((kayit: any) => {
          const aday = String(kayit?.guncellenme_zamani || kayit?.olusturma_tarihi || '');
          if (aday && (!enYeni || aday > enYeni)) {
            enYeni = aday;
          }
        });
        if (enYeni) sonZaman = enYeni;
      }

      if (ilkYuklemeTamamlandi && sonuc.degisiklikYok) {
        return YOKLAMA_DEGISIKLIK_YOK;
      }

      if (!ilkYuklemeTamamlandi || sonuc.tamListe) {
        siparisHaritasi.clear();
        sonuc.veriler.forEach((kayit: any) => {
          const id = String(kayit?.id || kayit?.belge_id || kayit?.kimlik || '');
          if (id) siparisHaritasi.set(id, kayit);
        });
      } else if (!sonuc.degisiklikYok && sonuc.veriler.length > 0) {
        sonuc.veriler.forEach((kayit: any) => {
          const id = String(kayit?.id || kayit?.belge_id || kayit?.kimlik || '');
          if (id) siparisHaritasi.set(id, kayit);
        });
      }

      ilkYuklemeTamamlandi = true;
      return Array.from(siparisHaritasi.values());
    },
    geriCagirim,
    { aralikMs: CANLI_IMLECLI_YOKLAMA_MS, arkaPlandaDurdur: false }
  );
}

export async function koleksiyonGetir<T>(
  koleksiyonAdi: string,
  maxKayit = 300
): Promise<T[]> {
  return mariadbKoleksiyonGetir<T>(koleksiyonAdi, Math.max(1, maxKayit));
}

export async function koleksiyonFiltreliGetir<T>(
  koleksiyonAdi: string,
  alanAdi: string,
  operator: WhereFilterOp,
  deger: unknown,
  maxKayit = 200
): Promise<T[]> {
  const hazirlanan = filtreDegeriHazirla(operator, deger);
  if (!hazirlanan.gecerli) return [];

  return mariadbFiltreliSorguCalistir<T>(
    koleksiyonAdi,
    alanAdi,
    operator,
    hazirlanan.deger,
    Math.max(1, maxKayit)
  );
}

export function koleksiyonuCanliDinle<T>(
  koleksiyonAdi: string,
  geriCagirim: (veriler: T[]) => void,
  maxKayit = 300
): () => void {
  if (IMLECLI_AKTIF_KOLEKSIYONLAR.has(koleksiyonAdi)) {
    return aktifSiparisleriCanliDinle<T>(
      { koleksiyon: koleksiyonAdi, maks: Math.max(1, maxKayit) },
      geriCagirim
    );
  }

  return mariadbCanliYoklamaBaslat<T[]>(
    koleksiyonAdi,
    () => mariadbKoleksiyonGetir<T>(koleksiyonAdi, Math.max(1, maxKayit)),
    geriCagirim
  );
}

export function koleksiyonFiltreliCanliDinle<T>(
  koleksiyonAdi: string,
  alanAdi: string,
  operator: WhereFilterOp,
  deger: unknown,
  geriCagirim: (veriler: T[]) => void,
  maxKayit = 200
): () => void {
  const hazirlanan = filtreDegeriHazirla(operator, deger);
  if (!hazirlanan.gecerli) {
    geriCagirim([]);
    return () => {};
  }

  if (IMLECLI_AKTIF_KOLEKSIYONLAR.has(koleksiyonAdi)) {
    const mutfakIdleri =
      (alanAdi === 'mutfak_id' || alanAdi === 'mutfakId') &&
      (operator === '==' || operator === 'in')
        ? (Array.isArray(hazirlanan.deger)
            ? hazirlanan.deger.map(String)
            : [String(hazirlanan.deger)])
        : undefined;
    const kuryeId =
      alanAdi === 'kurye_id' && operator === '==' ? String(hazirlanan.deger) : undefined;
    const subeId =
      alanAdi === 'sube_id' && operator === '==' ? String(hazirlanan.deger) : undefined;

    return aktifSiparisleriCanliDinle<T>(
      {
        koleksiyon: koleksiyonAdi,
        mutfakIdleri,
        kuryeId,
        subeId,
        maks: Math.max(1, maxKayit),
      },
      (liste) => {
        if (mutfakIdleri || kuryeId || subeId) {
          geriCagirim(liste);
          return;
        }
        geriCagirim(
          istemciTarafindaFiltrele(liste, alanAdi, operator, hazirlanan.deger).slice(0, maxKayit)
        );
      }
    );
  }

  return mariadbCanliYoklamaBaslat<T[]>(
    koleksiyonAdi,
    () =>
      mariadbFiltreliSorguCalistir<T>(
        koleksiyonAdi,
        alanAdi,
        operator,
        hazirlanan.deger,
        Math.max(1, maxKayit)
      ),
    geriCagirim
  );
}

export function belgeCanliDinle<T>(
  koleksiyonAdi: string,
  belgeId: string,
  geriCagirim: (veri: T | null) => void
): () => void {
  if (!belgeId) {
    geriCagirim(null);
    return () => {};
  }

  return mariadbCanliYoklamaBaslat<T | null>(
    koleksiyonAdi,
    () => mariadbBelgeGetir<T>(koleksiyonAdi, belgeId),
    geriCagirim
  );
}

export async function belgeKaydet(
  koleksiyonAdi: string,
  belgeId: string,
  veri: any
): Promise<boolean> {
  const temizVeri = tanimsizAlanlariTemizle(veri);
  return mariadbBelgeKaydet(koleksiyonAdi, belgeId, temizVeri, true);
}

export async function belgeGuncelle(
  koleksiyonAdi: string,
  belgeId: string,
  veri: any
): Promise<boolean> {
  const temizVeri = tanimsizAlanlariTemizle(veri);
  return mariadbBelgeKaydet(koleksiyonAdi, belgeId, temizVeri, true);
}

export async function belgeGetir<T>(
  koleksiyonAdi: string,
  belgeId: string
): Promise<T | null> {
  return mariadbBelgeGetir<T>(koleksiyonAdi, belgeId);
}

export async function belgeSil(koleksiyonAdi: string, belgeId: string): Promise<boolean> {
  return mariadbBelgeSil(koleksiyonAdi, belgeId);
}

export async function belgeEkle(koleksiyonAdi: string, veri: any): Promise<string | null> {
  const temizVeri = tanimsizAlanlariTemizle(veri);
  if (koleksiyonAdi === 'siparisler') {
    const atomik = await mariadbSiparisOlusturAtomik(temizVeri);
    return atomik.basarili ? atomik.id || null : null;
  }
  return mariadbBelgeEkle(koleksiyonAdi, temizVeri);
}
