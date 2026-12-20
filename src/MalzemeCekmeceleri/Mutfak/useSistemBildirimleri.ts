import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { SistemBildirimiTipi } from '@/src/veritabani/VeriTipleri';
import {
  mariadbDegisiklikDinle,
  mariadbSistemBildirimOkumalariGetir,
  mariadbSistemBildirimiOkunduIsaretle,
  mariadbSistemBildirimleriGetir,
} from '@/src/veritabani/MariaDBApiServisi';
import { kesintisizZilCaliyorMu, mutfakZiliCal } from './MutfakZilServisi';

export interface SistemBildirimiGorunumu extends SistemBildirimiTipi {
  okunduMu: boolean;
}

interface UseSistemBildirimleriSecenekler {
  aktifMi?: boolean;
  ekMutfakKimlikleri?: string[];
}

const OKUNAN_ONBELLEK_ON_EKI = 'afyon_sistem_bildirim_okunanlar_';
const SES_CALINAN_ON_EKI = 'afyon_sistem_bildirim_ses_calinan_';
const MAKS_YEREL_KAYIT = 200;

function yerelSetYukle(anahtar: string): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const ham = window.localStorage.getItem(anahtar);
    if (!ham) return new Set();
    const dizi = JSON.parse(ham);
    if (Array.isArray(dizi)) {
      return new Set(dizi.filter((x) => typeof x === 'string' && x.trim().length > 0));
    }
  } catch {}
  return new Set();
}

function yerelSetKaydet(anahtar: string, set: Set<string>): void {
  if (typeof window === 'undefined') return;
  try {
    const kirpilmis = Array.from(set).slice(-MAKS_YEREL_KAYIT);
    window.localStorage.setItem(anahtar, JSON.stringify(kirpilmis));
  } catch {}
}

function bildirimGecerliMi(
  bildirim: SistemBildirimiTipi,
  gecerliKimlikler: string[],
  simdiMs: number
): boolean {
  if (!bildirim.aktif) return false;

  if (bildirim.hedef_rol !== 'tumu' && bildirim.hedef_rol !== 'mutfak') {
    return false;
  }

  const hedefId = String(bildirim.hedef_id || '').trim();
  if (hedefId && hedefId !== 'tumu' && !gecerliKimlikler.includes(hedefId)) {
    return false;
  }

  if (bildirim.baslangic_tarihi) {
    const basMs = Date.parse(bildirim.baslangic_tarihi);
    if (Number.isFinite(basMs) && basMs > simdiMs) {
      return false;
    }
  }

  if (bildirim.bitis_tarihi) {
    const bitMs = Date.parse(bildirim.bitis_tarihi);
    if (Number.isFinite(bitMs) && bitMs <= simdiMs) {
      return false;
    }
  }

  return true;
}

export function useSistemBildirimleri(
  mutfakId: string,
  secenekler: UseSistemBildirimleriSecenekler = {}
) {
  const { aktifMi = true, ekMutfakKimlikleri } = secenekler;
  const ekKimlikAnahtari = (ekMutfakKimlikleri || []).filter(Boolean).join('|');

  const [hamBildirimler, setHamBildirimler] = useState<SistemBildirimiTipi[]>([]);
  const [okunanIdler, setOkunanIdler] = useState<Set<string>>(() =>
    yerelSetYukle(`${OKUNAN_ONBELLEK_ON_EKI}${mutfakId || 'genel'}`)
  );
  const [yukleniyor, setYukleniyor] = useState<boolean>(false);

  const sesCalinanIdlerRef = useRef<Set<string>>(
    yerelSetYukle(`${SES_CALINAN_ON_EKI}${mutfakId || 'genel'}`)
  );

  const gecerliKimlikler = useMemo(() => {
    const ekler = ekKimlikAnahtari ? ekKimlikAnahtari.split('|') : [];
    return Array.from(new Set([mutfakId, ...ekler].filter(Boolean) as string[]));
  }, [mutfakId, ekKimlikAnahtari]);

  useEffect(() => {
    setOkunanIdler(yerelSetYukle(`${OKUNAN_ONBELLEK_ON_EKI}${mutfakId || 'genel'}`));
    sesCalinanIdlerRef.current = yerelSetYukle(
      `${SES_CALINAN_ON_EKI}${mutfakId || 'genel'}`
    );
  }, [mutfakId]);

  const bildirimleriGetir = useCallback(
    async (sessiz = true) => {
      if (!aktifMi || !mutfakId) return;
      if (!sessiz) setYukleniyor(true);
      try {
        const [liste, okumalar] = await Promise.all([
          mariadbSistemBildirimleriGetir(),
          mariadbSistemBildirimOkumalariGetir(gecerliKimlikler),
        ]);

        const simdiMs = Date.now();
        const suzulmus = liste
          .filter((b) => bildirimGecerliMi(b, gecerliKimlikler, simdiMs))
          .sort((a, b) =>
            String(b.olusturma_tarihi || b.guncellenme_zamani || b.id).localeCompare(
              String(a.olusturma_tarihi || a.guncellenme_zamani || a.id)
            )
          );

        const birlesikOkunan = yerelSetYukle(`${OKUNAN_ONBELLEK_ON_EKI}${mutfakId}`);
        okumalar.forEach((o) => {
          if (o.okundu_mu !== 0 && o.okundu_mu !== false) {
            birlesikOkunan.add(o.bildirim_id);
          }
        });
        yerelSetKaydet(`${OKUNAN_ONBELLEK_ON_EKI}${mutfakId}`, birlesikOkunan);

        setOkunanIdler(new Set(birlesikOkunan));
        setHamBildirimler(suzulmus);

        // Öncelik kısıtlaması olmaksızın (normal/bilgi/yüksek/acil tümü) yeni okunmamış bildirimde ses çal
        const sesCalinacak = suzulmus.find((b) => {
          return (
            !birlesikOkunan.has(b.id) &&
            !sesCalinanIdlerRef.current.has(b.id)
          );
        });

        if (sesCalinacak) {
          sesCalinanIdlerRef.current.add(sesCalinacak.id);
          suzulmus.forEach((b) => {
            sesCalinanIdlerRef.current.add(b.id);
          });
          yerelSetKaydet(`${SES_CALINAN_ON_EKI}${mutfakId}`, sesCalinanIdlerRef.current);

          const acilVeyaYuksek =
            sesCalinacak.oncelik === 'acil' ||
            sesCalinacak.oncelik === 'yuksek' ||
            sesCalinacak.oncelik === 'yüksek';

          if (!kesintisizZilCaliyorMu()) {
            mutfakZiliCal(
              sesCalinacak.baslik || '📢 Yeni Sistem Bildirimi',
              sesCalinacak.mesaj || 'Merkezi sistemden yeni bildiriminiz var.',
              {
                sureSn: acilVeyaYuksek ? 5 : 3,
                kesintisiz: false,
                siparisId: `sistem:${sesCalinacak.id}`,
              }
            );
          }
        }
      } finally {
        setYukleniyor(false);
      }
    },
    [aktifMi, mutfakId, gecerliKimlikler]
  );

  useEffect(() => {
    if (!aktifMi || !mutfakId) {
      setHamBildirimler([]);
      return;
    }

    void bildirimleriGetir(true);

    const zamanlayici = window.setInterval(() => {
      void bildirimleriGetir(true);
    }, 15_000);

    const fcmDinleyici = () => {
      void bildirimleriGetir(true);
    };
    window.addEventListener('afyon_fcm_bildirim', fcmDinleyici);
    window.addEventListener('afyon_fcm_bildirim_geldi', fcmDinleyici);

    const bildirimAbonelik = mariadbDegisiklikDinle('sistem_bildirimleri', () => {
      void bildirimleriGetir(true);
    });
    const okumaAbonelik = mariadbDegisiklikDinle('sistem_bildirim_okumalari', () => {
      void bildirimleriGetir(true);
    });

    return () => {
      window.clearInterval(zamanlayici);
      window.removeEventListener('afyon_fcm_bildirim', fcmDinleyici);
      window.removeEventListener('afyon_fcm_bildirim_geldi', fcmDinleyici);
      bildirimAbonelik();
      okumaAbonelik();
    };
  }, [aktifMi, mutfakId, bildirimleriGetir]);

  const bildirimler: SistemBildirimiGorunumu[] = useMemo(
    () =>
      hamBildirimler.map((b) => ({
        ...b,
        okunduMu: okunanIdler.has(b.id),
      })),
    [hamBildirimler, okunanIdler]
  );

  const okunmamisSayi = useMemo(
    () => bildirimler.filter((b) => !b.okunduMu).length,
    [bildirimler]
  );

  const acilOkunmamisVarMi = useMemo(
    () =>
      bildirimler.some(
        (b) => !b.okunduMu && (b.oncelik === 'acil' || b.oncelik === 'yuksek')
      ),
    [bildirimler]
  );

  const okunduIsaretle = useCallback(
    async (bildirimId: string) => {
      if (!bildirimId || !mutfakId) return;
      setOkunanIdler((onceki) => {
        const yeni = new Set(onceki);
        yeni.add(bildirimId);
        yerelSetKaydet(`${OKUNAN_ONBELLEK_ON_EKI}${mutfakId}`, yeni);
        return yeni;
      });
      await mariadbSistemBildirimiOkunduIsaretle(bildirimId, mutfakId);
    },
    [mutfakId]
  );

  const tumunuOkunduIsaretle = useCallback(async () => {
    if (!mutfakId) return;
    const okunmayanlar = bildirimler.filter((b) => !b.okunduMu);
    if (okunmayanlar.length === 0) return;

    setOkunanIdler((onceki) => {
      const yeni = new Set(onceki);
      okunmayanlar.forEach((b) => yeni.add(b.id));
      yerelSetKaydet(`${OKUNAN_ONBELLEK_ON_EKI}${mutfakId}`, yeni);
      return yeni;
    });

    await Promise.all(
      okunmayanlar.map((b) => mariadbSistemBildirimiOkunduIsaretle(b.id, mutfakId))
    );
  }, [mutfakId, bildirimler]);

  return {
    bildirimler,
    okunmamisSayi,
    acilOkunmamisVarMi,
    yukleniyor,
    yenile: () => bildirimleriGetir(false),
    okunduIsaretle,
    tumunuOkunduIsaretle,
  };
}
