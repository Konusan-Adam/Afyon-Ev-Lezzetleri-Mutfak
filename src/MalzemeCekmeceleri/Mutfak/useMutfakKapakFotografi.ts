import { useState } from 'react';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import { belgeKaydet, koleksiyonGetir } from '@/src/veritabani/FirebaseKoleksiyonServisi';

export interface MutfakKapakAyarlari {
  gorsel_url: string;
  kapak_konum_x: number;
  kapak_konum_y: number;
  kapak_yakinlastirma: number;
}

const ESKI_UYGULAMA_LOGOSU = '/assets/aistudio/image_48081a60_bc73ebae.jpg';

export function gecerliMutfakKapakUrl(url: unknown): string {
  const temiz = String(url || '').trim();
  if (!temiz || temiz === ESKI_UYGULAMA_LOGOSU || temiz.endsWith(ESKI_UYGULAMA_LOGOSU)) {
    return '';
  }
  return temiz;
}

export function sinirlaYuzde(deger: unknown, varsayilan = 50): number {
  const sayi = Number(deger);
  if (!Number.isFinite(sayi)) return varsayilan;
  return Math.min(100, Math.max(0, Math.round(sayi)));
}

export function sinirlaYakinlastirma(deger: unknown, varsayilan = 1): number {
  const sayi = Number(deger);
  if (!Number.isFinite(sayi)) return varsayilan;
  return Math.min(2, Math.max(1, Math.round(sayi * 100) / 100));
}

export function mutfakKaydindanKapakOku(mutfakKaydi: any): MutfakKapakAyarlari {
  return {
    gorsel_url: gecerliMutfakKapakUrl(mutfakKaydi?.gorsel_url),
    kapak_konum_x: sinirlaYuzde(mutfakKaydi?.kapak_konum_x, 50),
    kapak_konum_y: sinirlaYuzde(mutfakKaydi?.kapak_konum_y, 50),
    kapak_yakinlastirma: sinirlaYakinlastirma(mutfakKaydi?.kapak_yakinlastirma, 1),
  };
}

export function useMutfakKapakFotografi(mutfakId: string, mutfakKaydi: any) {
  const [kaydediliyor, setKaydediliyor] = useState(false);

  const mevcutAyarlar = mutfakKaydindanKapakOku(mutfakKaydi);

  const hedefMutfakIdBul = async (): Promise<string> => {
    const kayitId = mutfakKaydi?.id || mutfakKaydi?.kimlik;
    if (kayitId) return kayitId;
    if (!canliFirebaseAktifMi()) return mutfakId;

    const mutfaklar = await koleksiyonGetir<any>('mutfaklar');
    const eslesen = mutfaklar.find(
      (m) => m.id === mutfakId || m.kimlik === mutfakId || m.sahip_id === mutfakId
    );
    return eslesen?.id || eslesen?.kimlik || mutfakId;
  };

  const kapakKaydet = async (girdi: MutfakKapakAyarlari): Promise<boolean> => {
    if (!mutfakId) return false;
    setKaydediliyor(true);

    const guncelVeri: MutfakKapakAyarlari = {
      gorsel_url: gecerliMutfakKapakUrl(girdi.gorsel_url),
      kapak_konum_x: sinirlaYuzde(girdi.kapak_konum_x, 50),
      kapak_konum_y: sinirlaYuzde(girdi.kapak_konum_y, 50),
      kapak_yakinlastirma: sinirlaYakinlastirma(girdi.kapak_yakinlastirma, 1),
    };

    try {
      localStorage.setItem(`mutfak_kapak_${mutfakId}`, JSON.stringify(guncelVeri));
      if (canliFirebaseAktifMi()) {
        const hedefId = await hedefMutfakIdBul();
        if (!hedefId || hedefId === 'yonetici_patron_01') return false;
        const ok = await belgeKaydet('mutfaklar', hedefId, guncelVeri);
        if (!ok) return false;
      }
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('afyon_mutfak_kapak_guncellendi'));
      }
      return true;
    } catch (err) {
      console.warn('Mutfak kapak fotoğrafı kaydedilemedi:', err);
      return false;
    } finally {
      setKaydediliyor(false);
    }
  };

  return {
    mevcutAyarlar,
    kaydediliyor,
    kapakKaydet,
  };
}
