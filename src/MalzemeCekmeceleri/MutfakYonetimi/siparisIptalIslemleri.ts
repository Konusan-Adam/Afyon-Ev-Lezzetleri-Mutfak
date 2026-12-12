import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import {
  belgeGetir,
  belgeGuncelle,
  belgeKaydet,
  koleksiyonFiltreliGetir,
} from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { patronBildirimiEkle } from '@/src/MalzemeCekmeceleri/PatronBildirimServisi';
import { yerelSiparisDurumGuncelle } from '@/src/MalzemeCekmeceleri/useMusteriSiparisleri';
import { siparisStokIadeUygula } from '@/src/MalzemeCekmeceleri/Mutfak/gunlukStokIslemleri';
import { hukukiSozlesmeleriGetir } from '@/src/MalzemeCekmeceleri/HukukVeSozlesmeler/hukukDeposu';
import { hukukiDelilDamgalaVeKaydet } from '@/src/MalzemeCekmeceleri/HukukVeSozlesmeler/hukukiDelilServisi';

export async function siparisIptalEt(
  siparisKimligi: string,
  gerekceBaslik: string,
  detayNot?: string,
  siparisKodu?: string
): Promise<boolean> {
  const aciklamaMetni = detayNot && detayNot.trim()
    ? `Sipariş İptal Edildi: ${gerekceBaslik} (${detayNot.trim()})`
    : `Sipariş İptal Edildi: ${gerekceBaslik}`;

  // 1. Yerel depolama ve localStorage güncellemesi
  yerelSiparisDurumGuncelle(siparisKimligi, 'iptal', aciklamaMetni);

  // 2. Canlı Firebase güncellemesi ve stok iadesi (yalnızca gerçek kayıt mevcutsa)
  if (canliFirebaseAktifMi()) {
    try {
      const eslesenBelgeler = new Map<string, any>();
      if (siparisKimligi) {
        const dogrudan = await belgeGetir<any>('siparisler', siparisKimligi);
        if (dogrudan?.id) eslesenBelgeler.set(dogrudan.id, dogrudan);
      }
      const kodAdaylari = Array.from(new Set([siparisKimligi, siparisKodu].filter(Boolean) as string[]));
      if (eslesenBelgeler.size === 0 && kodAdaylari.length > 0) {
        const kodIle = await koleksiyonFiltreliGetir<any>('siparisler', 'siparis_kodu', 'in', kodAdaylari, 5);
        kodIle.forEach((d) => {
          if (d?.id) eslesenBelgeler.set(d.id, d);
        });
      }

      if (eslesenBelgeler.size === 0) {
        console.warn('İptal edilecek sipariş belgesi Firestore’da bulunamadı:', siparisKimligi);
        return false;
      }

      const guncelleme = {
        durum: 'iptal',
        asama: 'iptal',
        iptal_kaynagi: 'mutfak',
        durum_aciklamasi: aciklamaMetni,
        durumAciklamasi: aciklamaMetni,
        iptal_gerekcesi: gerekceBaslik,
        sonGuncelleme: new Date().toLocaleTimeString('tr-TR'),
        guncellenme_zamani: new Date().toISOString()
      };

      for (const [hedefId, mevcutBelge] of eslesenBelgeler.entries()) {
        await siparisStokIadeUygula(hedefId);
        const simdiIso = new Date().toISOString();
        const tamamlananKayit = {
          ...mevcutBelge,
          ...guncelleme,
          id: hedefId,
          iptal_tarihi: simdiIso,
          tamamlanma_tarihi: simdiIso,
          arsivlendi_mi: true,
          arsivlenme_zamani: simdiIso,
        };
        const arsivBasarili = await belgeKaydet('tamamlanan_siparisler', hedefId, tamamlananKayit);
        if (!arsivBasarili) {
          console.warn('İptal edilen sipariş MariaDB tamamlanan_siparisler arşivine yazılamadı:', hedefId);
        }
        await belgeGuncelle('siparisler', hedefId, {
          ...guncelleme,
          iptal_tarihi: simdiIso,
          tamamlanma_tarihi: simdiIso,
          arsivlendi_mi: arsivBasarili,
          ...(arsivBasarili ? { arsivlenme_zamani: simdiIso } : {}),
        });
      }
    } catch (hata) {
      console.warn('Firebase sipariş iptal güncelleme hatası:', hata);
      return false;
    }
  }

  // 3. Mutfak Kaynaklı İptal Zaman Damgası
  try {
    const sozlesmeler = hukukiSozlesmeleriGetir();
    const iptalKosullari = sozlesmeler.iptal_iade_kosullari;
    await hukukiDelilDamgalaVeKaydet({
      islemTuru: 'iptal',
      sozlesmeTuru: 'iptal_iade_kosullari',
      sozlesmeVersiyonu: iptalKosullari?.versiyon || '1.0.0',
      sozlesmeIcerigi: iptalKosullari?.icerik || aciklamaMetni,
      ilgiliKayitId: siparisKodu || siparisKimligi,
      onaylandiMi: true,
      ekDetay: {
        siparisId: siparisKimligi,
        siparisKodu: siparisKodu || siparisKimligi,
        iptalKaynagi: 'mutfak',
        gerekceBaslik,
        detayNot: detayNot?.trim() || '',
      },
    });
  } catch (err) {
    console.warn('Sipariş iptal zaman damgası hatası:', err);
  }

  // 4. Patron Bildirimi Ekle & Ses Çal
  patronBildirimiEkle('iade_talebi', 'Sipariş İptal Edildi ⚠️', `#${(siparisKodu || siparisKimligi).substring(0, 12)} nolu sipariş iptal edildi. Gerekçe: ${gerekceBaslik}`);

  // 5. Global olay tetikle
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('afyon_siparis_durum_degisti', { detail: { siparisKimligi, durum: 'iptal', iptal_kaynagi: 'mutfak' } }));
  }

  return true;
}
