import { useState, useEffect, useRef } from 'react';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import {
  aktifSiparisleriCanliDinle,
} from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { mutfakZiliCal, mutfakZiliDurdur } from './MutfakZilServisi';
import {
  androidKopruMevcutMu,
  androidSiparisSusturulduBildir,
  androidZilSustur,
} from './AndroidKopruServisi';
import { mutfakTeslimZiliCal } from '@/src/MalzemeCekmeceleri/MutfakTeslimZili';
import { sekmeAlarmiDurdur } from '@/src/MalzemeCekmeceleri/SekmeAlarmi';
import {
  mutfakSesliAnonsYap,
  yeniSiparisSesliAnonsYap,
} from './MutfakSesliAsistanServisi';

export interface YeniSiparisBildirimi {
  id: string;
  siparisKodu: string;
  musteriAdi: string;
  toplamTutar: number;
  zaman: string;
}

export interface IptalSiparisBildirimi {
  id: string;
  siparisKodu: string;
  musteriAdi: string;
  gerekce: string;
  toplamTutar: number;
  zaman: string;
}

const VARSAYILAN_MUTFAK_KIMLIKLERI = ['m1', 'asci_fatma_01', 'mutfak-fatma-teyze', 'mutfak-1'];
const SUSTURULAN_SIPARIS_ANAHTARI = 'afyon_susturulan_siparis_idleri';
const MAKS_SUSTURULAN_SIPARIS = 200;

function susturulanSiparisleriYukle(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const ham = window.localStorage.getItem(SUSTURULAN_SIPARIS_ANAHTARI);
    if (!ham) return new Set();
    const liste = JSON.parse(ham);
    if (Array.isArray(liste)) {
      return new Set(liste.filter((id) => typeof id === 'string' && id.trim().length > 0));
    }
  } catch {}
  return new Set();
}

function susturulanSiparisleriKaydet(set: Set<string>) {
  if (typeof window === 'undefined') return;
  try {
    const dizi = Array.from(set).slice(-MAKS_SUSTURULAN_SIPARIS);
    window.localStorage.setItem(SUSTURULAN_SIPARIS_ANAHTARI, JSON.stringify(dizi));
  } catch {}
}

export function useMutfakBildirimleri(
  mutfakId: string,
  secenekler?: {
    aktifMi?: boolean;
    ekMutfakKimlikleri?: string[];
    tumMutfaklariDinle?: boolean;
    hariciSiparisler?: any[];
    hariciYukleniyor?: boolean;
  }
) {
  const aktifMi = secenekler?.aktifMi !== false;
  const tumMutfaklariDinle = Boolean(secenekler?.tumMutfaklariDinle);
  const disaridanBesleniyor = secenekler?.hariciSiparisler !== undefined;
  const ekKimliklerAnahtari = (secenekler?.ekMutfakKimlikleri || []).filter(Boolean).join('|');

  const [yeniSiparisUyarisi, setYeniSiparisUyarisi] = useState<YeniSiparisBildirimi | null>(null);
  const [iptalSiparisUyarisi, setIptalSiparisUyarisi] = useState<IptalSiparisBildirimi | null>(null);

  const bilinenSiparisIdleri = useRef<Set<string>>(new Set());
  const bilinenSiparisDurumlari = useRef<Map<string, string>>(new Map());
  const bilinenTeslimEdilenler = useRef<Set<string>>(new Set());
  const bilinenIptalEdilenler = useRef<Set<string>>(new Set());
  const ilkYukleme = useRef<boolean>(true);
  const tekrarZiliRef = useRef<any>(null);
  const aktifUyariSiparisIdRef = useRef<string | null>(null);
  const susturulanSiparisIdleriRef = useRef<Set<string>>(susturulanSiparisleriYukle());
  const bildirimIsleyiciRef = useRef<((liste: any[]) => void) | null>(null);

  const siparisiSusturulanlaraEkle = (siparisId?: string | null) => {
    const temiz = String(siparisId || '').trim();
    if (!temiz) return;
    if (susturulanSiparisIdleriRef.current.size >= MAKS_SUSTURULAN_SIPARIS) {
      const dizi = Array.from(susturulanSiparisIdleriRef.current).slice(-(MAKS_SUSTURULAN_SIPARIS - 1));
      susturulanSiparisIdleriRef.current = new Set(dizi);
    }
    if (!susturulanSiparisIdleriRef.current.has(temiz)) {
      susturulanSiparisIdleriRef.current.add(temiz);
      susturulanSiparisleriKaydet(susturulanSiparisIdleriRef.current);
    }
    androidSiparisSusturulduBildir(temiz);
  };

  const siparisiSusturulanlardanKaldir = (siparisId?: string | null) => {
    const temiz = String(siparisId || '').trim();
    if (!temiz) return;
    if (susturulanSiparisIdleriRef.current.delete(temiz)) {
      susturulanSiparisleriKaydet(susturulanSiparisIdleriRef.current);
    }
  };

  const uyariKapat = () => {
    if (tekrarZiliRef.current) {
      clearInterval(tekrarZiliRef.current);
      tekrarZiliRef.current = null;
    }
    const susturulanId = aktifUyariSiparisIdRef.current || undefined;
    aktifUyariSiparisIdRef.current = null;
    if (susturulanId) {
      siparisiSusturulanlaraEkle(susturulanId);
    }
    mutfakZiliDurdur(susturulanId);
    sekmeAlarmiDurdur();
    androidZilSustur(susturulanId);
    setYeniSiparisUyarisi(null);
  };

  const iptalUyarisiKapat = () => {
    const susturulanId = iptalSiparisUyarisi?.id || aktifUyariSiparisIdRef.current || undefined;
    setIptalSiparisUyarisi(null);
    if (susturulanId) {
      siparisiSusturulanlaraEkle(susturulanId);
    }
    mutfakZiliDurdur(susturulanId);
    sekmeAlarmiDurdur();
    androidZilSustur(susturulanId);
  };

  useEffect(() => {
    bilinenSiparisIdleri.current = new Set();
    bilinenSiparisDurumlari.current = new Map();
    bilinenTeslimEdilenler.current = new Set();
    bilinenIptalEdilenler.current = new Set();
    ilkYukleme.current = true;

    if (!aktifMi || !mutfakId) {
      uyariKapat();
      setIptalSiparisUyarisi(null);
      return;
    }

    const tumGecerliKimlikler = new Set<string>([mutfakId]);
    (ekKimliklerAnahtari ? ekKimliklerAnahtari.split('|') : []).forEach((k) => {
      if (k) tumGecerliKimlikler.add(k);
    });
    const varsayilanMutfakMi = Array.from(tumGecerliKimlikler).some((k) =>
      VARSAYILAN_MUTFAK_KIMLIKLERI.includes(k)
    );
    if (varsayilanMutfakMi) {
      VARSAYILAN_MUTFAK_KIMLIKLERI.forEach((k) => tumGecerliKimlikler.add(k));
    }

    const siparisBuMutfagaAitMi = (sipMutfak?: string) => {
      if (tumMutfaklariDinle) return true;
      if (!sipMutfak) return varsayilanMutfakMi;
      return tumGecerliKimlikler.has(sipMutfak);
    };

    const yeniSiparisBildir = (siparis: any) => {
      const siparisId = String(siparis?.id || '').trim();
      if (siparisId && susturulanSiparisIdleriRef.current.has(siparisId)) {
        return;
      }

      const kod = siparis.siparis_kodu || siparis.siparisKodu || siparisId;
      const tutar = Number(siparis.toplam_tutar || siparis.toplamTutar || siparis.tutar || 0);
      const musteri = siparis.musteri_adi || siparis.musteriAdi || 'Müşteri';

      aktifUyariSiparisIdRef.current = siparisId || null;

      // Mutfak siparişi alana/reddedene kadar KESİNTİSİZ çal (siparisId Android servisi ile senkron)
      mutfakZiliCal(
        'Yeni Mutfak Siparişi! 🔔',
        `#${kod} nolu yeni sipariş geldi (${tutar} ₺). Tencere menünüze eklendi.`,
        { kesintisiz: true, siparisId: siparisId || undefined }
      );
      if (!androidKopruMevcutMu()) {
        yeniSiparisSesliAnonsYap(kod, musteri, tutar);
      }

      // Ekranda canlı uyarı göster
      setYeniSiparisUyarisi({
        id: siparis.id,
        siparisKodu: kod,
        musteriAdi: musteri,
        toplamTutar: tutar,
        zaman: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
      });

      if (tekrarZiliRef.current) {
        clearInterval(tekrarZiliRef.current);
        tekrarZiliRef.current = null;
      }
    };

    const iptalSiparisiBildir = (siparis: any) => {
      const kod = siparis.siparis_kodu || siparis.siparisKodu || siparis.siparisKimligi || siparis.id || '';
      const musteri = siparis.musteri_adi || siparis.musteriAdi || 'Müşteri';
      const gerekce = siparis.iptal_gerekcesi || siparis.durum_aciklamasi || siparis.aciklama || 'Müşteri siparişi iptal etti';
      const tutar = Number(siparis.toplam_tutar || siparis.toplamTutar || siparis.tutar || 0);

      // Devam eden normal zili sustur
      uyariKapat();

      // Acil durum iptal zili çal
      mutfakZiliCal(
        'SİPARİŞ İPTAL EDİLDİ! 🛑',
        `#${kod} nolu sipariş müşteri/patron tarafından iptal edildi! Pişirmeyi durdurun.`,
        { sureSn: 6 }
      );

      // Sesli Asistan Acil Anonsu Yap
      mutfakSesliAnonsYap(`Dikkat! ${kod} nolu sipariş müşteri tarafından iptal edildi. Fırını ve ocağı durdurun!`);

      // Acil İptal Modalı Aç
      setIptalSiparisUyarisi({
        id: siparis.id,
        siparisKodu: kod,
        musteriAdi: musteri,
        gerekce,
        toplamTutar: tutar,
        zaman: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
      });
    };

    // 1. Yerel Olay Dinleyicisi
    const yerelOlayDinle = (e: any) => {
      const sip = e.detail;
      if (!sip) return;
      const sipMutfak = sip.mutfak_id || sip.mutfakId;

      if (siparisBuMutfagaAitMi(sipMutfak)) {
        if (sip.id) {
          bilinenSiparisIdleri.current.add(sip.id);
          bilinenSiparisDurumlari.current.set(sip.id, sip.durum || 'beklemede');
        }
        yeniSiparisBildir(sip);
      }
    };

    const durumDinle = (e: any) => {
      const detay = e.detail;
      if (!detay) return;

      if (detay.durum === 'teslim_edildi') {
        const kod = detay.siparisKodu || detay.siparisKimligi;
        mutfakTeslimZiliCal(kod);
      }

      if (detay.durum === 'iptal' || detay.durum === 'iptal_edildi') {
        const sipId = detay.siparisKimligi || detay.id;
        if (sipId) {
          const dahaOnceBiliniyorMu = bilinenIptalEdilenler.current.has(sipId);
          bilinenIptalEdilenler.current.add(sipId);
          if (detay.iptal_kaynagi !== 'mutfak' && !dahaOnceBiliniyorMu) {
            iptalSiparisiBildir(detay);
          }
        }
      }

      const degisenSiparisId = detay.siparisKimligi || detay.id;
      if (degisenSiparisId && detay.durum && detay.durum !== 'beklemede') {
        siparisiSusturulanlardanKaldir(degisenSiparisId);
      }

      if (
        aktifUyariSiparisIdRef.current &&
        detay.siparisKimligi === aktifUyariSiparisIdRef.current &&
        detay.durum &&
        detay.durum !== 'beklemede'
      ) {
        uyariKapat();
      }
    };

    window.addEventListener('afyon_siparis_eklendi', yerelOlayDinle);
    window.addEventListener('afyon_yeni_mutfak_siparisi', yerelOlayDinle);
    window.addEventListener('afyon_siparis_durum_degisti', durumDinle);

    // 2. Canlı Firebase Firestore Dinleyicisi
    let abonelikDurdur = () => {};
    if (canliFirebaseAktifMi()) {
      const bildirimListesiniIsle = (liste: any[]) => {
        if (!Array.isArray(liste)) return;

        if (ilkYukleme.current) {
          liste.forEach((s) => {
            bilinenSiparisIdleri.current.add(s.id);
            bilinenSiparisDurumlari.current.set(s.id, s.durum);
            if (s.durum === 'teslim_edildi' || s.asama === 'teslim_edildi') {
              bilinenTeslimEdilenler.current.add(s.id);
            }
            if (s.durum === 'iptal' || s.durum === 'iptal_edildi') {
              bilinenIptalEdilenler.current.add(s.id);
            }
          });
          ilkYukleme.current = false;
          return;
        }

        // Değişen ve iptal/teslim durumuna geçen siparişleri denetle
        liste.forEach((s) => {
          const sipMutfak = s.mutfak_id || s.mutfakId;
          if (!siparisBuMutfagaAitMi(sipMutfak)) return;

          const oncekiDurum = bilinenSiparisDurumlari.current.get(s.id);
          bilinenSiparisDurumlari.current.set(s.id, s.durum);

          // İPTAL KONTROLÜ: Önceden aktif olan sipariş müşteri tarafından iptal olduysa (Mutfak kendi iptal ettiyse alarm çalma)
          if (
            (s.durum === 'iptal' || s.durum === 'iptal_edildi') &&
            s.iptal_kaynagi !== 'mutfak' &&
            !bilinenIptalEdilenler.current.has(s.id) &&
            (oncekiDurum === 'beklemede' || oncekiDurum === 'hazirlaniyor' || oncekiDurum === 'paketlendi' || oncekiDurum === 'yolda' || !oncekiDurum)
          ) {
            bilinenIptalEdilenler.current.add(s.id);
            iptalSiparisiBildir(s);
          }

          // TESLİM EDİLDİ KONTROLÜ
          const teslimMi = s.durum === 'teslim_edildi' || s.asama === 'teslim_edildi';
          if (teslimMi && !bilinenTeslimEdilenler.current.has(s.id)) {
            bilinenTeslimEdilenler.current.add(s.id);
            mutfakTeslimZiliCal(s.siparis_kodu || s.id);
          }

          // Sipariş onaylandı/işleme alındıysa kalıcı susturulan listesinden temizle
          if (s.durum && s.durum !== 'beklemede') {
            siparisiSusturulanlardanKaldir(s.id);
          }

          // Açık uyarıdaki sipariş onaylandıysa/iptal edildiyse tekrar zilini sustur
          if (
            aktifUyariSiparisIdRef.current === s.id &&
            s.durum &&
            s.durum !== 'beklemede'
          ) {
            uyariKapat();
          }
        });

        // Yeni eklenen tüm aktif siparişleri bul (iptal/teslim_edildi hariç)
        const yeniGelenler = liste.filter((s) => {
          if (bilinenSiparisIdleri.current.has(s.id)) return false;
          const sipMutfak = s.mutfak_id || s.mutfakId;
          const aktifSiparisMi = s.durum !== 'teslim_edildi' && s.durum !== 'iptal' && s.durum !== 'iptal_edildi';
          return siparisBuMutfagaAitMi(sipMutfak) && aktifSiparisMi;
        });

        if (yeniGelenler.length > 0) {
          yeniGelenler.forEach((s) => {
            bilinenSiparisIdleri.current.add(s.id);
            bilinenSiparisDurumlari.current.set(s.id, s.durum || 'beklemede');
          });
          yeniSiparisBildir(yeniGelenler[0]);
        } else if (aktifUyariSiparisIdRef.current) {
          // Mutfakta onay bekleyen (beklemede) başka sipariş kalmadıysa zili anında sustur
          const bekleyenVarMi = liste.some((s) => {
            const sipMutfak = s.mutfak_id || s.mutfakId;
            return siparisBuMutfagaAitMi(sipMutfak) && (!s.durum || s.durum === 'beklemede');
          });
            if (!bekleyenVarMi) {
            uyariKapat();
          }
        }
      };

      bildirimIsleyiciRef.current = bildirimListesiniIsle;

      if (!disaridanBesleniyor) {
        abonelikDurdur = aktifSiparisleriCanliDinle<any>(
          {
            koleksiyon: 'siparisler',
            mutfakIdleri: tumMutfaklariDinle ? undefined : Array.from(tumGecerliKimlikler),
            maks: 150,
          },
          bildirimListesiniIsle
        );
      }
    } else {
      bildirimIsleyiciRef.current = null;
    }

    return () => {
      bildirimIsleyiciRef.current = null;
      window.removeEventListener('afyon_siparis_eklendi', yerelOlayDinle);
      window.removeEventListener('afyon_yeni_mutfak_siparisi', yerelOlayDinle);
      window.removeEventListener('afyon_siparis_durum_degisti', durumDinle);
      if (tekrarZiliRef.current) clearInterval(tekrarZiliRef.current);
      sekmeAlarmiDurdur();
      abonelikDurdur();
    };
  }, [mutfakId, aktifMi, ekKimliklerAnahtari, tumMutfaklariDinle, disaridanBesleniyor]);

  useEffect(() => {
    if (!disaridanBesleniyor || !aktifMi || !mutfakId || secenekler?.hariciYukleniyor) {
      return;
    }
    if (Array.isArray(secenekler?.hariciSiparisler)) {
      bildirimIsleyiciRef.current?.(secenekler.hariciSiparisler);
    }
  }, [
    disaridanBesleniyor,
    aktifMi,
    mutfakId,
    secenekler?.hariciYukleniyor,
    secenekler?.hariciSiparisler,
  ]);

  return {
    yeniSiparisUyarisi,
    iptalSiparisUyarisi,
    uyariKapat,
    iptalUyarisiKapat
  };
}
