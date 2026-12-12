import {
  collection,
  getDocs,
  getDoc,
  doc,
  setDoc,
  updateDoc,
  addDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  limit,
  WhereFilterOp,
} from 'firebase/firestore';
import { firebaseVeritabani, canliFirebaseAktifMi } from './FirebaseIstemcisi';
import { firestoreHatasiniYonet, IslemTipi } from './FirebaseHataYoneticisi';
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

export const FIRESTORE_CANLI_KOLEKSIYONLAR = new Set<string>([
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

const MARIADB_CANLI_YOKLAMA_MS = 25000;

export function firestoreCanliKoleksiyonMu(koleksiyonAdi: string): boolean {
  return FIRESTORE_CANLI_KOLEKSIYONLAR.has(koleksiyonAdi);
}

function yetkiHatasiMi(hata: unknown): boolean {
  if (!hata) return false;
  const mesaj = hata instanceof Error ? hata.message : String(hata);
  return (
    mesaj.includes('permission') ||
    mesaj.includes('insufficient') ||
    (hata as any)?.code === 'permission-denied'
  );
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
  aralikMs = MARIADB_CANLI_YOKLAMA_MS
): () => void {
  let kapandi = false;
  let devamEdiyor = false;
  let bekleyenYenileme = false;
  let sonImza: string | null = null;

  const sekmeGizliMi = () =>
    typeof document !== 'undefined' &&
    (document.hidden || document.visibilityState === 'hidden');

  const yenile = async () => {
    if (kapandi) return;
    if (sekmeGizliMi()) {
      bekleyenYenileme = true;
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

  void yenile();

  const yazmaAbonelikDurdur = mariadbDegisiklikDinle(koleksiyonAdi, () => {
    void yenile();
  });

  const zamanlayici =
    typeof window !== 'undefined'
      ? window.setInterval(() => {
          if (!sekmeGizliMi()) {
            void yenile();
          }
        }, Math.max(15000, aralikMs))
      : null;

  const gorunurlukDinle = () => {
    if (!sekmeGizliMi()) {
      void yenile();
    }
  };
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', gorunurlukDinle);
  }

  return () => {
    kapandi = true;
    yazmaAbonelikDurdur();
    if (zamanlayici !== null && typeof window !== 'undefined') {
      window.clearInterval(zamanlayici);
    }
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', gorunurlukDinle);
    }
  };
}

export async function koleksiyonGetir<T>(
  koleksiyonAdi: string,
  maxKayit = 300
): Promise<T[]> {
  if (!firestoreCanliKoleksiyonMu(koleksiyonAdi)) {
    return mariadbKoleksiyonGetir<T>(koleksiyonAdi, maxKayit);
  }

  try {
    const kolRef = collection(firebaseVeritabani, koleksiyonAdi);
    const q = query(kolRef, limit(Math.max(1, maxKayit)));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as T));
  } catch (hata) {
    if (yetkiHatasiMi(hata)) {
      firestoreHatasiniYonet(hata, IslemTipi.LIST, koleksiyonAdi);
    }
    console.warn(`Firebase ${koleksiyonAdi} okuma hatası:`, hata);
    return [];
  }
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

  if (!firestoreCanliKoleksiyonMu(koleksiyonAdi)) {
    return mariadbFiltreliSorguCalistir<T>(
      koleksiyonAdi,
      alanAdi,
      operator,
      hazirlanan.deger,
      Math.max(1, maxKayit)
    );
  }

  try {
    const kolRef = collection(firebaseVeritabani, koleksiyonAdi);
    const q = query(
      kolRef,
      where(alanAdi, operator, hazirlanan.deger),
      limit(Math.max(1, maxKayit))
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as T));
  } catch (hata) {
    if (yetkiHatasiMi(hata)) {
      firestoreHatasiniYonet(hata, IslemTipi.LIST, koleksiyonAdi);
    }
    console.warn(`Firebase ${koleksiyonAdi} filtreli okuma hatası:`, hata);
    return [];
  }
}

export function koleksiyonuCanliDinle<T>(
  koleksiyonAdi: string,
  geriCagirim: (veriler: T[]) => void,
  maxKayit = 300
): () => void {
  if (!firestoreCanliKoleksiyonMu(koleksiyonAdi)) {
    return mariadbCanliYoklamaBaslat<T[]>(
      koleksiyonAdi,
      () => mariadbKoleksiyonGetir<T>(koleksiyonAdi, maxKayit),
      geriCagirim
    );
  }

  try {
    const kolRef = collection(firebaseVeritabani, koleksiyonAdi);
    const q = query(kolRef, limit(Math.max(1, maxKayit)));
    return onSnapshot(
      q,
      (snap) => {
        const veriler = snap.docs.map((d) => ({ id: d.id, ...d.data() } as T));
        geriCagirim(veriler);
      },
      (hata) => {
        if (yetkiHatasiMi(hata)) {
          firestoreHatasiniYonet(hata, IslemTipi.GET, koleksiyonAdi);
        }
        console.warn(`Firebase ${koleksiyonAdi} canlı dinleme hatası:`, hata);
      }
    );
  } catch (hata) {
    console.warn(`Firebase ${koleksiyonAdi} başlatma hatası:`, hata);
    return () => {};
  }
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

  if (!firestoreCanliKoleksiyonMu(koleksiyonAdi)) {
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

  try {
    const kolRef = collection(firebaseVeritabani, koleksiyonAdi);
    const q = query(
      kolRef,
      where(alanAdi, operator, hazirlanan.deger),
      limit(Math.max(1, maxKayit))
    );
    return onSnapshot(
      q,
      (snap) => {
        const veriler = snap.docs.map((d) => ({ id: d.id, ...d.data() } as T));
        geriCagirim(veriler);
      },
      (hata) => {
        if (yetkiHatasiMi(hata)) {
          firestoreHatasiniYonet(hata, IslemTipi.LIST, koleksiyonAdi);
        }
        console.warn(`Firebase ${koleksiyonAdi} filtreli canlı dinleme hatası:`, hata);
      }
    );
  } catch (hata) {
    console.warn(`Firebase ${koleksiyonAdi} filtreli dinleme başlatma hatası:`, hata);
    return () => {};
  }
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

  if (!firestoreCanliKoleksiyonMu(koleksiyonAdi)) {
    return mariadbCanliYoklamaBaslat<T | null>(
      koleksiyonAdi,
      () => mariadbBelgeGetir<T>(koleksiyonAdi, belgeId),
      geriCagirim
    );
  }

  try {
    const docRef = doc(firebaseVeritabani, koleksiyonAdi, belgeId);
    return onSnapshot(
      docRef,
      (docSnap) => {
        if (docSnap.exists()) {
          geriCagirim({ id: docSnap.id, ...docSnap.data() } as T);
        } else {
          geriCagirim(null);
        }
      },
      (hata) => {
        if (yetkiHatasiMi(hata)) {
          firestoreHatasiniYonet(hata, IslemTipi.GET, `${koleksiyonAdi}/${belgeId}`);
        }
        console.warn(`Firebase ${koleksiyonAdi}/${belgeId} canlı dinleme hatası:`, hata);
      }
    );
  } catch (hata) {
    console.warn(`Firebase ${koleksiyonAdi}/${belgeId} canlı dinleme başlatma hatası:`, hata);
    return () => {};
  }
}

export async function belgeKaydet(
  koleksiyonAdi: string,
  belgeId: string,
  veri: any
): Promise<boolean> {
  const temizVeri = tanimsizAlanlariTemizle(veri);
  if (!firestoreCanliKoleksiyonMu(koleksiyonAdi)) {
    return mariadbBelgeKaydet(koleksiyonAdi, belgeId, temizVeri, true);
  }

  try {
    const docRef = doc(firebaseVeritabani, koleksiyonAdi, belgeId);
    await setDoc(docRef, temizVeri, { merge: true });
    return true;
  } catch (hata) {
    if (yetkiHatasiMi(hata)) {
      firestoreHatasiniYonet(hata, IslemTipi.WRITE, `${koleksiyonAdi}/${belgeId}`);
    }
    console.error(`Firebase ${koleksiyonAdi} yazma hatası:`, hata);
    return false;
  }
}

export async function belgeGuncelle(
  koleksiyonAdi: string,
  belgeId: string,
  veri: any
): Promise<boolean> {
  const temizVeri = tanimsizAlanlariTemizle(veri);
  if (!firestoreCanliKoleksiyonMu(koleksiyonAdi)) {
    return mariadbBelgeKaydet(koleksiyonAdi, belgeId, temizVeri, true);
  }

  try {
    const docRef = doc(firebaseVeritabani, koleksiyonAdi, belgeId);
    await updateDoc(docRef, temizVeri);
    return true;
  } catch (hata) {
    if (yetkiHatasiMi(hata)) {
      firestoreHatasiniYonet(hata, IslemTipi.UPDATE, `${koleksiyonAdi}/${belgeId}`);
    }
    console.error(`Firebase ${koleksiyonAdi} güncelleme hatası:`, hata);
    return false;
  }
}

export async function belgeGetir<T>(
  koleksiyonAdi: string,
  belgeId: string
): Promise<T | null> {
  if (!firestoreCanliKoleksiyonMu(koleksiyonAdi)) {
    return mariadbBelgeGetir<T>(koleksiyonAdi, belgeId);
  }

  try {
    const docRef = doc(firebaseVeritabani, koleksiyonAdi, belgeId);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as T;
    }
    return null;
  } catch (hata) {
    if (yetkiHatasiMi(hata)) {
      firestoreHatasiniYonet(hata, IslemTipi.GET, `${koleksiyonAdi}/${belgeId}`);
    }
    console.warn(`Firebase ${koleksiyonAdi}/${belgeId} okuma hatası:`, hata);
    return null;
  }
}

export async function belgeSil(koleksiyonAdi: string, belgeId: string): Promise<boolean> {
  if (!firestoreCanliKoleksiyonMu(koleksiyonAdi)) {
    return mariadbBelgeSil(koleksiyonAdi, belgeId);
  }

  try {
    const docRef = doc(firebaseVeritabani, koleksiyonAdi, belgeId);
    await deleteDoc(docRef);
    return true;
  } catch (hata) {
    if (yetkiHatasiMi(hata)) {
      firestoreHatasiniYonet(hata, IslemTipi.DELETE, `${koleksiyonAdi}/${belgeId}`);
    }
    console.error(`Firebase ${koleksiyonAdi} silme hatası:`, hata);
    return false;
  }
}

export async function belgeEkle(koleksiyonAdi: string, veri: any): Promise<string | null> {
  const temizVeri = tanimsizAlanlariTemizle(veri);
  if (!firestoreCanliKoleksiyonMu(koleksiyonAdi)) {
    return mariadbBelgeEkle(koleksiyonAdi, temizVeri);
  }

  try {
    const kolRef = collection(firebaseVeritabani, koleksiyonAdi);
    const docRef = await addDoc(kolRef, temizVeri);
    return docRef.id;
  } catch (hata) {
    if (yetkiHatasiMi(hata)) {
      firestoreHatasiniYonet(hata, IslemTipi.CREATE, koleksiyonAdi);
    }
    console.error(`Firebase ${koleksiyonAdi} ekleme hatası:`, hata);
    return null;
  }
}
