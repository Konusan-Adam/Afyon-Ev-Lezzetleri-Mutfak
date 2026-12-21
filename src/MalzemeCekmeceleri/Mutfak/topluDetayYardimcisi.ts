import { TopluSiparisKalemTipi } from '@/src/veritabani/VeriTipleri';

const JENERIK_URUN_ADLARI = new Set([
  'toplu sipariş',
  'toplu siparis',
  'toplu sipariş ürünü',
  'toplu siparis urunu',
]);

export function gercekUrunAdiSec(...adaylar: unknown[]): string {
  for (const ham of adaylar) {
    const metin = String(ham || '').trim();
    if (!metin) continue;
    if (JENERIK_URUN_ADLARI.has(metin.toLowerCase())) continue;
    return metin;
  }
  return '';
}

export function gercekOlcuBirimiSec(...adaylar: unknown[]): string {
  for (const ham of adaylar) {
    const metin = String(ham || '').trim();
    if (metin) return metin;
  }
  return '';
}

export function hamAciklamaAyikla(ham: any): string | undefined {
  if (!ham || typeof ham !== 'object') return undefined;
  const aday = String(
    ham.aciklama ||
      ham.detay ||
      ham.urun_aciklamasi ||
      ham.siparis_aciklama ||
      ham.talep_aciklamasi ||
      ''
  ).trim();
  return aday || undefined;
}

export function hamSiparisNotuAyikla(ham: any): string | undefined {
  if (!ham || typeof ham !== 'object') return undefined;
  const aday = String(
    ham.siparis_notu ||
      ham.mutfak_notu ||
      ham.hazirlik_notu ||
      ham.ozel_not ||
      ham.not_metni ||
      ham.notlar ||
      ham.musteri_notu ||
      ham.not ||
      ''
  ).trim();
  return aday || undefined;
}

export function kalemleriGuvenliAyikla(ham: any): TopluSiparisKalemTipi[] {
  if (!ham || typeof ham !== 'object') return [];
  let kaynak =
    ham.kalemler ??
    ham.urunler ??
    ham.siparis_kalemleri ??
    ham.alt_kalemler ??
    ham.cesitler;

  if (typeof kaynak === 'string') {
    const temiz = kaynak.trim();
    if (!temiz) return [];
    try {
      kaynak = JSON.parse(temiz);
    } catch {
      return [];
    }
  }

  if (!Array.isArray(kaynak)) return [];

  const sonuc: TopluSiparisKalemTipi[] = [];
  for (const eleman of kaynak) {
    if (!eleman) continue;
    if (typeof eleman === 'string') {
      const ad = eleman.trim();
      if (ad) sonuc.push({ ad, miktar: 1 });
      continue;
    }
    if (typeof eleman !== 'object') continue;
    const ad = String(
      eleman.ad ||
        eleman.urun_adi ||
        eleman.yemek_adi ||
        eleman.baslik ||
        eleman.isim ||
        ''
    ).trim();
    if (!ad) continue;

    const miktarHam = Number(
      eleman.miktar ?? eleman.adet ?? eleman.alinan_miktar ?? 1
    );
    const miktar = Number.isFinite(miktarHam) && miktarHam > 0 ? miktarHam : 1;
    const birim = String(eleman.birim || eleman.olcu_birimi || '').trim() || undefined;
    const birimFiyatHam = Number(eleman.birim_fiyat ?? eleman.fiyat ?? 0);
    const birim_fiyat =
      Number.isFinite(birimFiyatHam) && birimFiyatHam > 0 ? birimFiyatHam : undefined;
    const not = String(
      eleman.not || eleman.aciklama || eleman.detay || ''
    ).trim() || undefined;

    sonuc.push({ ad, miktar, birim, birim_fiyat, not });
  }

  return sonuc;
}

export function tarihVeSaatMetniHazirla(tarih?: string, saat?: string): string {
  if (!tarih) return saat || 'Tarih belirtilmedi';
  try {
    const d = new Date(tarih);
    const tarihStr = isNaN(d.getTime())
      ? tarih
      : d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
    return saat ? `${tarihStr} · ${saat}` : tarihStr;
  } catch {
    return saat ? `${tarih} · ${saat}` : tarih;
  }
}
