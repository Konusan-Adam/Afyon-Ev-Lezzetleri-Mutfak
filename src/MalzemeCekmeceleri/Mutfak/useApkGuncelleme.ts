import { useState, useEffect, useCallback } from 'react';
import {
  androidKopruMevcutMu,
  androidUygulamaSurumu,
  androidApkGuncelle,
} from './AndroidKopruServisi';
import { apiYoluOlustur } from '../apiAdresiYardimcisi';

const GITHUB_REPO = 'Konusan-Adam/Afyon-Ev-Lezzetleri-Mutfak';
const GITHUB_LATEST_API = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`;

function surumSayilariCikar(metin: string): number[] {
  if (!metin) return [0, 0, 0];
  const temiz = metin.replace(/^[^\d]*/, '');
  const eslesme = temiz.match(/\d+(\.\d+)*/);
  if (!eslesme) return [0, 0, 0];
  const parcalar = eslesme[0].split('.').map((n) => parseInt(n, 10) || 0);
  while (parcalar.length < 3) parcalar.push(0);
  return parcalar;
}

function surumKarsilastir(yeni: string, mevcut: string): number {
  const a = surumSayilariCikar(yeni);
  const b = surumSayilariCikar(mevcut);
  const max = Math.max(a.length, b.length);
  for (let i = 0; i < max; i++) {
    const x = a[i] || 0;
    const y = b[i] || 0;
    if (x > y) return 1;
    if (x < y) return -1;
  }
  return 0;
}

export interface ApkGuncellemeDurumu {
  guncellemeVar: boolean;
  mevcutSurum: string;
  yeniSurum: string;
  surumNotu: string;
  indirmeUrl: string;
  indiriliyor: boolean;
  yuzde: number;
  durumMesaji: string | null;
  hata: string | null;
  guncellemeyiBaslat: () => void;
  kapat: () => void;
}

export function useApkGuncelleme(): ApkGuncellemeDurumu {
  const [guncellemeVar, setGuncellemeVar] = useState(false);
  const [kapatildi, setKapatildi] = useState(false);
  const [mevcutSurum, setMevcutSurum] = useState('1.0.0');
  const [yeniSurum, setYeniSurum] = useState('');
  const [surumNotu, setSurumNotu] = useState('');
  const [indirmeUrl, setIndirmeUrl] = useState('');
  const [indiriliyor, setIndiriliyor] = useState(false);
  const [yuzde, setYuzde] = useState(0);
  const [durumMesaji, setDurumMesaji] = useState<string | null>(null);
  const [hata, setHata] = useState<string | null>(null);

  useEffect(() => {
    if (!androidKopruMevcutMu()) return;

    const kurulu = androidUygulamaSurumu();
    setMevcutSurum(kurulu);

    let iptal = false;

    const kontrolEt = async () => {
      try {
        const yoksayilanZamanStr = localStorage.getItem('afyon_apk_guncelleme_yoksayildi_zamani');
        const yoksayilanSurum = localStorage.getItem('afyon_apk_guncelleme_yoksayildi_surum');

        let adaySurum = '';
        let adayNot = '';
        let adayUrl = '';

        // 1. ÖNCELİK: Canlı Sunucudaki apk-meta.json kontrolü
        try {
          const metaUrl = apiYoluOlustur('/apk-meta.json');
          const metaRes = await fetch(metaUrl, { cache: 'no-store' });
          if (metaRes.ok) {
            const meta = await metaRes.json();
            if (meta?.version) {
              const sunucuVer = String(meta.version).trim().replace(/^v/i, '');
              const fark = surumKarsilastir(sunucuVer, kurulu);
              // MUTLAK ŞART: Yeni sürüm kurulu olandan KESİNLİKLE büyük olmalıdır
              if (fark > 0) {
                adaySurum = sunucuVer;
                adayNot = 'Afyon Ev Lezzetleri mutfak paneli için yeni performans ve sipariş iyileştirmeleri.';
                adayUrl = apiYoluOlustur('/afyon-mutfak.apk');
              }
            }
          }
        } catch {}

        // 2. İKİNCİL: Eğer canlı sunucuda yeni sürüm yoksa GitHub Releases kontrolü
        if (!adaySurum) {
          try {
            const yanit = await fetch(GITHUB_LATEST_API, {
              headers: { Accept: 'application/vnd.github+json' },
              cache: 'no-store',
            });
            if (yanit.ok) {
              const release = await yanit.json();
              if (!iptal && release?.tag_name) {
                const tag = String(release.tag_name).trim();
                const temizYeni = tag.replace(/^[^\d]*/, '').trim();
                const fark = surumKarsilastir(temizYeni, kurulu);

                // MUTLAK ŞART: Yeni sürüm kurulu olandan KESİNLİKLE büyük olmalıdır
                if (fark > 0) {
                  const assets = Array.isArray(release.assets) ? release.assets : [];
                  const apkAsset = assets.find(
                    (a: any) =>
                      typeof a?.name === 'string' &&
                      a.name.toLowerCase().endsWith('.apk') &&
                      a.browser_download_url
                  );
                  const url =
                    apkAsset?.browser_download_url ||
                    `https://raw.githubusercontent.com/${GITHUB_REPO}/${encodeURIComponent(tag)}/public/afyon-mutfak.apk`;

                  adaySurum = temizYeni;
                  adayNot =
                    typeof release.body === 'string' && release.body.trim()
                      ? release.body.trim().slice(0, 180)
                      : 'Yeni mutfak iyileştirmeleri ve hata düzeltmeleri hazır.';
                  adayUrl = url;
                }
              }
            }
          } catch {}
        }

        if (iptal || !adaySurum || !adayUrl) return;

        // Kullanıcı bu sürümü son 24 saat içinde 'X' ile kapattıysa rahatsız etme
        if (yoksayilanSurum === adaySurum && yoksayilanZamanStr) {
          const gecenZaman = Date.now() - Number(yoksayilanZamanStr);
          if (gecenZaman < 24 * 60 * 60 * 1000) {
            return;
          }
        }

        // Bu sürüm zaten indirilip kurulduysa gösterme
        const sonKurulanSurum = localStorage.getItem('afyon_kurulan_surum');
        if (sonKurulanSurum === adaySurum) {
          return;
        }

        setYeniSurum(adaySurum);
        setSurumNotu(adayNot);
        setIndirmeUrl(adayUrl);
        setGuncellemeVar(true);
      } catch {}
    };

    kontrolEt();

    const indirmeDinle = (e: any) => {
      const detay = e?.detail;
      if (!detay) return;
      if (detay.durum === 'indiriliyor') {
        setIndiriliyor(true);
        setHata(null);
        setYuzde(Number(detay.yuzde) || 0);
        setDurumMesaji(`Güncelleme indiriliyor (%${Number(detay.yuzde) || 0})...`);
      } else if (detay.durum === 'hazir') {
        setIndiriliyor(false);
        setYuzde(100);
        setDurumMesaji('Kurulum ekranı açılıyor...');
      } else if (detay.durum === 'izin_gerekli') {
        setIndiriliyor(false);
        setDurumMesaji('Lütfen açılan ekrandan uygulama yükleme iznini onaylayın.');
      } else if (detay.durum === 'hata') {
        setIndiriliyor(false);
        setHata(detay.hata || 'Güncelleme indirilemedi.');
        setDurumMesaji(null);
      }
    };

    window.addEventListener('afyon_apk_indirme', indirmeDinle);
    return () => {
      iptal = true;
      window.removeEventListener('afyon_apk_indirme', indirmeDinle);
    };
  }, []);

  const guncellemeyiBaslat = useCallback(() => {
    if (!indirmeUrl) return;
    setHata(null);
    setIndiriliyor(true);
    setYuzde(0);
    setDurumMesaji('Güncelleme paketi indiriliyor...');

    if (yeniSurum) {
      localStorage.setItem('afyon_kurulan_surum', yeniSurum);
    }

    const tetiklendi = androidApkGuncelle(indirmeUrl);
    if (!tetiklendi) {
      setIndiriliyor(false);
      window.location.href = indirmeUrl;
    }
  }, [indirmeUrl, yeniSurum]);

  const kapat = useCallback(() => {
    if (indiriliyor) return;
    setKapatildi(true);
    if (yeniSurum) {
      localStorage.setItem('afyon_apk_guncelleme_yoksayildi_surum', yeniSurum);
      localStorage.setItem('afyon_apk_guncelleme_yoksayildi_zamani', Date.now().toString());
    }
  }, [indiriliyor, yeniSurum]);

  return {
    guncellemeVar: guncellemeVar && !kapatildi,
    mevcutSurum,
    yeniSurum,
    surumNotu,
    indirmeUrl,
    indiriliyor,
    yuzde,
    durumMesaji,
    hata,
    guncellemeyiBaslat,
    kapat,
  };
}

