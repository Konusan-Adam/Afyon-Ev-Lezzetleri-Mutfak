import { useState, useEffect, useMemo, useRef } from 'react';
import { HakedisCekimTalebi } from '@/src/veritabani/GercekVeriYardimcisi';
import { 
  koleksiyonuCanliDinle, 
  koleksiyonFiltreliCanliDinle,
  belgeKaydet,
  belgeSil
} from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { patronBildirimiEkle } from './PatronBildirimServisi';
import { hukukiDelilDamgalaVeKaydet } from '@/src/MalzemeCekmeceleri/HukukVeSozlesmeler/hukukiDelilServisi';

export const BASLANGIC_HAKEDIS_TALEPLERI: HakedisCekimTalebi[] = [];

export function useCanliHakedisTalepleri(mutfakKimlikleri?: string[]) {
  const [talepler, setTalepler] = useState<HakedisCekimTalebi[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const sahteKayitTemizlendiRef = useRef(false);

  const mutfakKimlikAnahtari = (mutfakKimlikleri || []).filter(Boolean).join('|');
  const temizKimlikler = useMemo(
    () => (mutfakKimlikAnahtari ? Array.from(new Set(mutfakKimlikAnahtari.split('|'))) : []),
    [mutfakKimlikAnahtari]
  );

  useEffect(() => {
    let aktif = true;
    const kimlikFiltresiBekleniyor = mutfakKimlikleri !== undefined && temizKimlikler.length === 0;
    if (kimlikFiltresiBekleniyor) {
      setTalepler([]);
      setYukleniyor(false);
      return;
    }

    setYukleniyor(true);

    const listeyiIsle = (guncel: HakedisCekimTalebi[]) => {
      if (!aktif) return;
      if (!sahteKayitTemizlendiRef.current && guncel?.some((t) => t.id === 'hak-1' || t.id === 'hak-2')) {
        sahteKayitTemizlendiRef.current = true;
        void (async () => {
          if (guncel.some((t) => t.id === 'hak-1')) {
            await belgeSil('hakedis_talepleri', 'hak-1').catch(() => {});
          }
          if (guncel.some((t) => t.id === 'hak-2')) {
            await belgeSil('hakedis_talepleri', 'hak-2').catch(() => {});
          }
        })();
      }
      const gercekTalepler = (guncel || []).filter((t) => t.id !== 'hak-1' && t.id !== 'hak-2');
      setTalepler(gercekTalepler);
      setYukleniyor(false);
    };

    const abonelikDurdur =
      temizKimlikler.length > 0
        ? koleksiyonFiltreliCanliDinle<HakedisCekimTalebi>(
            'hakedis_talepleri',
            'mutfak_id',
            'in',
            temizKimlikler,
            listeyiIsle,
            100
          )
        : koleksiyonuCanliDinle<HakedisCekimTalebi>('hakedis_talepleri', listeyiIsle, 100);

    return () => {
      aktif = false;
      abonelikDurdur();
    };
  }, [temizKimlikler, mutfakKimlikleri === undefined]);

  const talepDurumGuncelle = async (talepId: string, yeniDurum: 'odendi' | 'reddedildi' | 'beklemede', not?: string): Promise<boolean> => {
    const guncel = talepler.find(t => t.id === talepId);
    if (!guncel) return false;

    const paket = {
      ...guncel,
      durum: yeniDurum,
      odeme_tarihi: yeniDurum === 'odendi' ? new Date().toLocaleString('tr-TR') : guncel.odeme_tarihi,
      red_gerekcesi: yeniDurum === 'reddedildi' ? not : undefined
    };

    setTalepler(onceki => onceki.map(t => t.id === talepId ? paket : t));

    try {
      await belgeKaydet('hakedis_talepleri', talepId, paket);
      return true;
    } catch (err) {
      console.warn('Hakediş durum güncelleme hatası:', err);
      return false;
    }
  };

  const yeniTalepOlustur = async (yeni: HakedisCekimTalebi): Promise<boolean> => {
    setTalepler(onceki => [yeni, ...onceki]);
    try {
      const kayitBasarili = await belgeKaydet('hakedis_talepleri', yeni.id, yeni);
      if (!kayitBasarili) {
        setTalepler(onceki => onceki.filter(t => t.id !== yeni.id));
        return false;
      }
      await hukukiDelilDamgalaVeKaydet({
        islemTuru: 'hakedis',
        sozlesmeTuru: 'mutfak_hakedis_talebi',
        sozlesmeVersiyonu: '1.0.0',
        sozlesmeIcerigi: yeni.aciklama || `${yeni.mutfak_adi || 'Mutfak'} ${yeni.tutar} TL hakediş çekim talebi`,
        ilgiliKayitId: yeni.id,
        onaylandiMi: true,
        ekDetay: {
          talepId: yeni.id,
          rolTipi: yeni.rol_tipi || 'mutfak',
          mutfakId: yeni.mutfak_id || '',
          mutfakAdi: yeni.mutfak_adi || '',
          eposta: yeni.eposta || '',
          tutar: Number(yeni.tutar) || 0,
          bankaAdi: yeni.banka_adi || '',
          ibanSon4: String(yeni.iban || '').replace(/\s+/g, '').slice(-4),
        },
      });
      patronBildirimiEkle(
        'hakedis_talebi',
        'Yeni Hakediş Çekim Talebi 💰',
        `${yeni.mutfak_adi || 'Mutfak / Kurye'} tarafından ${yeni.tutar} ₺ hakediş çekim talebi iletildi.`,
        yeni.id
      );
      return true;
    } catch (err) {
      console.warn('Yeni hakediş talebi kaydetme hatası:', err);
      setTalepler(onceki => onceki.filter(t => t.id !== yeni.id));
      return false;
    }
  };

  return {
    talepler,
    yukleniyor,
    talepDurumGuncelle,
    yeniTalepOlustur
  };
}
