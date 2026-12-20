import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import { koleksiyonFiltreliCanliDinle } from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { KacirilanSiparisTipi, KacirilanSiparisKalemiTipi } from '@/src/veritabani/VeriTipleri';
import { mutfakZiliCal, mutfakZiliDurdur } from './MutfakZilServisi';
import {
  androidSiparisSusturulduBildir,
  androidZilSustur,
} from './AndroidKopruServisi';
import { mutfakSesliAnonsYap } from './MutfakSesliAsistanServisi';

const KACIRILAN_SIPARISLER_KOLEKSIYONU = 'kacirilan_siparisler';
const SUSTURULAN_KACIRILAN_ANAHTARI = 'afyon_susturulan_kacirilan_idleri';
const MAKS_SUSTURULAN_KACIRILAN = 200;

function susturulanKacirilanlariYukle(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const ham = window.localStorage.getItem(SUSTURULAN_KACIRILAN_ANAHTARI);
    if (!ham) return new Set();
    const liste = JSON.parse(ham);
    if (Array.isArray(liste)) {
      return new Set(liste.filter((id) => typeof id === 'string' && id.trim().length > 0));
    }
  } catch {}
  return new Set();
}

function susturulanKacirilanlariKaydet(set: Set<string>) {
  if (typeof window === 'undefined') return;
  try {
    const dizi = Array.from(set).slice(-MAKS_SUSTURULAN_KACIRILAN);
    window.localStorage.setItem(SUSTURULAN_KACIRILAN_ANAHTARI, JSON.stringify(dizi));
  } catch {}
}

/**
 * Müşteri adını gizlilik kuralına uygun maskeler (örn: Ahmet Yılmaz -> A*** Y***)
 */
export function musteriAdiMaskele(ad?: string): string {
  if (!ad || !ad.trim()) return 'M*** K***';
  const parcalar = ad.trim().split(/\s+/).filter(Boolean);
  return parcalar
    .map((p) => {
      if (p.length <= 1) return `${p}***`;
      return `${p[0]}***`;
    })
    .join(' ');
}

/**
 * Müşteri telefonunu gizlilik kuralına uygun maskeler (örn: 0542 *** ** 12)
 * Mutfağa ASLA açık telefon gösterilmez!
 */
export function musteriTelefonuMaskele(tel?: string): string {
  if (!tel || !tel.trim()) return '05** *** ** **';
  const rakamlar = tel.replace(/\D/g, '');
  let temiz = rakamlar;
  if (temiz.startsWith('90')) temiz = temiz.slice(2);
  if (!temiz.startsWith('0') && temiz.length === 10) temiz = `0${temiz}`;
  if (temiz.length >= 11) {
    const alanKodu = temiz.slice(0, 4); // 0542
    const sonIki = temiz.slice(-2); // 12
    return `${alanKodu} *** ** ${sonIki}`;
  }
  return '05** *** ** **';
}

/**
 * Ev adresini kesinlikle eler, sadece teslimat mahallesini döndürür.
 * Açık sokak/bina/daire bilgileri gizlilik gereği mutfağa asla iletilmez.
 */
export function teslimatMahallesiAyikla(hamKayit: any): string {
  if (hamKayit?.teslimat_mahalle && typeof hamKayit.teslimat_mahalle === 'string') {
    return hamKayit.teslimat_mahalle.trim();
  }
  if (hamKayit?.mahalle && typeof hamKayit.mahalle === 'string') {
    return hamKayit.mahalle.trim();
  }
  const adresMetni = String(hamKayit?.adres || hamKayit?.acik_adres || hamKayit?.teslimat_adresi || '');
  if (!adresMetni) return 'Afyonkarahisar (Merkez)';

  const mahalleEslesme = adresMetni.match(/([A-ZÇĞİÖŞÜa-zçğıöşü\s]+(?:Mahallesi|Mah\.|Mah))/i);
  if (mahalleEslesme && mahalleEslesme[1]) {
    return mahalleEslesme[1].trim();
  }
  return 'Afyonkarahisar (Merkez)';
}

/**
 * Ham sipariş kalemlerini standart ve güvenli kalem formatına dönüştürür.
 */
export function kacirilanKalemleriAyikla(hamKayit: any): KacirilanSiparisKalemiTipi[] {
  const hamListe = hamKayit?.kalemler || hamKayit?.yemekler || hamKayit?.urunler || hamKayit?.sepet || [];
  if (!Array.isArray(hamListe)) return [];

  return hamListe
    .map((k: any, index: number) => {
      const ad = String(k?.ad || k?.baslik || k?.yemek_adi || k?.isim || '').trim();
      const adet = Math.max(1, Number(k?.adet || k?.miktar || 1));
      const birimFiyat = Math.max(0, Number(k?.birim_fiyat || k?.fiyat || 0));
      const toplamFiyat = Math.max(0, Number(k?.toplam_fiyat || birimFiyat * adet));
      const birim = String(k?.birim || 'Porsiyon');
      const gorselUrl = String(k?.gorsel_url || k?.gorsel || '');

      return {
        id: k?.id || `kalem_${index}`,
        ad,
        adet,
        birim_fiyat: birimFiyat,
        toplam_fiyat: toplamFiyat,
        birim,
        gorsel_url: gorselUrl,
      };
    })
    .filter((k) => k.ad.length > 0);
}

/**
 * Ham Firestore kaydından açık müşteri verilerini tamamen temizleyerek
 * yalnızca maskelenmiş ve güvenli kaçırılan sipariş nesnesi üretir.
 */
export function guvenliKacirilanSiparisOlustur(ham: any): KacirilanSiparisTipi {
  const sepetTutari = Math.max(
    0,
    Number(ham?.sepet_tutari ?? ham?.toplam_tutar ?? ham?.tutar ?? 0)
  );

  const maskeliAd = ham?.musteri_adi_maskeli
    ? String(ham.musteri_adi_maskeli).trim()
    : musteriAdiMaskele(ham?.musteri_adi || ham?.musteriAdi || ham?.ad_soyad);

  const maskeliTel = ham?.musteri_telefon_maskeli
    ? String(ham.musteri_telefon_maskeli).trim()
    : musteriTelefonuMaskele(ham?.musteri_telefon || ham?.telefon);

  const teslimatMahalle = teslimatMahallesiAyikla(ham);
  const kalemler = kacirilanKalemleriAyikla(ham);

  return {
    id: String(ham?.id || `kacirilan_${Date.now()}`),
    mutfak_id: String(ham?.mutfak_id || ham?.mutfakId || ''),
    mutfak_adi: String(ham?.mutfak_adi || ham?.mutfakAdi || ''),
    sepet_tutari: Math.round(sepetTutari * 100) / 100,
    toplam_tutar: Math.round(sepetTutari * 100) / 100,
    musteri_adi_maskeli: maskeliAd,
    musteri_telefon_maskeli: maskeliTel,
    teslimat_mahalle: teslimatMahalle,
    kalemler,
    sebep: ham?.sebep || ham?.kacirilma_nedeni || 'Eksik Evrak / Mutfak Sipariş Alımına Kapalı',
    olusturma_tarihi: ham?.olusturma_tarihi || ham?.tarih || new Date().toISOString(),
  };
}

interface UseMutfakKacirilanSiparislerAyarlar {
  aktifMi?: boolean;
  ekMutfakKimlikleri?: string[];
}

export function useMutfakKacirilanSiparisler(
  mutfakId: string,
  ayarlar: UseMutfakKacirilanSiparislerAyarlar = {}
) {
  const { aktifMi = true, ekMutfakKimlikleri } = ayarlar;
  const ekKimlikAnahtari = (ekMutfakKimlikleri || []).filter(Boolean).join('|');
  const [talepler, setTalepler] = useState<KacirilanSiparisTipi[]>([]);
  const [yeniKacirilanUyarisi, setYeniKacirilanUyarisi] = useState<KacirilanSiparisTipi | null>(null);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [hata, setHata] = useState<string | null>(null);

  const bilinenKacirilanIdleri = useRef<Set<string>>(new Set());
  const susturulanKacirilanIdleriRef = useRef<Set<string>>(susturulanKacirilanlariYukle());
  const aktifKacirilanAlarmAnahtariRef = useRef<string | null>(null);
  const ilkYukleme = useRef<boolean>(true);

  const gecerliKimlikler = useMemo(() => {
    const ekler = ekKimlikAnahtari ? ekKimlikAnahtari.split('|') : [];
    return Array.from(new Set([mutfakId, ...ekler].filter(Boolean) as string[]));
  }, [mutfakId, ekKimlikAnahtari]);

  const kayitBuMutfagaAitMi = useCallback(
    (kayitMutfakId?: string) => {
      if (!kayitMutfakId) return false;
      return gecerliKimlikler.includes(kayitMutfakId);
    },
    [gecerliKimlikler]
  );

  const kacirilanUyarisiKapat = useCallback(() => {
    const anahtar = aktifKacirilanAlarmAnahtariRef.current || undefined;
    aktifKacirilanAlarmAnahtariRef.current = null;
    if (anahtar) {
      if (susturulanKacirilanIdleriRef.current.size >= MAKS_SUSTURULAN_KACIRILAN) {
        const dizi = Array.from(susturulanKacirilanIdleriRef.current).slice(-(MAKS_SUSTURULAN_KACIRILAN - 1));
        susturulanKacirilanIdleriRef.current = new Set(dizi);
      }
      if (!susturulanKacirilanIdleriRef.current.has(anahtar)) {
        susturulanKacirilanIdleriRef.current.add(anahtar);
        susturulanKacirilanlariKaydet(susturulanKacirilanIdleriRef.current);
      }
      androidSiparisSusturulduBildir(anahtar);
    }
    setYeniKacirilanUyarisi(null);
    mutfakZiliDurdur(anahtar);
    androidZilSustur(anahtar);
  }, []);

  useEffect(() => {
    bilinenKacirilanIdleri.current = new Set();
    ilkYukleme.current = true;
    setYeniKacirilanUyarisi(null);

    if (!aktifMi || !mutfakId || !canliFirebaseAktifMi()) {
      setYukleniyor(false);
      return;
    }

    setYukleniyor(true);
    setHata(null);

    const abonelikDurdur = koleksiyonFiltreliCanliDinle<any>(
      KACIRILAN_SIPARISLER_KOLEKSIYONU,
      'mutfak_id',
      'in',
      gecerliKimlikler,
      (tumKayitlar) => {
        try {
          const filtrelenmis = (tumKayitlar || [])
            .filter((kayit) => kayitBuMutfagaAitMi(kayit?.mutfak_id || kayit?.mutfakId))
            .map(guvenliKacirilanSiparisOlustur)
            .sort((a, b) => b.olusturma_tarihi.localeCompare(a.olusturma_tarihi));

          setTalepler(filtrelenmis);
          setYukleniyor(false);

          if (ilkYukleme.current) {
            filtrelenmis.forEach((k) => bilinenKacirilanIdleri.current.add(k.id));
            ilkYukleme.current = false;
            return;
          }

          // Yeni eklenen kaçırılan siparişleri tespit et
          const yeniGelenler = filtrelenmis.filter(
            (k) => !bilinenKacirilanIdleri.current.has(k.id)
          );

          if (yeniGelenler.length > 0) {
            yeniGelenler.forEach((k) => bilinenKacirilanIdleri.current.add(k.id));
            const sonKacirilan = yeniGelenler[0];
            const alarmAnahtari = `kacirilan:${sonKacirilan.id}`;
            if (susturulanKacirilanIdleriRef.current.has(alarmAnahtari)) {
              return;
            }
            aktifKacirilanAlarmAnahtariRef.current = alarmAnahtari;
            setYeniKacirilanUyarisi(sonKacirilan);

            // 🔔 KAÇIRILAN SİPARİŞ ZİLİ ÇAL (kapatılana / susturulana kadar kesintisiz)
            mutfakZiliCal(
              'KAÇIRILAN SİPARİŞ VAR! ⚠️',
              `Bir müşteri ${sonKacirilan.sepet_tutari.toLocaleString('tr-TR')} ₺ tutarında sipariş vermek istedi fakat veremedi!`,
              { kesintisiz: true, siparisId: alarmAnahtari }
            );

            // 🗣️ SESLİ ASİSTAN ANONSU
            mutfakSesliAnonsYap(
              `Dikkat! Bir müşteri ${Math.round(sonKacirilan.sepet_tutari)} liralık sipariş vermek istedi. Dükkan kapalı veya evrak eksik olduğu için sipariş kaçtı!`
            );
          }
        } catch (err: any) {
          console.warn('Kaçırılan siparişleri işleme hatası:', err);
          setHata('Kayıtlar ayrıştırılamadı');
          setYukleniyor(false);
        }
      },
      30
    );

    return () => {
      abonelikDurdur();
    };
  }, [aktifMi, mutfakId, kayitBuMutfagaAitMi]);

  const toplamTutar = useMemo(() => {
    return Math.round(talepler.reduce((toplam, t) => toplam + t.sepet_tutari, 0) * 100) / 100;
  }, [talepler]);

  return {
    kacirilanTalepler: talepler,
    toplamKacirilanSayi: talepler.length,
    toplamKacirilanTutar: toplamTutar,
    yukleniyor,
    hata,
    yeniKacirilanUyarisi,
    kacirilanUyarisiKapat,
  };
}
