import { KomisyonAyarTipi } from '@/src/veritabani/VeriTipleri';

export type GirisUcretiDurumu = 'hakedisten_kesilecek' | 'odendi' | 'muaf';

export interface CozulenMutfakFinansKurali {
  komisyonOrani: number;
  platformSabitUcret: number;
  kaynak: 'mutfak_ozel_ayar' | 'mutfak_belgesi' | 'genel_ayar' | 'varsayilan';
  girisUcreti: number;
  girisUcretiDurumu: GirisUcretiDurumu;
}

const VARSAYILAN_KOMISYON_ORANI = 10;

function gecerliSayiOku(deger: unknown): number | null {
  if (deger === undefined || deger === null || deger === '') return null;
  const sayi = Number(deger);
  return Number.isFinite(sayi) && sayi >= 0 ? sayi : null;
}

function girisDurumuNormalizeEt(
  hamDurum: unknown,
  girisUcreti: number
): GirisUcretiDurumu {
  if (
    hamDurum === 'hakedisten_kesilecek' ||
    hamDurum === 'odendi' ||
    hamDurum === 'muaf'
  ) {
    return hamDurum;
  }
  return girisUcreti > 0 ? 'hakedisten_kesilecek' : 'muaf';
}

/**
 * Süper Admin ile birebir uyumlu komisyon ve giriş ücreti öncelik sırası:
 * 1) komisyon_ayarlari içinde tip === 'mutfak' ve hedefId === mutfakId (aktif_mi === true)
 * 2) mutfaklar/{mutfakId} belgesindeki komisyon_orani
 * 3) komisyon_ayarlari içinde tip === 'genel' (aktif_mi === true)
 * 4) hiçbiri yoksa varsayılan %10
 */
export function mutfakFinansKuraliCoz(
  ayarlar: KomisyonAyarTipi[],
  mutfakId: string,
  mutfakKaydi?: any,
  ekKimlikler: string[] = []
): CozulenMutfakFinansKurali {
  const aktifAyarlar = (ayarlar || []).filter((a) => a && a.aktif_mi === true);
  const kimlikSeti = new Set(
    [mutfakId, mutfakKaydi?.id, mutfakKaydi?.kimlik, ...ekKimlikler].filter(
      Boolean
    ) as string[]
  );

  const mutfakAyari = aktifAyarlar.find(
    (a) => a.tip === 'mutfak' && Boolean(a.hedefId) && kimlikSeti.has(String(a.hedefId))
  );
  const genelAyari = aktifAyarlar.find((a) => a.tip === 'genel');

  let komisyonOrani = VARSAYILAN_KOMISYON_ORANI;
  let platformSabitUcret = 0;
  let kaynak: CozulenMutfakFinansKurali['kaynak'] = 'varsayilan';

  const mutfakBelgeOrani = gecerliSayiOku(
    mutfakKaydi?.komisyon_orani ?? mutfakKaydi?.komisyonOrani
  );

  if (mutfakAyari) {
    komisyonOrani = gecerliSayiOku(mutfakAyari.oran) ?? VARSAYILAN_KOMISYON_ORANI;
    platformSabitUcret = gecerliSayiOku(mutfakAyari.platformSabitUcret) ?? 0;
    kaynak = 'mutfak_ozel_ayar';
  } else if (mutfakBelgeOrani !== null) {
    komisyonOrani = mutfakBelgeOrani;
    platformSabitUcret =
      gecerliSayiOku(mutfakKaydi?.platformSabitUcret ?? mutfakKaydi?.platform_sabit_ucret) ??
      gecerliSayiOku(genelAyari?.platformSabitUcret) ??
      0;
    kaynak = 'mutfak_belgesi';
  } else if (genelAyari) {
    komisyonOrani = gecerliSayiOku(genelAyari.oran) ?? VARSAYILAN_KOMISYON_ORANI;
    platformSabitUcret = gecerliSayiOku(genelAyari.platformSabitUcret) ?? 0;
    kaynak = 'genel_ayar';
  }

  const girisUcreti =
    gecerliSayiOku(mutfakAyari?.girisUcreti ?? mutfakAyari?.giris_ucreti) ??
    gecerliSayiOku(mutfakKaydi?.girisUcreti ?? mutfakKaydi?.giris_ucreti) ??
    gecerliSayiOku(genelAyari?.girisUcreti ?? genelAyari?.giris_ucreti) ??
    0;

  const hamDurum =
    mutfakAyari?.girisUcretiDurumu ??
    mutfakAyari?.giris_ucreti_durumu ??
    mutfakKaydi?.girisUcretiDurumu ??
    mutfakKaydi?.giris_ucreti_durumu ??
    genelAyari?.girisUcretiDurumu ??
    genelAyari?.giris_ucreti_durumu;

  const girisUcretiDurumu = girisDurumuNormalizeEt(hamDurum, girisUcreti);

  return {
    komisyonOrani,
    platformSabitUcret,
    kaynak,
    girisUcreti: Math.round(girisUcreti * 100) / 100,
    girisUcretiDurumu,
  };
}

export const komisyonHesapla = (
  tutar: number,
  ayarlar: KomisyonAyarTipi[],
  mutfakId: string,
  mutfakKaydi?: any,
  teslimatUcreti: number = 0
) => {
  const kural = mutfakFinansKuraliCoz(ayarlar, mutfakId, mutfakKaydi);
  const gecerliTeslimat = Math.max(0, Number(teslimatUcreti) || 0);
  const urunTutari = Math.max(
    0,
    Math.round((Math.max(0, Number(tutar) || 0) - gecerliTeslimat) * 100) / 100
  );
  const komisyonTutari = Math.round(((urunTutari * kural.komisyonOrani) / 100) * 100) / 100;
  const platformBedeli = Math.round(kural.platformSabitUcret * 100) / 100;
  const netHakedis = Math.round((urunTutari - komisyonTutari - platformBedeli) * 100) / 100;

  return {
    oran: kural.komisyonOrani,
    urunTutari,
    komisyonTutari,
    platformBedeli,
    netHakedis,
  };
};
