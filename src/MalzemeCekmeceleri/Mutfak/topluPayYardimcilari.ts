import { TopluSiparisPayiTipi } from '@/src/veritabani/VeriTipleri';

export const ODEME_ONAYI_UYARI_METNI =
  'Ödeme onayı bekleniyor — onay gelmeden hazırlığa başlamayın';

export function topluOdemeOnaylandiMi(odemeDurumu?: string | null): boolean {
  const temiz = String(odemeDurumu || '').trim().toLowerCase();
  return (
    temiz === 'odendi' ||
    temiz === 'ödendi' ||
    temiz === 'onaylandi' ||
    temiz === 'onaylandı'
  );
}

export function payMiktariGetir(pay: Partial<TopluSiparisPayiTipi>): number {
  const adaylar = [pay.alinan_miktar, pay.ustlenilen_miktar, pay.miktar];
  for (const ham of adaylar) {
    if (ham === null || ham === undefined) continue;
    const sayi = Number(ham);
    if (Number.isFinite(sayi) && sayi > 0) return sayi;
  }
  return Math.max(
    0,
    Number(pay.alinan_miktar ?? pay.ustlenilen_miktar ?? pay.miktar ?? 0) || 0
  );
}

export function payHakedisGetir(pay: Partial<TopluSiparisPayiTipi>): number {
  const adaylar = [
    pay.toplam_hakedis,
    pay.brut_hakedis,
    pay.hakedis_tutari,
    pay.toplam_tutar,
  ];
  for (const ham of adaylar) {
    if (ham === null || ham === undefined) continue;
    const sayi = Number(ham);
    if (Number.isFinite(sayi) && sayi > 0) return Math.round(sayi * 100) / 100;
  }
  const miktar = payMiktariGetir(pay);
  const birimFiyat = Math.max(0, Number(pay.birim_fiyat ?? 0) || 0);
  if (miktar > 0 && birimFiyat > 0) {
    return Math.round(miktar * birimFiyat * 100) / 100;
  }
  return 0;
}
