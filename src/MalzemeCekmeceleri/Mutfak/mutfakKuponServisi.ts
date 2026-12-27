import { MARIADB_API_URL, phpApiBasliklariOlustur } from '@/src/veritabani/MariaDBApiServisi';

export type KuponIndirimTipi = 'yuzde' | 'tutar';

export type KuponOnayDurumu = 'beklemede' | 'onaylandi' | 'reddedildi' | string;

export interface MutfakKuponu {
  id: string;
  mutfak_id: string;
  kod: string;
  baslik: string;
  indirimTipi: KuponIndirimTipi;
  indirimOrani: number;
  minSepetTutari: number;
  maksimumIndirim: number;
  tekKullanimlikMi: boolean;
  onay_durumu: KuponOnayDurumu;
  aktif: boolean;
  kullanim_sayisi?: number;
  admin_notu?: string;
  olusturma_tarihi?: string;
  guncellenme_tarihi?: string;
}

export interface MutfakKuponKayitIstegi {
  id?: string;
  mutfak_id: string;
  kod: string;
  baslik: string;
  indirimTipi: KuponIndirimTipi;
  indirimOrani: number;
  minSepetTutari: number;
  maksimumIndirim: number;
  tekKullanimlikMi: boolean;
}

function booleanCoz(deger: unknown, varsayilan = false): boolean {
  if (deger === undefined || deger === null) return varsayilan;
  if (typeof deger === 'boolean') return deger;
  if (typeof deger === 'number') return deger === 1;
  const temiz = String(deger).trim().toLowerCase();
  if (temiz === '1' || temiz === 'true' || temiz === 'evet' || temiz === 'aktif') return true;
  if (temiz === '0' || temiz === 'false' || temiz === 'hayir' || temiz === 'pasif') return false;
  return varsayilan;
}

function onayDurumuCoz(ham: any): KuponOnayDurumu {
  const deger = String(ham?.onay_durumu ?? ham?.onayDurumu ?? 'beklemede')
    .trim()
    .toLowerCase();
  if (deger === 'onaylandi' || deger === 'onaylandı' || deger === 'approved') return 'onaylandi';
  if (deger === 'reddedildi' || deger === 'rejected') return 'reddedildi';
  return 'beklemede';
}

export function mutfakKuponuNormalizeEt(ham: any): MutfakKuponu {
  const tipHam = String(ham?.indirimTipi ?? ham?.indirim_tipi ?? 'yuzde')
    .trim()
    .toLowerCase();
  const indirimTipi: KuponIndirimTipi = tipHam === 'tutar' ? 'tutar' : 'yuzde';

  const onay_durumu = onayDurumuCoz(ham);
  const hamAktif = booleanCoz(ham?.aktif ?? ham?.aktif_mi ?? ham?.aktifMi, false);

  return {
    id: String(ham?.id ?? ham?.belge_id ?? ham?.kimlik ?? '').trim(),
    mutfak_id: String(ham?.mutfak_id ?? ham?.mutfakId ?? '').trim(),
    kod: String(ham?.kod ?? '').trim().toUpperCase(),
    baslik: String(ham?.baslik ?? ham?.ad ?? '').trim(),
    indirimTipi,
    indirimOrani: Math.max(0, Number(ham?.indirimOrani ?? ham?.indirim_orani ?? 0) || 0),
    minSepetTutari: Math.max(
      0,
      Number(ham?.minSepetTutari ?? ham?.min_sepet_tutari ?? 0) || 0
    ),
    maksimumIndirim: Math.max(
      0,
      Number(ham?.maksimumIndirim ?? ham?.maksimum_indirim ?? 0) || 0
    ),
    tekKullanimlikMi: booleanCoz(
      ham?.tekKullanimlikMi ?? ham?.tek_kullanimlik_mi ?? ham?.tek_kullanimlik,
      false
    ),
    onay_durumu,
    // Onaylanmamış kupon arayüzde asla aktif olarak değerlendirilmez
    aktif: onay_durumu === 'onaylandi' ? hamAktif : false,
    kullanim_sayisi:
      ham?.kullanim_sayisi !== undefined ? Math.max(0, Number(ham.kullanim_sayisi) || 0) : undefined,
    admin_notu: String(
      ham?.admin_notu ?? ham?.red_gerekcesi ?? ham?.red_nedeni ?? ham?.patron_notu ?? ''
    ).trim() || undefined,
    olusturma_tarihi: ham?.olusturma_tarihi || ham?.olusturulma_tarihi || undefined,
    guncellenme_tarihi: ham?.guncellenme_tarihi || ham?.guncellenme_zamani || undefined,
  };
}

export function kuponOnayliMi(kupon: MutfakKuponu): boolean {
  return kupon.onay_durumu === 'onaylandi';
}

export async function mutfakKuponlariniGetir(mutfakId: string): Promise<{
  basarili: boolean;
  kuponlar: MutfakKuponu[];
  hata?: string;
}> {
  const temizMutfakId = String(mutfakId || '').trim();
  if (!temizMutfakId) {
    return { basarili: false, kuponlar: [], hata: 'Mutfak kimliği bulunamadı.' };
  }

  try {
    const arama = new URLSearchParams({
      islem: 'mutfak_kuponlari_getir',
      panel: 'mutfak',
      mutfak_id: temizMutfakId,
    });
    const yanit = await fetch(`${MARIADB_API_URL}?${arama.toString()}`, {
      method: 'GET',
      headers: phpApiBasliklariOlustur(false, 'mutfak'),
    });

    const json = await yanit.json().catch(() => null);
    if (!yanit.ok || json?.durum === 'hata') {
      return {
        basarili: false,
        kuponlar: [],
        hata: json?.mesaj || `Kuponlar yüklenemedi (HTTP ${yanit.status}).`,
      };
    }

    const hamListe =
      json?.kuponlar ||
      json?.veriler ||
      json?.data ||
      (Array.isArray(json?.veri) ? json.veri : []);

    const kuponlar = Array.isArray(hamListe)
      ? hamListe.map((k) => mutfakKuponuNormalizeEt(k)).filter((k) => Boolean(k.id))
      : [];

    return { basarili: true, kuponlar };
  } catch (hata: any) {
    return {
      basarili: false,
      kuponlar: [],
      hata: hata?.message || 'Kupon listesi alınırken sunucuya bağlanılamadı.',
    };
  }
}

export async function mutfakKuponuKaydet(istek: MutfakKuponKayitIstegi): Promise<{
  basarili: boolean;
  mesaj?: string;
  kupon?: MutfakKuponu;
}> {
  const kod = istek.kod.trim().toUpperCase().replace(/\s+/g, '');
  const baslik = istek.baslik.trim();
  const indirimOrani = Number(istek.indirimOrani);
  const minSepetTutari = Math.max(0, Number(istek.minSepetTutari) || 0);
  const maksimumIndirim = Math.max(0, Number(istek.maksimumIndirim) || 0);

  if (!istek.mutfak_id.trim()) {
    return { basarili: false, mesaj: 'Mutfak kimliği bulunamadı.' };
  }
  if (!kod || kod.length < 3) {
    return { basarili: false, mesaj: 'Kupon kodu en az 3 karakter olmalıdır.' };
  }
  if (!baslik) {
    return { basarili: false, mesaj: 'Lütfen kupon başlığını yazınız.' };
  }
  if (!Number.isFinite(indirimOrani) || indirimOrani <= 0) {
    return { basarili: false, mesaj: 'İndirim değeri 0’dan büyük olmalıdır.' };
  }
  if (istek.indirimTipi === 'yuzde' && indirimOrani > 75) {
    return { basarili: false, mesaj: 'Yüzde indirim oranı en fazla %75 olabilir.' };
  }

  try {
    const govde: Record<string, unknown> = {
      mutfak_id: istek.mutfak_id.trim(),
      kod,
      baslik,
      indirimTipi: istek.indirimTipi,
      indirimOrani,
      minSepetTutari,
      maksimumIndirim,
      tekKullanimlikMi: Boolean(istek.tekKullanimlikMi),
    };
    if (istek.id) {
      govde.id = istek.id;
    }

    const yanit = await fetch(`${MARIADB_API_URL}?islem=mutfak_kuponu_kaydet`, {
      method: 'POST',
      headers: phpApiBasliklariOlustur(true, 'mutfak'),
      body: JSON.stringify(govde),
    });

    const json = await yanit.json().catch(() => null);
    if (!yanit.ok || json?.durum === 'hata') {
      return {
        basarili: false,
        mesaj: json?.mesaj || `Kupon kaydedilemedi (HTTP ${yanit.status}).`,
      };
    }

    return {
      basarili: true,
      mesaj:
        json?.mesaj ||
        'Kupon talebiniz kaydedildi ve Patron onayına gönderildi. Onaylanana kadar pasif kalacaktır.',
      kupon: json?.veri ? mutfakKuponuNormalizeEt(json.veri) : undefined,
    };
  } catch (hata: any) {
    return {
      basarili: false,
      mesaj: hata?.message || 'Kupon kaydedilirken bağlantı hatası oluştu.',
    };
  }
}

export async function mutfakKuponuDurumGuncelle(parametreler: {
  kupon: MutfakKuponu;
  aktif: boolean;
}): Promise<{ basarili: boolean; mesaj?: string }> {
  const { kupon, aktif } = parametreler;
  if (aktif && !kuponOnayliMi(kupon)) {
    return {
      basarili: false,
      mesaj: 'Yalnızca Patron tarafından onaylanmış kuponlar başlatılabilir.',
    };
  }

  try {
    const yanit = await fetch(`${MARIADB_API_URL}?islem=mutfak_kuponu_durum_guncelle`, {
      method: 'POST',
      headers: phpApiBasliklariOlustur(true, 'mutfak'),
      body: JSON.stringify({
        id: kupon.id,
        mutfak_id: kupon.mutfak_id,
        aktif: Boolean(aktif),
      }),
    });

    const json = await yanit.json().catch(() => null);
    if (!yanit.ok || json?.durum === 'hata') {
      return {
        basarili: false,
        mesaj: json?.mesaj || `Kupon durumu güncellenemedi (HTTP ${yanit.status}).`,
      };
    }

    return {
      basarili: true,
      mesaj: json?.mesaj || (aktif ? 'Kupon yeniden başlatıldı.' : 'Kupon geçici olarak durduruldu.'),
    };
  } catch (hata: any) {
    return {
      basarili: false,
      mesaj: hata?.message || 'Kupon durumu güncellenirken bağlantı hatası oluştu.',
    };
  }
}

export async function mutfakKuponuSil(parametreler: {
  id: string;
  mutfak_id: string;
}): Promise<{ basarili: boolean; mesaj?: string }> {
  try {
    const yanit = await fetch(`${MARIADB_API_URL}?islem=mutfak_kuponu_sil`, {
      method: 'POST',
      headers: phpApiBasliklariOlustur(true, 'mutfak'),
      body: JSON.stringify({
        id: parametreler.id,
        mutfak_id: parametreler.mutfak_id,
      }),
    });

    const json = await yanit.json().catch(() => null);
    if (!yanit.ok || json?.durum === 'hata') {
      return {
        basarili: false,
        mesaj: json?.mesaj || `Kupon silinemedi (HTTP ${yanit.status}).`,
      };
    }

    return {
      basarili: true,
      mesaj: json?.mesaj || 'Kupon başarıyla silindi.',
    };
  } catch (hata: any) {
    return {
      basarili: false,
      mesaj: hata?.message || 'Kupon silinirken bağlantı hatası oluştu.',
    };
  }
}
