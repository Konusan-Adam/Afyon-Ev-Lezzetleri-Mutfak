import {
  SistemBildirimOkumaTipi,
  SistemBildirimiTipi,
  TopluSiparisKalemTipi,
  TopluSiparisPayDurumu,
  TopluSiparisPayiTipi,
  TopluSiparisTalebiTipi,
} from './VeriTipleri';
import {
  gercekOlcuBirimiSec,
  gercekUrunAdiSec,
  hamAciklamaAyikla,
  hamSiparisNotuAyikla,
  kalemleriGuvenliAyikla,
} from '@/src/MalzemeCekmeceleri/Mutfak/topluDetayYardimcisi';

const VARSAYILAN_MARIADB_API_URL = 'https://api.afyonevlezzetleri.com.tr/api.php';

export const MARIADB_API_URL: string = (() => {
  const ozelUrl = (import.meta as any).env?.VITE_MARIADB_API_URL;
  if (typeof ozelUrl === 'string' && ozelUrl.trim()) {
    return ozelUrl.trim().replace(/\/+$/, '');
  }
  return VARSAYILAN_MARIADB_API_URL;
})();

export type ApiPanelTuru =
  | 'mutfak'
  | 'kurye'
  | 'sube'
  | 'admin'
  | 'patron'
  | 'vitrin'
  | 'musteri';

export type FcmHedefTablo = 'mutfaklar' | 'gel_al_subeleri' | 'kullanicilar';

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
  son_zaman?: string;
  sunucu_zamani?: string;
  tam_liste?: boolean;
  degisiklik_var?: boolean;
  degisiklik_yok?: boolean;
}

let aktifPanelTuru: ApiPanelTuru = 'mutfak';

export function aktifApiPaneliAyarla(panel: ApiPanelTuru): void {
  aktifPanelTuru = panel;
}

export function aktifApiPaneliGetir(): ApiPanelTuru {
  return aktifPanelTuru;
}

export function yetkiBasligiGerekliMi(panelTuru?: ApiPanelTuru): boolean {
  const hedef = panelTuru || aktifPanelTuru;
  return hedef !== 'vitrin' && hedef !== 'musteri';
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
    (import.meta as any).env?.VITE_PHP_API_GIZLI_ANAHTARI ||
    (import.meta as any).env?.PHP_API_GIZLI_ANAHTARI;
  if (typeof ozelAnahtar === 'string' && ozelAnahtar.trim()) {
    return ozelAnahtar.trim();
  }
  return VARSAYILAN_PHP_API_ANAHTARI;
})();

export function phpApiBasliklariOlustur(
  jsonIcerikMi = false,
  panelTuru?: ApiPanelTuru
): Record<string, string> {
  const basliklar: Record<string, string> = {};
  if (jsonIcerikMi) {
    basliklar['Content-Type'] = 'application/json';
  }
  if (yetkiBasligiGerekliMi(panelTuru)) {
    basliklar['X-Api-Key'] = PHP_API_ANAHTARI;
  }
  return basliklar;
}

async function sunucuHataDetayiniCoz(yanit: Response): Promise<string> {
  try {
    const hamMetin = (await yanit.text()).trim();
    if (!hamMetin) return '';
    try {
      const json = JSON.parse(hamMetin);
      const mesaj = json?.mesaj || json?.hata || json?.error || json?.detail;
      if (typeof mesaj === 'string' && mesaj.trim()) {
        return mesaj.trim();
      }
    } catch {}
    if (!hamMetin.startsWith('<')) {
      return hamMetin.slice(0, 220);
    }
  } catch {}
  return '';
}

async function getIstegi<T = any>(
  params: Record<string, string | number>,
  panelTuru?: ApiPanelTuru
): Promise<ApiSonuc<T> | null> {
  const arama = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    arama.set(k, String(v));
  });
  const url = `${MARIADB_API_URL}?${arama.toString()}`;
  const yanit = await fetch(url, {
    method: 'GET',
    headers: phpApiBasliklariOlustur(false, panelTuru),
    signal: zamanAsimiSinyali(12000),
  });
  if (!yanit.ok) {
    const detay = await sunucuHataDetayiniCoz(yanit);
    throw new Error(
      detay
        ? `MySQL PHP API GET hatası (${yanit.status}): ${detay}`
        : `MySQL PHP API GET hatası (${yanit.status})`
    );
  }
  return (await yanit.json()) as ApiSonuc<T>;
}

async function postIstegi<T = any>(
  islem: string,
  govde: Record<string, unknown>,
  panelTuru?: ApiPanelTuru
): Promise<ApiSonuc<T> | null> {
  const url = `${MARIADB_API_URL}?islem=${encodeURIComponent(islem)}`;
  const yanit = await fetch(url, {
    method: 'POST',
    headers: phpApiBasliklariOlustur(true, panelTuru),
    body: JSON.stringify(tanimsizAlanlariTemizle(govde)),
    signal: zamanAsimiSinyali(12000),
  });
  if (!yanit.ok) {
    const detay = await sunucuHataDetayiniCoz(yanit);
    throw new Error(
      detay
        ? `${detay} (HTTP ${yanit.status})`
        : `MySQL PHP API POST (${islem}) hatası (${yanit.status})`
    );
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
    console.warn(`MySQL ${koleksiyon} okuma hatası:`, hata);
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
    console.warn(`MySQL ${koleksiyon}/${belgeId} okuma hatası:`, hata);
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
    console.warn(`MySQL ${koleksiyon} sorgula hatası:`, hata);
    return [];
  }
}

export async function mariadbAktifSiparislerGetir<T = any>(secenek?: {
  koleksiyon?: string;
  mutfakIdleri?: string[];
  kuryeId?: string;
  subeId?: string;
  sonZaman?: string;
  maks?: number;
}): Promise<{
  veriler: T[];
  sonZaman?: string;
  tamListe: boolean;
  degisiklikYok: boolean;
}> {
  try {
    const params: Record<string, string | number> = {
      islem: 'aktif_siparisler_getir',
      koleksiyon: secenek?.koleksiyon || 'siparisler',
      maks: Math.max(1, secenek?.maks ?? 500),
    };

    const temizMutfaklar = Array.from(
      new Set((secenek?.mutfakIdleri || []).map((k) => String(k || '').trim()).filter(Boolean))
    );
    if (temizMutfaklar.length === 1) {
      params.mutfak_id = temizMutfaklar[0];
    } else if (temizMutfaklar.length > 1) {
      params.mutfak_idleri = temizMutfaklar.join(',');
    }

    if (secenek?.kuryeId) {
      params.kurye_id = secenek.kuryeId;
    }
    if (secenek?.subeId) {
      params.sube_id = secenek.subeId;
    }
    if (secenek?.sonZaman) {
      params.son_zaman = secenek.sonZaman;
    }

    const sonuc = await getIstegi<T>(params);
    if (sonuc?.durum === 'basarili') {
      const liste = Array.isArray(sonuc.veriler)
        ? sonuc.veriler.map((k) => belgeNormalizeEt<T>(k))
        : [];
      const degisiklikYok = sonuc.degisiklik_var === false || sonuc.degisiklik_yok === true;
      return {
        veriler: liste,
        sonZaman: sonuc.sunucu_zamani || sonuc.son_zaman,
        tamListe: sonuc.tam_liste !== false && !degisiklikYok,
        degisiklikYok,
      };
    }
  } catch (hata) {
    console.warn('MySQL aktif_siparisler_getir hatası:', hata);
  }

  return {
    veriler: [],
    tamListe: false,
    degisiklikYok: false,
  };
}

export async function mariadbSiparisOlusturAtomik<T = any>(
  siparisVerisi: Record<string, unknown>,
  panelTuru?: ApiPanelTuru
): Promise<{ basarili: boolean; id?: string; mesaj?: string; veri?: T }> {
  try {
    const temizVeri = tanimsizAlanlariTemizle(siparisVerisi);
    const sonuc = await postIstegi<T>(
      'siparis_olustur_atomik',
      {
        koleksiyon: 'siparisler',
        veri: temizVeri,
        ...temizVeri,
      },
      panelTuru
    );
    if (sonuc?.durum === 'basarili') {
      mariadbDegisiklikBildir('siparisler');
      const cozulmusId = sonuc.id || (sonuc.veri as any)?.id || (temizVeri as any)?.id;
      return {
        basarili: true,
        id: cozulmusId ? String(cozulmusId) : undefined,
        veri: sonuc.veri ? belgeNormalizeEt<T>(sonuc.veri) : undefined,
      };
    }
    return {
      basarili: false,
      mesaj: sonuc?.mesaj || 'Atomik sipariş oluşturulamadı.',
    };
  } catch (hata: any) {
    console.error('MySQL atomik sipariş oluşturma hatası:', hata);
    return {
      basarili: false,
      mesaj: hata?.message || 'Atomik sipariş oluşturma hatası.',
    };
  }
}

export async function mariadbFcmTokenKaydet(parametreler: {
  koleksiyon: FcmHedefTablo;
  hedef_tablo: FcmHedefTablo;
  hedef_id: string;
  fcm_token: string;
  rol?: string;
  platform?: string;
}): Promise<boolean> {
  if (!parametreler.hedef_id || !parametreler.fcm_token) return false;
  try {
    const sonuc = await postIstegi('fcm_token_kaydet', {
      koleksiyon: parametreler.koleksiyon,
      hedef_tablo: parametreler.hedef_tablo,
      hedef_id: parametreler.hedef_id,
      fcm_token: parametreler.fcm_token,
      rol: parametreler.rol,
      platform: parametreler.platform || 'web',
    });
    return sonuc?.durum === 'basarili';
  } catch (hata) {
    console.warn('MySQL FCM token kayıt hatası:', hata);
    return false;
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
    console.warn(`MySQL ${koleksiyon}/${belgeId} kaydetme başarısız:`, sonuc?.mesaj || sonuc);
    return false;
  } catch (hata) {
    console.error(`MySQL ${koleksiyon}/${belgeId} yazma hatası:`, hata);
    return false;
  }
}

export async function mariadbBelgeEkle(
  koleksiyon: string,
  veri: any
): Promise<string | null> {
  if (koleksiyon === 'siparisler') {
    const atomikSonuc = await mariadbSiparisOlusturAtomik(veri || {});
    return atomikSonuc.basarili ? atomikSonuc.id || null : null;
  }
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
    console.error(`MySQL ${koleksiyon} ekleme hatası:`, hata);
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
    console.error(`MySQL ${koleksiyon}/${belgeId} silme hatası:`, hata);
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

export interface SubeStokKaydiTipi {
  id: string;
  sube_id?: string;
  sube_adi?: string;
  mutfak_id?: string;
  yemek_id?: string;
  urun_id?: string;
  belge_id?: string;
  urun_adi?: string;
  baslik?: string;
  stok_adedi: number;
  guncellenme_zamani?: string;
  guncellenme_tarihi?: string;
  olusturma_tarihi?: string;
}

/**
 * Şube tezgah stoklarını (sube_stoklari) salt-okunur olarak getirir.
 * Mutfak paneli bu tabloya asla yazmaz; yalnızca ortak ürünlerde
 * şube stok güncellemesi olup olmadığını tespit etmek için okur.
 */
export async function mariadbSubeStoklariGetir(): Promise<SubeStokKaydiTipi[]> {
  const kayitlariDonustur = (veriler: any[]): SubeStokKaydiTipi[] =>
    veriler
      .map((ham) => belgeNormalizeEt<any>(ham))
      .map((k): SubeStokKaydiTipi | null => {
        if (!k || typeof k !== 'object') return null;
        const id = String(k.id || k.belge_id || '').trim();
        if (!id) return null;
        const stokSayisi = Number(k.stok_adedi ?? k.stok ?? k.miktar ?? k.kalan_stok ?? 0);
        return {
          id,
          sube_id: k.sube_id ? String(k.sube_id) : undefined,
          sube_adi: k.sube_adi ? String(k.sube_adi) : undefined,
          mutfak_id: k.mutfak_id ? String(k.mutfak_id) : undefined,
          yemek_id: k.yemek_id ? String(k.yemek_id) : undefined,
          urun_id: k.urun_id ? String(k.urun_id) : undefined,
          belge_id: k.belge_id ? String(k.belge_id) : undefined,
          urun_adi: k.urun_adi ? String(k.urun_adi) : undefined,
          baslik: k.baslik ? String(k.baslik) : k.ad ? String(k.ad) : undefined,
          stok_adedi: Number.isFinite(stokSayisi) ? Math.max(0, stokSayisi) : 0,
          guncellenme_zamani: k.guncellenme_zamani ? String(k.guncellenme_zamani) : undefined,
          guncellenme_tarihi: k.guncellenme_tarihi ? String(k.guncellenme_tarihi) : undefined,
          olusturma_tarihi: k.olusturma_tarihi ? String(k.olusturma_tarihi) : undefined,
        };
      })
      .filter((x): x is SubeStokKaydiTipi => Boolean(x));

  try {
    const sonuc = await getIstegi<any>(
      {
        islem: 'koleksiyon_getir',
        koleksiyon: 'sube_stoklari',
        maks: 500,
      },
      'mutfak'
    );
    if (sonuc?.durum === 'basarili' && Array.isArray(sonuc.veriler)) {
      return kayitlariDonustur(sonuc.veriler);
    }
    return [];
  } catch {
    return [];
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
    console.error(`MySQL ${koleksiyon} toplu aktarım hatası:`, hata);
    return false;
  }
}

function hamMahalleAyikla(kayit: any): string {
  const aday = String(
    kayit?.mahalle ||
      kayit?.teslimat_mahalle ||
      kayit?.teslimat_mahallesi ||
      kayit?.ilce_mahalle ||
      ''
  ).trim();
  if (aday) return aday;
  return 'Afyonkarahisar (Merkez)';
}

export interface TopluTalepOzeti {
  id: string;
  durum: string;
  odeme_durumu: string;
  birim_fiyat: number;
  urun_adi?: string;
  kategori?: string;
  olcu_birimi?: string;
  min_gramaj?: number;
  standart_aciklama?: string;
  aciklama?: string;
  siparis_notu?: string;
  kalemler?: TopluSiparisKalemTipi[];
  toplam_miktar?: number;
  teslim_tarihi?: string;
  teslim_saati?: string;
  mahalle?: string;
}

function ilkPozitifSayi(...degerler: unknown[]): number {
  for (const ham of degerler) {
    if (ham === null || ham === undefined || ham === '') continue;
    const sayi = Number(ham);
    if (Number.isFinite(sayi) && sayi > 0) {
      return sayi;
    }
  }
  return 0;
}

function topluTalepGuvenliDonustur(ham: any): TopluSiparisTalebiTipi | null {
  if (!ham || typeof ham !== 'object') return null;
  const hamDurum = String(ham.durum || '').trim().toLowerCase();
  const kalanMiktar = Number(ham.kalan_miktar ?? ham.kalanMiktar ?? ham.kalan_adet ?? 0);
  if ((hamDurum !== 'acik' && hamDurum !== 'kismi_alindi') || kalanMiktar <= 0) {
    return null;
  }

  const birimFiyat = Math.max(0, Number(ham.birim_fiyat ?? ham.birimFiyat ?? ham.fiyat ?? 0));
  const toplamMiktar = Math.max(
    kalanMiktar,
    Number(
      ham.toplam_miktar ??
        ham.miktar ??
        ham.adet ??
        ham.toplam_adet ??
        ham.talep_miktari ??
        kalanMiktar
    )
  );
  const minGramaj = Math.max(0, Number(ham.min_gramaj ?? ham.minGramaj ?? ham.gramaj ?? 0));
  const kalemler = kalemleriGuvenliAyikla(ham);
  const kalemBaslik = kalemler.length > 0 ? kalemler.map((k) => k.ad).join(' + ') : '';
  const urunAdi =
    gercekUrunAdiSec(
      ham.urun_adi,
      ham.urun,
      ham.yemek_adi,
      ham.baslik,
      ham.urun_baslik,
      ham.talep_basligi,
      kalemBaslik
    ) || 'Toplu Sipariş Ürünü';
  const olcuBirimi =
    gercekOlcuBirimiSec(ham.olcu_birimi, ham.birim, ham.olcu, kalemler[0]?.birim) || 'Porsiyon';

  // Müşteriye ait telefon (musteri_telefon) ve açık teslimat adresi (teslimat_adres) kesinlikle dahil edilmez
  return {
    id: String(ham.id ?? ham.belge_id ?? ham.kimlik ?? ''),
    urun_adi: urunAdi,
    kategori: ham.kategori ? String(ham.kategori).trim() : undefined,
    olcu_birimi: olcuBirimi,
    min_gramaj: minGramaj,
    standart_aciklama: String(
      ham.standart_aciklama ||
        ham.standartAciklama ||
        ham.ambalaj_notu ||
        'Standart gramaj ve tek tip hijyenik ambalaj şartı geçerlidir.'
    ).trim(),
    aciklama: hamAciklamaAyikla(ham),
    siparis_notu: hamSiparisNotuAyikla(ham),
    kalemler: kalemler.length > 0 ? kalemler : undefined,
    toplam_miktar: toplamMiktar,
    kalan_miktar: kalanMiktar,
    birim_fiyat: birimFiyat,
    teslim_tarihi: String(ham.teslim_tarihi || ham.teslimat_tarihi || '').trim(),
    teslim_saati: ham.teslim_saati ? String(ham.teslim_saati).trim() : undefined,
    mahalle: hamMahalleAyikla(ham),
    durum: hamDurum,
    odeme_durumu: String(ham.odeme_durumu || ham.odemeDurumu || '').trim().toLowerCase(),
    olusturma_tarihi: ham.olusturma_tarihi ? String(ham.olusturma_tarihi) : undefined,
  };
}

function topluTalepOzetiOlustur(ham: any): TopluTalepOzeti | null {
  if (!ham || typeof ham !== 'object') return null;
  const id = String(ham.id ?? ham.belge_id ?? ham.kimlik ?? '').trim();
  if (!id) return null;
  const kalemler = kalemleriGuvenliAyikla(ham);
  const kalemBaslik = kalemler.length > 0 ? kalemler.map((k) => k.ad).join(' + ') : '';
  const urunAdi = gercekUrunAdiSec(
    ham.urun_adi,
    ham.urun,
    ham.yemek_adi,
    ham.baslik,
    ham.urun_baslik,
    ham.talep_basligi,
    kalemBaslik
  );
  const olcuBirimi = gercekOlcuBirimiSec(
    ham.olcu_birimi,
    ham.birim,
    ham.olcu,
    kalemler[0]?.birim
  );
  const minGramaj = Math.max(0, Number(ham.min_gramaj ?? ham.minGramaj ?? ham.gramaj ?? 0) || 0);
  const standartAciklama = String(
    ham.standart_aciklama || ham.standartAciklama || ham.ambalaj_notu || ''
  ).trim();
  const toplamMiktar = ilkPozitifSayi(
    ham.toplam_miktar,
    ham.miktar,
    ham.adet,
    ham.toplam_adet,
    ham.talep_miktari
  );

  return {
    id,
    durum: String(ham.durum || '').trim().toLowerCase(),
    odeme_durumu: String(ham.odeme_durumu || ham.odemeDurumu || '').trim().toLowerCase(),
    birim_fiyat: Math.max(0, Number(ham.birim_fiyat ?? ham.birimFiyat ?? ham.fiyat ?? 0) || 0),
    urun_adi: urunAdi || undefined,
    kategori: ham.kategori ? String(ham.kategori).trim() : undefined,
    olcu_birimi: olcuBirimi || undefined,
    min_gramaj: minGramaj > 0 ? minGramaj : undefined,
    standart_aciklama: standartAciklama || undefined,
    aciklama: hamAciklamaAyikla(ham),
    siparis_notu: hamSiparisNotuAyikla(ham),
    kalemler: kalemler.length > 0 ? kalemler : undefined,
    toplam_miktar: toplamMiktar > 0 ? toplamMiktar : undefined,
    teslim_tarihi: ham.teslim_tarihi || ham.teslimat_tarihi ? String(ham.teslim_tarihi || ham.teslimat_tarihi).trim() : undefined,
    teslim_saati: ham.teslim_saati ? String(ham.teslim_saati).trim() : undefined,
    mahalle: hamMahalleAyikla(ham),
  };
}

function topluPayGuvenliDonustur(ham: any): TopluSiparisPayiTipi | null {
  if (!ham || typeof ham !== 'object') return null;
  const payMiktarHam = ham.alinan_miktar ?? ham.ustlenilen_miktar ?? ham.miktar ?? ham.adet;
  const alinanMiktar = ilkPozitifSayi(
    payMiktarHam,
    ham.ustlenilen_miktar,
    ham.miktar,
    ham.adet
  );
  const birimFiyat = Math.max(0, Number(ham.birim_fiyat ?? ham.birimFiyat ?? ham.fiyat ?? 0) || 0);
  const hesaplananToplam = Math.round(alinanMiktar * birimFiyat * 100) / 100;
  const toplamTutar = ilkPozitifSayi(ham.toplam_tutar, ham.brut_hakedis, hesaplananToplam);
  const hakedisHam = ham.toplam_hakedis ?? ham.brut_hakedis;
  const hakedisTutari = ilkPozitifSayi(
    hakedisHam,
    ham.brut_hakedis,
    ham.hakedis_tutari,
    ham.net_hakedis,
    toplamTutar,
    hesaplananToplam
  );
  const hamDurum = String(ham.durum || 'ustlenildi').trim().toLowerCase();
  const gecerliDurum: TopluSiparisPayDurumu =
    hamDurum === 'hazirlaniyor' || hamDurum === 'teslime_hazir' || hamDurum === 'teslim_edildi'
      ? (hamDurum as TopluSiparisPayDurumu)
      : 'ustlenildi';
  const kalemler = kalemleriGuvenliAyikla(ham);
  const kalemBaslik = kalemler.length > 0 ? kalemler.map((k) => k.ad).join(' + ') : '';

  // Açık müşteri telefon ve adres alanları mutfağa asla taşınmaz; jenerik yer tutucular ana ihale ile birleşmeyi engellememesi için boş bırakılır
  return {
    id: String(ham.id ?? ham.belge_id ?? ham.kimlik ?? '').trim(),
    talep_id: String(ham.talep_id || '').trim(),
    mutfak_id: String(ham.mutfak_id || ham.mutfakId || '').trim(),
    mutfak_adi: ham.mutfak_adi ? String(ham.mutfak_adi) : undefined,
    urun_adi: gercekUrunAdiSec(
      ham.urun_adi,
      ham.urun,
      ham.yemek_adi,
      ham.baslik,
      ham.urun_baslik,
      kalemBaslik
    ),
    kategori: ham.kategori ? String(ham.kategori).trim() : undefined,
    olcu_birimi: gercekOlcuBirimiSec(
      ham.olcu_birimi,
      ham.birim,
      ham.olcu,
      kalemler[0]?.birim
    ),
    min_gramaj: ham.min_gramaj !== undefined ? Number(ham.min_gramaj) : undefined,
    standart_aciklama: ham.standart_aciklama
      ? String(ham.standart_aciklama).trim()
      : undefined,
    aciklama: hamAciklamaAyikla(ham),
    siparis_notu: hamSiparisNotuAyikla(ham),
    kalemler: kalemler.length > 0 ? kalemler : undefined,
    alinan_miktar: alinanMiktar,
    ustlenilen_miktar:
      ham.ustlenilen_miktar !== undefined ? Number(ham.ustlenilen_miktar) || 0 : undefined,
    miktar: ham.miktar !== undefined ? Number(ham.miktar) || 0 : undefined,
    birim_fiyat: birimFiyat,
    toplam_tutar: toplamTutar,
    toplam_hakedis:
      ham.toplam_hakedis !== undefined ? Number(ham.toplam_hakedis) || 0 : hakedisTutari,
    brut_hakedis:
      ham.brut_hakedis !== undefined ? Number(ham.brut_hakedis) || 0 : undefined,
    hakedis_tutari: hakedisTutari,
    teslim_tarihi: String(ham.teslim_tarihi || ham.teslimat_tarihi || '').trim(),
    teslim_saati: ham.teslim_saati ? String(ham.teslim_saati).trim() : undefined,
    mahalle: hamMahalleAyikla(ham),
    durum: gecerliDurum,
    odeme_durumu: String(ham.odeme_durumu || ham.odemeDurumu || '').trim().toLowerCase(),
    standart_onaylandi_mi: ham.standart_onaylandi_mi === true || ham.standart_onaylandi_mi === 1,
    olusturma_tarihi: ham.olusturma_tarihi ? String(ham.olusturma_tarihi) : undefined,
    guncellenme_zamani: ham.guncellenme_zamani ? String(ham.guncellenme_zamani) : undefined,
  };
}

export async function mariadbTopluSiparisTalepleriDetayliGetir(): Promise<{
  acikIhaleler: TopluSiparisTalebiTipi[];
  talepHaritasi: Record<string, TopluTalepOzeti>;
}> {
  try {
    const sonuc = await getIstegi<any>(
      {
        islem: 'koleksiyon_getir',
        koleksiyon: 'toplu_siparis_talepleri',
        maks: 300,
      },
      'mutfak'
    );
    if (sonuc?.durum === 'basarili' && Array.isArray(sonuc.veriler)) {
      const acikIhaleler: TopluSiparisTalebiTipi[] = [];
      const talepHaritasi: Record<string, TopluTalepOzeti> = {};

      sonuc.veriler.forEach((hamKayit) => {
        const kayit = belgeNormalizeEt<any>(hamKayit);
        const ozet = topluTalepOzetiOlustur(kayit);
        if (ozet) {
          talepHaritasi[ozet.id] = ozet;
        }
        const acik = topluTalepGuvenliDonustur(kayit);
        if (acik && acik.id) {
          acikIhaleler.push(acik);
        }
      });

      return { acikIhaleler, talepHaritasi };
    }
    return { acikIhaleler: [], talepHaritasi: {} };
  } catch (hata) {
    console.warn('MySQL toplu_siparis_talepleri okuma hatası:', hata);
    return { acikIhaleler: [], talepHaritasi: {} };
  }
}

export async function mariadbTopluSiparisTalepleriGetir(): Promise<TopluSiparisTalebiTipi[]> {
  const { acikIhaleler } = await mariadbTopluSiparisTalepleriDetayliGetir();
  return acikIhaleler;
}

export async function mariadbMutfakTopluPaylariGetir(
  mutfakIdleri: string[]
): Promise<TopluSiparisPayiTipi[]> {
  const temizIdler = Array.from(
    new Set(mutfakIdleri.map((x) => String(x || '').trim()).filter(Boolean))
  );
  if (temizIdler.length === 0) return [];

  const paylariSuz = (veriler: any[]): TopluSiparisPayiTipi[] =>
    veriler
      .map((kayit) => topluPayGuvenliDonustur(belgeNormalizeEt<any>(kayit)))
      .filter(
        (x): x is TopluSiparisPayiTipi =>
          Boolean(x && x.id && temizIdler.includes(x.mutfak_id))
      );

  try {
    const govde: Record<string, unknown> =
      temizIdler.length === 1
        ? {
            koleksiyon: 'toplu_siparis_paylari',
            alan: 'mutfak_id',
            deger: temizIdler[0],
            maks: 300,
          }
        : {
            koleksiyon: 'toplu_siparis_paylari',
            alan: 'mutfak_id',
            degerler: temizIdler,
            maks: 300,
          };

    const sonuc = await postIstegi<any>('sorgula', govde, 'mutfak');
    if (sonuc?.durum === 'basarili' && Array.isArray(sonuc.veriler)) {
      return paylariSuz(sonuc.veriler);
    }
  } catch (sorguHatasi) {
    console.warn('MySQL toplu_siparis_paylari sorgula hatası, koleksiyon_getir deneniyor:', sorguHatasi);
  }

  try {
    const yedekSonuc = await getIstegi<any>(
      {
        islem: 'koleksiyon_getir',
        koleksiyon: 'toplu_siparis_paylari',
        maks: 300,
      },
      'mutfak'
    );
    if (yedekSonuc?.durum === 'basarili' && Array.isArray(yedekSonuc.veriler)) {
      return paylariSuz(yedekSonuc.veriler);
    }
    return [];
  } catch (hata) {
    console.warn('MySQL toplu_siparis_paylari okuma hatası:', hata);
    return [];
  }
}

export async function mariadbTopluSiparisPayAl(parametreler: {
  talep_id: string;
  mutfak_id: string;
  mutfak_adi: string;
  alinan_miktar: number;
  standart_onaylandi_mi: true;
}): Promise<{ basarili: boolean; mesaj?: string; veri?: any }> {
  const temelGovde = {
    talep_id: String(parametreler.talep_id || '').trim(),
    mutfak_id: String(parametreler.mutfak_id || '').trim(),
    mutfak_adi: String(parametreler.mutfak_adi || '').trim(),
    alinan_miktar: Math.max(1, Math.floor(Number(parametreler.alinan_miktar) || 0)),
    standart_onaylandi_mi: parametreler.standart_onaylandi_mi,
    durum: 'ustlenildi',
  };

  try {
    let sonuc: ApiSonuc<any> | null = null;
    try {
      sonuc = await postIstegi<any>(
        'toplu_siparis_pay_al',
        { koleksiyon: 'toplu_siparis_paylari', ...temelGovde },
        'mutfak'
      );
    } catch (ilkHata: any) {
      const mesaj = String(ilkHata?.message || '').toLowerCase();
      if (mesaj.includes('tablo adi') || mesaj.includes('tablo adı')) {
        sonuc = await postIstegi<any>(
          'toplu_siparis_pay_al',
          { koleksiyon: 'toplu_siparis_talepleri', ...temelGovde },
          'mutfak'
        );
      } else {
        throw ilkHata;
      }
    }

    if (sonuc?.durum === 'basarili') {
      mariadbDegisiklikBildir('toplu_siparis_talepleri');
      mariadbDegisiklikBildir('toplu_siparis_paylari');
      return {
        basarili: true,
        mesaj: sonuc.mesaj || 'Pay başarıyla kilitlendi.',
        veri: sonuc.veri || null,
      };
    }
    return {
      basarili: false,
      mesaj: sonuc?.mesaj || 'Toplu sipariş payı kilitlenemedi.',
    };
  } catch (hata: any) {
    console.error('MySQL toplu_siparis_pay_al hatası:', hata);
    return {
      basarili: false,
      mesaj: hata?.message || 'Sunucuya bağlanılamadı.',
    };
  }
}

export async function mariadbTopluPayDurumGuncelle(
  payId: string,
  yeniDurum: TopluSiparisPayDurumu
): Promise<{ basarili: boolean; mesaj?: string }> {
  if (!payId) return { basarili: false, mesaj: 'Pay kimliği eksik.' };
  try {
    const simdiIso = new Date().toISOString();
    const sonuc = await postIstegi(
      'belge_kaydet',
      {
        koleksiyon: 'toplu_siparis_paylari',
        belge_id: payId,
        veri: {
          id: payId,
          durum: yeniDurum,
          guncellenme_zamani: simdiIso,
          [`${yeniDurum}_zamani`]: simdiIso,
        },
        merge: true,
      },
      'mutfak'
    );
    if (sonuc?.durum === 'basarili') {
      mariadbDegisiklikBildir('toplu_siparis_paylari');
      return { basarili: true };
    }
    return {
      basarili: false,
      mesaj: sonuc?.mesaj || 'Pay durumu güncellenemedi.',
    };
  } catch (hata: any) {
    console.error('MySQL toplu pay durum güncelleme hatası:', hata);
    return {
      basarili: false,
      mesaj: hata?.message || 'Durum güncellenirken hata oluştu.',
    };
  }
}

function sistemBildirimiNormalizeEt(ham: any): SistemBildirimiTipi | null {
  if (!ham || typeof ham !== 'object') return null;
  const id = String(ham.id ?? ham.belge_id ?? ham.kimlik ?? '').trim();
  if (!id) return null;

  const hamAktif = ham.aktif ?? ham.aktif_mi;
  const aktif =
    hamAktif === 1 ||
    hamAktif === '1' ||
    hamAktif === true ||
    String(hamAktif || '').toLowerCase() === 'true';

  return {
    id,
    baslik: String(ham.baslik || ham.title || 'Sistem Bildirimi').trim(),
    mesaj: String(ham.mesaj || ham.icerik || ham.aciklama || ham.body || '').trim(),
    hedef_rol: String(ham.hedef_rol || 'tumu').trim().toLowerCase(),
    hedef_id: ham.hedef_id !== undefined && ham.hedef_id !== null ? String(ham.hedef_id).trim() : '',
    aktif,
    oncelik: (() => {
      const o = String(ham.oncelik || ham.seviye || ham.onem || 'normal').trim().toLowerCase();
      if (o === 'yüksek' || o === 'yuksek') return 'yuksek';
      if (o === 'acil' || o === 'acıl') return 'acil';
      if (o === 'düşük' || o === 'dusuk') return 'dusuk';
      if (o === 'orta') return 'orta';
      return o;
    })(),
    tiklama_eylemi: ham.tiklama_eylemi ? String(ham.tiklama_eylemi).trim().toLowerCase() : undefined,
    baslangic_tarihi: ham.baslangic_tarihi ? String(ham.baslangic_tarihi).trim() : undefined,
    bitis_tarihi:
      ham.bitis_tarihi || ham.son_gecerlilik_tarihi || ham.gecerlilik_tarihi || ham.son_tarih
        ? String(
            ham.bitis_tarihi || ham.son_gecerlilik_tarihi || ham.gecerlilik_tarihi || ham.son_tarih
          ).trim()
        : undefined,
    olusturma_tarihi: ham.olusturma_tarihi ? String(ham.olusturma_tarihi) : undefined,
    guncellenme_zamani: ham.guncellenme_zamani ? String(ham.guncellenme_zamani) : undefined,
  };
}

export async function mariadbSistemBildirimleriGetir(): Promise<SistemBildirimiTipi[]> {
  try {
    const sonuc = await getIstegi<any>(
      {
        islem: 'koleksiyon_getir',
        koleksiyon: 'sistem_bildirimleri',
        maks: 200,
      },
      'mutfak'
    );
    if (sonuc?.durum === 'basarili' && Array.isArray(sonuc.veriler)) {
      return sonuc.veriler
        .map((k) => sistemBildirimiNormalizeEt(belgeNormalizeEt<any>(k)))
        .filter((x): x is SistemBildirimiTipi => Boolean(x));
    }
    return [];
  } catch (hata) {
    console.warn('MySQL sistem_bildirimleri okuma hatası:', hata);
    return [];
  }
}

export async function mariadbSistemBildirimOkumalariGetir(
  mutfakIdleri: string[]
): Promise<SistemBildirimOkumaTipi[]> {
  const temizIdler = Array.from(
    new Set(mutfakIdleri.map((x) => String(x || '').trim()).filter(Boolean))
  );
  if (temizIdler.length === 0) return [];

  const kayitlariSuz = (veriler: any[]): SistemBildirimOkumaTipi[] =>
    veriler
      .map((k) => belgeNormalizeEt<any>(k))
      .map((k): SistemBildirimOkumaTipi | null => {
        const id = String(k?.id || '').trim();
        const bildirimId = String(k?.bildirim_id || (id.includes('__') ? id.split('__')[0] : '')).trim();
        const mutfakId = String(k?.mutfak_id || (id.includes('__') ? id.split('__')[1] : '')).trim();
        if (!id || !bildirimId || !mutfakId) return null;
        return {
          id,
          bildirim_id: bildirimId,
          mutfak_id: mutfakId,
          okundu_mu: k?.okundu_mu ?? 1,
          okunma_tarihi: k?.okunma_tarihi ? String(k.okunma_tarihi) : undefined,
        };
      })
      .filter((x): x is SistemBildirimOkumaTipi => Boolean(x && temizIdler.includes(x.mutfak_id)));

  try {
    const govde: Record<string, unknown> =
      temizIdler.length === 1
        ? {
            koleksiyon: 'sistem_bildirim_okumalari',
            alan: 'mutfak_id',
            deger: temizIdler[0],
            maks: 500,
          }
        : {
            koleksiyon: 'sistem_bildirim_okumalari',
            alan: 'mutfak_id',
            degerler: temizIdler,
            maks: 500,
          };
    const sonuc = await postIstegi<any>('sorgula', govde, 'mutfak');
    if (sonuc?.durum === 'basarili' && Array.isArray(sonuc.veriler)) {
      return kayitlariSuz(sonuc.veriler);
    }
  } catch {
    // sorgula desteklenmiyorsa koleksiyon_getir yedeğine geç
  }

  try {
    const yedekSonuc = await getIstegi<any>(
      {
        islem: 'koleksiyon_getir',
        koleksiyon: 'sistem_bildirim_okumalari',
        maks: 500,
      },
      'mutfak'
    );
    if (yedekSonuc?.durum === 'basarili' && Array.isArray(yedekSonuc.veriler)) {
      return kayitlariSuz(yedekSonuc.veriler);
    }
    return [];
  } catch (hata) {
    console.warn('MySQL sistem_bildirim_okumalari okuma hatası:', hata);
    return [];
  }
}

export async function mariadbSistemBildirimiOkunduIsaretle(
  bildirimId: string,
  mutfakId: string
): Promise<boolean> {
  const temizBildirimId = String(bildirimId || '').trim();
  const temizMutfakId = String(mutfakId || '').trim();
  if (!temizBildirimId || !temizMutfakId) return false;

  const okumaId = `${temizBildirimId}__${temizMutfakId}`;
  try {
    const sonuc = await postIstegi(
      'belge_kaydet',
      {
        koleksiyon: 'sistem_bildirim_okumalari',
        belge_id: okumaId,
        veri: {
          id: okumaId,
          bildirim_id: temizBildirimId,
          mutfak_id: temizMutfakId,
          okundu_mu: 1,
          okunma_tarihi: new Date().toISOString(),
        },
        merge: true,
      },
      'mutfak'
    );
    if (sonuc?.durum === 'basarili') {
      mariadbDegisiklikBildir('sistem_bildirim_okumalari');
      return true;
    }
    return false;
  } catch (hata) {
    console.warn('MySQL sistem_bildirim_okumalari kayıt hatası:', hata);
    return false;
  }
}

export async function mariadbEpostaGonder(parametreler: {
  sablon: string;
  alici_eposta?: string;
  hedef_id?: string;
  telefon?: string;
  alici_adi?: string;
  veri?: Record<string, unknown>;
}): Promise<boolean> {
  try {
    const sonuc = await postIstegi(
      'eposta_gonder',
      {
        koleksiyon: 'sistem_ayarlari',
        ...parametreler,
      },
      'mutfak'
    );
    return sonuc?.durum === 'basarili';
  } catch (hata) {
    console.warn('MySQL e-posta gönderim hatası:', hata);
    return false;
  }
}


