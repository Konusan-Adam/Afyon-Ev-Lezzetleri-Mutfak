import { useEffect, useState } from 'react';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import { koleksiyonuCanliDinle } from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { KuryeCanliKonumVerisi } from '@/src/veritabani/VeriTipleri';

function zamanDamgasiMs(kayit: KuryeCanliKonumVerisi): number {
  const ham = kayit.guncellenme_zamani || kayit.guncellenme_tarihi || '';
  if (!ham) return 0;
  const ms = Date.parse(String(ham));
  return Number.isFinite(ms) ? ms : 0;
}

function metinTemizle(deger: unknown): string {
  return String(deger ?? '').trim();
}

export function sipariseGoreKuryeKonumuBul(
  konumlar: KuryeCanliKonumVerisi[],
  siparis: any
): KuryeCanliKonumVerisi | null {
  if (!siparis || !Array.isArray(konumlar) || konumlar.length === 0) return null;

  const siparisKimlikleri = new Set(
    [siparis.id, siparis.siparis_id, siparis.siparis_kodu, siparis.siparisKodu]
      .map(metinTemizle)
      .filter(Boolean)
  );
  const kuryeId = metinTemizle(siparis.kurye_id || siparis.kuryeId);

  const aktifKonumlar = konumlar.filter((k) => k && k.tamamlandi_mi !== true);

  const siparisEslesmeleri = aktifKonumlar
    .filter((k) => {
      const kSiparisId = metinTemizle(k.siparis_id);
      return Boolean(kSiparisId && siparisKimlikleri.has(kSiparisId));
    })
    .sort((a, b) => zamanDamgasiMs(b) - zamanDamgasiMs(a));

  if (siparisEslesmeleri.length > 0) {
    return siparisEslesmeleri[0];
  }

  if (!kuryeId) return null;

  const kuryeEslesmeleri = aktifKonumlar
    .filter((k) => metinTemizle(k.kurye_id) === kuryeId)
    .sort((a, b) => zamanDamgasiMs(b) - zamanDamgasiMs(a));

  return kuryeEslesmeleri[0] || null;
}

/**
 * Aktif teslimatlar için `kurye_konumlari` koleksiyonunu yalnızca okuma amaçlı canlı dinler.
 * Bu kancadan `kurye_konumlari` koleksiyonuna hiçbir yazma işlemi yapılmaz.
 */
export function useCanliKuryeKonumlari(aktifMi: boolean): KuryeCanliKonumVerisi[] {
  const [konumlar, setKonumlar] = useState<KuryeCanliKonumVerisi[]>([]);

  useEffect(() => {
    if (!aktifMi || !canliFirebaseAktifMi()) {
      setKonumlar([]);
      return;
    }

    const durdur = koleksiyonuCanliDinle<KuryeCanliKonumVerisi>(
      'kurye_konumlari',
      (kayitlar) => {
        setKonumlar(Array.isArray(kayitlar) ? kayitlar : []);
      },
      100
    );

    return () => {
      durdur();
    };
  }, [aktifMi]);

  return konumlar;
}
