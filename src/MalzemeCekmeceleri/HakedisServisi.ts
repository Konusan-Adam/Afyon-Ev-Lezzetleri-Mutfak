import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import {
  belgeGetir,
  belgeKaydet,
  koleksiyonGetir,
  koleksiyonFiltreliGetir,
} from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { KomisyonAyarTipi } from '@/src/veritabani/VeriTipleri';
import { komisyonHesapla } from './komisyonServisi';

export interface HakedisHareketiKaydi {
  id: string;
  siparis_id: string;
  siparis_kodu: string;
  mutfak_id: string;
  toplam_tutar: number;
  teslimat_ucreti: number;
  urun_tutari: number;
  komisyon_orani: number;
  komisyon_tutari: number;
  platform_bedeli: number;
  net_hakedis: number;
  durum: 'tahakkuk_etti';
  tarih: string;
  guncellenme_tarihi?: string;
}

function yuvarlaIkiHane(deger: number): number {
  return Math.round(deger * 100) / 100;
}

export function siparisTutarBilesenleriniCoz(siparis: any): {
  toplamTutar: number;
  teslimatUcreti: number;
  urunTutari: number;
} {
  const toplamTutar = Math.max(
    0,
    yuvarlaIkiHane(Number(siparis?.toplam_tutar ?? siparis?.toplamTutar ?? siparis?.tutar ?? 0) || 0)
  );
  const teslimatUcreti = Math.max(
    0,
    yuvarlaIkiHane(Number(siparis?.teslimat_ucreti ?? siparis?.teslimatUcreti ?? 0) || 0)
  );
  // Kurye teslimat ücreti hiçbir zaman mutfak ürün tutarına dahil edilmez
  const urunTutari = Math.max(0, yuvarlaIkiHane(toplamTutar - teslimatUcreti));

  return { toplamTutar, teslimatUcreti, urunTutari };
}

export function siparisHakedisHesapla(
  siparis: any,
  komisyonAyarlari: KomisyonAyarTipi[] = [],
  mutfakKaydi?: any
) {
  const { toplamTutar, teslimatUcreti, urunTutari } = siparisTutarBilesenleriniCoz(siparis);
  const mutfakId = String(siparis?.mutfak_id || siparis?.mutfakId || mutfakKaydi?.id || '');
  const komisyon = komisyonHesapla(urunTutari, komisyonAyarlari, mutfakId, mutfakKaydi);

  return {
    toplamTutar,
    teslimatUcreti,
    urunTutari,
    komisyonOrani: komisyon.oran,
    komisyonTutari: komisyon.komisyonTutari,
    platformBedeli: komisyon.platformBedeli,
    netHakedis: komisyon.netHakedis,
  };
}

/**
 * Sipariş 'teslim_edildi' durumuna geçtiğinde hakedis_hareketleri koleksiyonuna
 * siparis_id bazlı tekilleştirilmiş tahakkuk kaydı yazar veya günceller.
 */
export async function hakedisHareketiYazVeyaGuncelle(
  siparis: any,
  hazirAyarlar?: KomisyonAyarTipi[],
  hazirMutfakKaydi?: any
): Promise<HakedisHareketiKaydi | null> {
  const siparisId = String(
    siparis?.id || siparis?.siparis_id || siparis?.siparisKodu || siparis?.siparis_kodu || ''
  ).trim();
  if (!siparisId) return null;

  const siparisKodu = String(
    siparis?.siparis_kodu || siparis?.siparisKodu || siparisId
  ).trim();
  const mutfakId = String(
    siparis?.mutfak_id || siparis?.mutfakId || hazirMutfakKaydi?.id || hazirMutfakKaydi?.kimlik || ''
  ).trim();

  let ayarlar = hazirAyarlar;
  let mutfakKaydi = hazirMutfakKaydi;

  if (canliFirebaseAktifMi()) {
    if (!ayarlar) {
      ayarlar = await koleksiyonGetir<KomisyonAyarTipi>('komisyon_ayarlari').catch(() => []);
    }
    if (!mutfakKaydi && mutfakId) {
      mutfakKaydi = await belgeGetir<any>('mutfaklar', mutfakId).catch(() => null);
    }
  }

  const hesap = siparisHakedisHesapla(siparis, ayarlar || [], mutfakKaydi);

  let hedefBelgeId = siparisId;
  let oncekiTarih = '';

  if (canliFirebaseAktifMi()) {
    try {
      let mevcutKayit = await belgeGetir<any>('hakedis_hareketleri', siparisId);
      if (!mevcutKayit) {
        const eslesenler = await koleksiyonFiltreliGetir<any>(
          'hakedis_hareketleri',
          'siparis_id',
          '==',
          siparisId,
          1
        );
        mevcutKayit = eslesenler[0] || null;
      }
      if (mevcutKayit?.id) {
        hedefBelgeId = String(mevcutKayit.id);
        oncekiTarih = String(mevcutKayit.tarih || '');
      }
    } catch {}
  }

  const simdi = new Date().toISOString();
  const kayit: HakedisHareketiKaydi = {
    id: hedefBelgeId,
    siparis_id: siparisId,
    siparis_kodu: siparisKodu,
    mutfak_id: mutfakId,
    toplam_tutar: hesap.toplamTutar,
    teslimat_ucreti: hesap.teslimatUcreti,
    urun_tutari: hesap.urunTutari,
    komisyon_orani: hesap.komisyonOrani,
    komisyon_tutari: hesap.komisyonTutari,
    platform_bedeli: hesap.platformBedeli,
    net_hakedis: hesap.netHakedis,
    durum: 'tahakkuk_etti',
    tarih: oncekiTarih || simdi,
    guncellenme_tarihi: simdi,
  };

  if (canliFirebaseAktifMi()) {
    await belgeKaydet('hakedis_hareketleri', hedefBelgeId, kayit);
  }

  return kayit;
}
