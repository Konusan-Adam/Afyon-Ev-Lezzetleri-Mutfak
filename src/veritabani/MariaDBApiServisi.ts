const VARSAYILAN_MARIADB_API_URL = 'https://api.afyonevlezzetleri.com.tr/api.php';

export const MARIADB_API_URL: string = (() => {
  const ozelUrl = (import.meta as any).env?.VITE_MARIADB_API_URL;
  if (typeof ozelUrl === 'string' && ozelUrl.trim()) {
    return ozelUrl.trim().replace(/\/+$/, '');
  }
  return VARSAYILAN_MARIADB_API_URL;
})();

export interface SubeStokKalem {
  urunId: string;
  adet: number;
}

export interface ApiSonuc<T = any> {
  durum: 'basarili' | 'hata' | string;
  veri?: T | null;
  veriler?: T[];
  id?: string;
  mesaj?: string;
}

const koleksiyonDinleyicileri = new Map<string, Set<() => void>>();

export function mariadbDegisiklikDinle(
  koleksiyonAdi: string,
  yenileCallback: () => void
): () => void {
  let set = koleksiyonDinleyicileri.get(koleksiyonAdi);
  if (!set) {
    set = new Set();
    koleksiyonDinleyicileri.set(koleksiyonAdi, set);
  }
  set.add(yenileCallback);
  return () => {
    const mevcut = koleksiyonDinleyicileri.get(koleksiyonAdi);
    if (mevcut) {
      mevcut.delete(yenileCallback);
      if (mevcut.size === 0) {
        koleksiyonDinleyicileri.delete(koleksiyonAdi);
      }
    }
  };
}

export function mariadbDegisiklikBildir(koleksiyonAdi: string): void {
  const set = koleksiyonDinleyicileri.get(koleksiyonAdi);
  if (!set || set.size === 0) return;
  set.forEach((cb) => {
    try {
      cb();
    } catch {}
  });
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

function belgeNormalizeEt<T>(kayit: any): T {
  if (!kayit || typeof kayit !== 'object') return kayit as T;
  const cozulmusId = kayit.id ?? kayit.belge_id ?? kayit.kimlik;
  if (cozulmusId !== undefined && cozulmusId !== null && String(cozulmusId).trim() !== '') {
    return { ...kayit, id: String(cozulmusId) } as T;
  }
  return kayit as T;
}

function zamanAsimiSinyali(ms = 12000): AbortSignal | undefined {
  if (typeof AbortSignal !== 'undefined' && 'timeout' in AbortSignal) {
    return (AbortSignal as any).timeout(ms);
  }
  return undefined;
}

const VARSAYILAN_PHP_API_ANAHTARI = '5v2rJMA9-afyonevlezzetleri-5v2rJMA9';

export const PHP_API_ANAHTARI: string = (() => {
  const ozelAnahtar =
    (import.meta as any).env?.PHP_API_GIZLI_ANAHTARI ||
    (import.meta as any).env?.VITE_PHP_API_GIZLI_ANAHTARI;
  if (typeof ozelAnahtar === 'string' && ozelAnahtar.trim()) {
    return ozelAnahtar.trim();
  }
  return VARSAYILAN_PHP_API_ANAHTARI;
})();

async function getIstegi<T = any>(params: Record<string, string | number>): Promise<ApiSonuc<T> | null> {
  const arama = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    arama.set(k, String(v));
  });
  const url = `${MARIADB_API_URL}?${arama.toString()}`;
  const yanit = await fetch(url, {
    method: 'GET',
    headers: {
      'X-Api-Key': PHP_API_ANAHTARI,
    },
    signal: zamanAsimiSinyali(12000),
  });
  if (!yanit.ok) {
    throw new Error(`MariaDB API GET hatası (${yanit.status})`);
  }
  return (await yanit.json()) as ApiSonuc<T>;
}

async function postIstegi<T = any>(
  islem: string,
  govde: Record<string, unknown>
): Promise<ApiSonuc<T> | null> {
  const url = `${MARIADB_API_URL}?islem=${encodeURIComponent(islem)}`;
  const yanit = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Api-Key': PHP_API_ANAHTARI,
    },
    body: JSON.stringify(tanimsizAlanlariTemizle(govde)),
    signal: zamanAsimiSinyali(12000),
  });
  if (!yanit.ok) {
    throw new Error(`MariaDB API POST (${islem}) hatası (${yanit.status})`);
  }
  return (await yanit.json()) as ApiSonuc<T>;
}

export async function mariadbSaglikKontrolu(): Promise<boolean> {
  try {
    const sonuc = await getIstegi({ islem: 'saglik' });
    return sonuc?.durum === 'basarili';
  } catch {
    return false;
  }
}

export async function mariadbKoleksiyonGetir<T>(
  koleksiyon: string,
  maks = 300
): Promise<T[]> {
  try {
    const sonuc = await getIstegi<T>({
      islem: 'koleksiyon_getir',
      koleksiyon,
      maks: Math.max(1, maks),
    });
    if (sonuc?.durum === 'basarili' && Array.isArray(sonuc.veriler)) {
      return sonuc.veriler.map((k) => belgeNormalizeEt<T>(k));
    }
    return [];
  } catch (hata) {
    console.warn(`MariaDB ${koleksiyon} okuma hatası:`, hata);
    return [];
  }
}

export async function mariadbBelgeGetir<T>(
  koleksiyon: string,
  belgeId: string
): Promise<T | null> {
  if (!belgeId) return null;
  try {
    const sonuc = await getIstegi<T>({
      islem: 'belge_getir',
      koleksiyon,
      belge_id: belgeId,
    });
    if (sonuc?.durum === 'basarili' && sonuc.veri) {
      return belgeNormalizeEt<T>({ id: belgeId, ...sonuc.veri });
    }
    return null;
  } catch (hata) {
    console.warn(`MariaDB ${koleksiyon}/${belgeId} okuma hatası:`, hata);
    return null;
  }
}

export async function mariadbSorgula<T>(
  koleksiyon: string,
  secenek: {
    alan?: string;
    deger?: unknown;
    degerler?: unknown[];
    belge_idleri?: string[];
    maks?: number;
  }
): Promise<T[]> {
  try {
    const govde: Record<string, unknown> = {
      koleksiyon,
      maks: Math.max(1, secenek.maks ?? 200),
    };

    if (Array.isArray(secenek.belge_idleri)) {
      if (secenek.belge_idleri.length === 0) return [];
      govde.belge_idleri = secenek.belge_idleri;
    } else if (Array.isArray(secenek.degerler)) {
      if (secenek.degerler.length === 0) return [];
      govde.alan = secenek.alan;
      govde.degerler = secenek.degerler;
    } else if (secenek.alan) {
      govde.alan = secenek.alan;
      govde.deger = secenek.deger;
    }

    const sonuc = await postIstegi<T>('sorgula', govde);
    if (sonuc?.durum === 'basarili' && Array.isArray(sonuc.veriler)) {
      return sonuc.veriler.map((k) => belgeNormalizeEt<T>(k));
    }
    return [];
  } catch (hata) {
    console.warn(`MariaDB ${koleksiyon} sorgula hatası:`, hata);
    return [];
  }
}

export async function mariadbBelgeKaydet(
  koleksiyon: string,
  belgeId: string,
  veri: any,
  merge = true
): Promise<boolean> {
  if (!belgeId) return false;
  try {
    const temizVeri = tanimsizAlanlariTemizle({ ...veri, id: veri?.id || belgeId });
    const sonuc = await postIstegi('belge_kaydet', {
      koleksiyon,
      belge_id: belgeId,
      veri: temizVeri,
      merge,
    });
    if (sonuc?.durum === 'basarili') {
      mariadbDegisiklikBildir(koleksiyon);
      return true;
    }
    console.warn(`MariaDB ${koleksiyon}/${belgeId} kaydetme başarısız:`, sonuc?.mesaj || sonuc);
    return false;
  } catch (hata) {
    console.error(`MariaDB ${koleksiyon}/${belgeId} yazma hatası:`, hata);
    return false;
  }
}

export async function mariadbBelgeEkle(
  koleksiyon: string,
  veri: any
): Promise<string | null> {
  try {
    const temizVeri = tanimsizAlanlariTemizle(veri);
    const sonuc = await postIstegi('belge_ekle', {
      koleksiyon,
      veri: temizVeri,
    });
    if (sonuc?.durum === 'basarili' && sonuc.id) {
      mariadbDegisiklikBildir(koleksiyon);
      return String(sonuc.id);
    }
    return null;
  } catch (hata) {
    console.error(`MariaDB ${koleksiyon} ekleme hatası:`, hata);
    return null;
  }
}

export async function mariadbBelgeSil(
  koleksiyon: string,
  belgeId: string
): Promise<boolean> {
  if (!belgeId) return false;
  try {
    const sonuc = await postIstegi('belge_sil', {
      koleksiyon,
      belge_id: belgeId,
    });
    if (sonuc?.durum === 'basarili') {
      mariadbDegisiklikBildir(koleksiyon);
      return true;
    }
    return false;
  } catch (hata) {
    console.error(`MariaDB ${koleksiyon}/${belgeId} silme hatası:`, hata);
    return false;
  }
}

export async function mariadbSubeStokDus(
  kalemler: SubeStokKalem[]
): Promise<{ basarili: boolean; mesaj?: string }> {
  try {
    const sonuc = await postIstegi('sube_stok_dus', {
      koleksiyon: 'sube_stoklari',
      kalemler,
    });
    if (sonuc?.durum === 'basarili') {
      mariadbDegisiklikBildir('sube_stoklari');
      return { basarili: true };
    }
    return { basarili: false, mesaj: sonuc?.mesaj || 'Şube stok düşümü başarısız.' };
  } catch (hata: any) {
    return { basarili: false, mesaj: hata?.message || 'Şube stok düşümü hatası.' };
  }
}

export async function mariadbSubeStokIade(
  kalemler: SubeStokKalem[]
): Promise<{ basarili: boolean; mesaj?: string }> {
  try {
    const sonuc = await postIstegi('sube_stok_iade', {
      koleksiyon: 'sube_stoklari',
      kalemler,
    });
    if (sonuc?.durum === 'basarili') {
      mariadbDegisiklikBildir('sube_stoklari');
      return { basarili: true };
    }
    return { basarili: false, mesaj: sonuc?.mesaj || 'Şube stok iadesi başarısız.' };
  } catch (hata: any) {
    return { basarili: false, mesaj: hata?.message || 'Şube stok iadesi hatası.' };
  }
}

export async function mariadbTopluAktar(
  koleksiyon: string,
  belgeler: Array<Record<string, any> & { id: string }>
): Promise<boolean> {
  if (!Array.isArray(belgeler) || belgeler.length === 0) return true;
  try {
    const duzBelgeler = belgeler.map((b) => {
      const kopya = tanimsizAlanlariTemizle(b);
      if (kopya && typeof kopya === 'object' && 'veri' in kopya && Object.keys(kopya).length <= 2) {
        return { id: String(kopya.id), ...(kopya.veri || {}) };
      }
      return { ...kopya, id: String(kopya.id) };
    });
    const sonuc = await postIstegi('toplu_aktar', {
      koleksiyon,
      belgeler: duzBelgeler,
    });
    if (sonuc?.durum === 'basarili') {
      mariadbDegisiklikBildir(koleksiyon);
      return true;
    }
    return false;
  } catch (hata) {
    console.error(`MariaDB ${koleksiyon} toplu aktarım hatası:`, hata);
    return false;
  }
}
