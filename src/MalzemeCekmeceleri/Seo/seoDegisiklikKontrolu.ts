export type SeoDegisiklikAlani = 'yeni_urun' | 'fiyat' | 'baslik' | 'malzeme' | 'stok';

export interface SeoUrunVerisi {
  id?: string;
  mutfak_id?: string;
  baslik?: string;
  aciklama?: string;
  fiyat?: number | string | null;
  birim?: string | null;
  malzemeler?: string[] | string | null;
  alerjenler?: string[] | null;
  kategori?: string | null;
  gunluk_stok?: number | string | null;
  kalan_stok?: number | string | null;
  sinirsiz_stok?: boolean | number | null;
  stokta_var_mi?: boolean | number | null;
  tukendi_mi?: boolean | number | null;
}

export interface UrunSeoKaydiTipi {
  id?: string;
  urun_id?: string;
  mutfak_id?: string;
  kilitli_mi?: boolean | number | string | null;
  [anahtar: string]: unknown;
}

export interface SeoTetiklemeIstegi {
  urunId: string;
  mutfakId: string;
  yeniUrunMu?: boolean;
  oncekiVeri?: SeoUrunVerisi | null;
  yeniVeri?: SeoUrunVerisi | null;
}

export interface SeoTetiklemeSonucu {
  tetiklendi: boolean;
  durum:
    | 'tetiklendi'
    | 'kilitli'
    | 'degisiklik_yok'
    | 'gecersiz_parametre'
    | 'tekrar_engellendi'
    | 'hata';
  degisenAlanlar: SeoDegisiklikAlani[];
  kanal?: 'admin_url' | 'seo_kuyrugu' | 'urun_seo_kayitlari';
  mesaj?: string;
}

export function kilitliMiDegeri(deger: unknown): boolean {
  if (deger === true || deger === 1) return true;
  if (typeof deger === 'string') {
    const temiz = deger.trim().toLowerCase();
    return temiz === '1' || temiz === 'true';
  }
  return false;
}

function metinNormalizeEt(deger: unknown): string {
  return typeof deger === 'string' ? deger.trim().replace(/\s+/g, ' ').toLowerCase() : '';
}

function sayiNullableNormalizeEt(deger: unknown): number | null {
  if (deger === null || deger === undefined || deger === '') return null;
  const sayi = Number(deger);
  return Number.isFinite(sayi) ? sayi : null;
}

function malzemeNormalizeEt(deger: unknown): string {
  if (Array.isArray(deger)) {
    return deger
      .map((oge) => metinNormalizeEt(oge))
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b, 'tr'))
      .join('|');
  }
  if (typeof deger === 'string') {
    return deger
      .split(/[\n,;•-]+/)
      .map((oge) => metinNormalizeEt(oge))
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b, 'tr'))
      .join('|');
  }
  return '';
}

function booleanNormalizeEt(deger: unknown, varsayilan: boolean): boolean {
  if (deger === undefined || deger === null) return varsayilan;
  if (typeof deger === 'boolean') return deger;
  if (deger === 1 || deger === '1' || String(deger).toLowerCase() === 'true') return true;
  if (deger === 0 || deger === '0' || String(deger).toLowerCase() === 'false') return false;
  return varsayilan;
}

function stokDegistiMi(onceki: SeoUrunVerisi, yeni: SeoUrunVerisi): boolean {
  if (
    booleanNormalizeEt(onceki.sinirsiz_stok, false) !==
    booleanNormalizeEt(yeni.sinirsiz_stok, false)
  ) {
    return true;
  }
  if (
    sayiNullableNormalizeEt(onceki.gunluk_stok) !== sayiNullableNormalizeEt(yeni.gunluk_stok)
  ) {
    return true;
  }
  if (sayiNullableNormalizeEt(onceki.kalan_stok) !== sayiNullableNormalizeEt(yeni.kalan_stok)) {
    return true;
  }
  if (
    booleanNormalizeEt(onceki.stokta_var_mi, true) !==
    booleanNormalizeEt(yeni.stokta_var_mi, true)
  ) {
    return true;
  }
  if (booleanNormalizeEt(onceki.tukendi_mi, false) !== booleanNormalizeEt(yeni.tukendi_mi, false)) {
    return true;
  }
  return false;
}

export function seoIcinDegisiklikAnalizEt(istek: SeoTetiklemeIstegi): SeoDegisiklikAlani[] {
  if (istek.yeniUrunMu || !istek.oncekiVeri) {
    return ['yeni_urun'];
  }

  const onceki = istek.oncekiVeri;
  const yeni: SeoUrunVerisi = { ...onceki, ...(istek.yeniVeri || {}) };
  const degisenler: SeoDegisiklikAlani[] = [];

  if (sayiNullableNormalizeEt(onceki.fiyat) !== sayiNullableNormalizeEt(yeni.fiyat)) {
    degisenler.push('fiyat');
  }
  if (metinNormalizeEt(onceki.baslik) !== metinNormalizeEt(yeni.baslik)) {
    degisenler.push('baslik');
  }
  if (malzemeNormalizeEt(onceki.malzemeler) !== malzemeNormalizeEt(yeni.malzemeler)) {
    degisenler.push('malzeme');
  }
  if (stokDegistiMi(onceki, yeni)) {
    degisenler.push('stok');
  }

  return degisenler;
}
