import { canliFirebaseAktifMi } from './FirebaseIstemcisi';
import {
  mariadbBelgeEkle,
  mariadbBelgeGetir,
  mariadbBelgeKaydet,
  mariadbBelgeSil,
  mariadbDegisiklikDinle,
  mariadbKoleksiyonGetir,
  mariadbSorgula,
} from './MariaDBApiServisi';

export { canliFirebaseAktifMi };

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

// %100 MariaDB (php_api) modu: hiçbir koleksiyon Firestore'a yönlendirilmez
export const FIRESTORE_CANLI_KOLEKSIYONLAR = new Set<string>();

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

const CANLI_KRITIK_YOKLAMA_MS = 3000;
const STANDART_YOKLAMA_MS = 5000;

export function firestoreCanliKoleksiyonMu(_koleksiyonAdi: string): boolean {
  return false;
}

function koleksiyonYoklamaAraligiGetir(koleksiyonAdi: string): number {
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

function mariadbCanliYoklamaBaslat<T>(
  koleksiyonAdi: string,
  veriCek: () => Promise<T>,
  geriCagirim: (veri: T) => void,
  aralikMs = koleksiyonYoklamaAraligiGetir(koleksiyonAdi)
): () => void {
  let kapandi = false;
  let devamEdiyor = false;
  let bekleyenYenileme = false;
  let sonImza: string | null = null;
  let zamanlayiciId: number | null = null;

  const guvenliAralik = Math.max(5000, Math.min(10000, aralikMs));

  const sekmeGizliMi = () =>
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
      if (kapandi) return;
      const yeniImza = JSON.stringify(sonuc);
      if (sonImza === null || yeniImza !== sonImza) {
        sonImza = yeniImza;
        geriCagirim(sonuc);
      }
    } catch (hata) {
      console.warn(`MariaDB ${koleksiyonAdi} canlı yenileme hatası:`, hata);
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

  const gorunurlukDinle = () => {
    if (sekmeGizliMi()) {
      zamanlayiciDurdur();
    } else {
      zamanlayiciBaslat();
      void yenile();
    }
  };
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', gorunurlukDinle);
  }

  return () => {
    kapandi = true;
    yazmaAbonelikDurdur();
    zamanlayiciDurdur();
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', gorunurlukDinle);
    }
  };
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
  return mariadbBelgeEkle(koleksiyonAdi, temizVeri);
}
