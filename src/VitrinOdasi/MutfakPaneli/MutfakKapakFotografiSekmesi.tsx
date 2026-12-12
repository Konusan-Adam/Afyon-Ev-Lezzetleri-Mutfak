import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Link2,
  Loader2,
  RotateCcw,
  Save,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { sunucuyaGorselYukle } from '@/src/MalzemeCekmeceleri/sunucuGorselYukleyici';
import {
  AfisBoyutBilgiKutusu,
} from './AfisBoyutBilgiKutusu';
import {
  AfisBoyutAnalizi,
  dosyaGorselOlcusuAl,
  gorselOlculeriniAnalizEt,
} from '@/src/MalzemeCekmeceleri/Mutfak/AfisGorselBoyutAnalizi';
import {
  useMutfakKapakFotografi,
} from '@/src/MalzemeCekmeceleri/Mutfak/useMutfakKapakFotografi';
import { kullaniciHafizasiKullan } from '@/src/OrtakHavuz/KullaniciHafizasi';
import { KapakOnizlemeKarti } from './KapakOnizlemeKarti';
import { KapakAyarKontrolCubugu } from './KapakAyarKontrolCubugu';

interface MutfakKapakFotografiSekmesiProps {
  mutfakId: string;
  mutfakAdi: string;
  mutfakKaydi: any;
  mutfakAcik: boolean;
}

export const MutfakKapakFotografiSekmesi: React.FC<MutfakKapakFotografiSekmesiProps> = ({
  mutfakId,
  mutfakAdi,
  mutfakKaydi,
  mutfakAcik,
}) => {
  const { aktifKullanici, aktifKullaniciBilgisiGuncelle } = kullaniciHafizasiKullan();
  const { mevcutAyarlar, kaydediliyor, kapakKaydet } = useMutfakKapakFotografi(
    mutfakId,
    mutfakKaydi,
    aktifKullanici
  );

  const [gorselUrl, setGorselUrl] = useState(mevcutAyarlar.gorsel_url);
  const [konumX, setKonumX] = useState(mevcutAyarlar.kapak_konum_x);
  const [konumY, setKonumY] = useState(mevcutAyarlar.kapak_konum_y);
  const [yakinlastirma, setYakinlastirma] = useState(mevcutAyarlar.kapak_yakinlastirma);
  const [orijinalKonum, setOrijinalKonum] = useState({
    x: mevcutAyarlar.kapak_konum_x,
    y: mevcutAyarlar.kapak_konum_y,
    z: mevcutAyarlar.kapak_yakinlastirma,
  });

  const [ayarlamaModu, setAyarlamaModu] = useState(false);
  const [gorselModu, setGorselModu] = useState<'dosya' | 'url'>('dosya');
  const [urlGirdisi, setUrlGirdisi] = useState('');
  const [yukleniyor, setYukleniyor] = useState(false);
  const [boyutAnalizi, setBoyutAnalizi] = useState<AfisBoyutAnalizi | null>(null);
  const [basariMesaji, setBasariMesaji] = useState<string | null>(null);
  const [hataMesaji, setHataMesaji] = useState<string | null>(null);
  const dosyaInputRef = useRef<HTMLInputElement>(null);
  const kaydedilmemisSecimRef = useRef(false);

  useEffect(() => {
    if (kaydedilmemisSecimRef.current) return;
    setGorselUrl(mevcutAyarlar.gorsel_url);
    setKonumX(mevcutAyarlar.kapak_konum_x);
    setKonumY(mevcutAyarlar.kapak_konum_y);
    setYakinlastirma(mevcutAyarlar.kapak_yakinlastirma);
    setOrijinalKonum({
      x: mevcutAyarlar.kapak_konum_x,
      y: mevcutAyarlar.kapak_konum_y,
      z: mevcutAyarlar.kapak_yakinlastirma,
    });
  }, [
    mevcutAyarlar.gorsel_url,
    mevcutAyarlar.kapak_konum_x,
    mevcutAyarlar.kapak_konum_y,
    mevcutAyarlar.kapak_yakinlastirma,
  ]);

  const dosyaSecildi = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const dosya = e.target.files?.[0];
    if (!dosya) return;

    setHataMesaji(null);
    setBasariMesaji(null);
    setYukleniyor(true);

    try {
      const olculer = await dosyaGorselOlcusuAl(dosya);
      if (olculer) {
        setBoyutAnalizi(gorselOlculeriniAnalizEt(olculer.genislik, olculer.yukseklik));
      }
      const sonuc = await sunucuyaGorselYukle(dosya, 'mutfaklar', mutfakAdi);
      if (sonuc.basarili && sonuc.url) {
        kaydedilmemisSecimRef.current = true;
        setGorselUrl(sonuc.url);
        setKonumX(50);
        setKonumY(50);
        setYakinlastirma(1);
        setAyarlamaModu(true);
      } else {
        setHataMesaji(sonuc.hata || 'Kapak fotoğrafı yüklenemedi.');
      }
    } catch (err: any) {
      setHataMesaji(err?.message || 'Görsel yüklenirken bir hata oluştu.');
    } finally {
      setYukleniyor(false);
      if (dosyaInputRef.current) dosyaInputRef.current.value = '';
    }
  };

  const urlUygula = () => {
    const temiz = urlGirdisi.trim();
    if (!temiz) {
      setHataMesaji('Lütfen geçerli bir görsel URL bağlantısı giriniz.');
      return;
    }
    setHataMesaji(null);
    setBoyutAnalizi(null);
    kaydedilmemisSecimRef.current = true;
    setGorselUrl(temiz);
    setKonumX(50);
    setKonumY(50);
    setYakinlastirma(1);
    setAyarlamaModu(true);
  };

  const kapakAyarlariniKaydet = async (mesajMetni: string) => {
    setHataMesaji(null);
    setBasariMesaji(null);

    if (!gorselUrl.trim()) {
      setHataMesaji('Lütfen önce bir kapak fotoğrafı seçiniz.');
      return;
    }

    const ok = await kapakKaydet({
      gorsel_url: gorselUrl,
      kapak_konum_x: konumX,
      kapak_konum_y: konumY,
      kapak_yakinlastirma: yakinlastirma,
    });

    if (ok) {
      kaydedilmemisSecimRef.current = false;
      setOrijinalKonum({ x: konumX, y: konumY, z: yakinlastirma });
      setAyarlamaModu(false);
      aktifKullaniciBilgisiGuncelle?.({ kapak_gorsel_url: gorselUrl } as any);
      setBasariMesaji(mesajMetni);
      setTimeout(() => setBasariMesaji(null), 3500);
    } else {
      setHataMesaji('Kapak fotoğrafı kaydedilemedi. Lütfen tekrar deneyin.');
    }
  };

  const kapakKaldir = async () => {
    setHataMesaji(null);
    setBasariMesaji(null);
    kaydedilmemisSecimRef.current = false;
    setGorselUrl('');
    setKonumX(50);
    setKonumY(50);
    setYakinlastirma(1);
    setBoyutAnalizi(null);
    setAyarlamaModu(false);
    const ok = await kapakKaydet({
      gorsel_url: '',
      kapak_konum_x: 50,
      kapak_konum_y: 50,
      kapak_yakinlastirma: 1,
    });
    if (ok) {
      aktifKullaniciBilgisiGuncelle?.({ kapak_gorsel_url: '' } as any);
      setBasariMesaji('Dükkan kapak fotoğrafı kaldırıldı.');
      setTimeout(() => setBasariMesaji(null), 3000);
    } else {
      setHataMesaji('Kapak fotoğrafı kaldırılamadı. Lütfen tekrar deneyin.');
    }
  };

  const mutfakKonumu =
    mutfakKaydi?.mahalle ||
    mutfakKaydi?.adres ||
    `${mutfakKaydi?.ilce || 'Merkez'}, Afyonkarahisar`;
  const mutfakPuani = Number(mutfakKaydi?.puan || 5.0).toFixed(1);

  return (
    <div className="space-y-4 text-white animate-fadeIn">
      <div className="p-3.5 rounded-xl bg-[#1A081D] border border-purple-800/50 flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
          <Camera className="w-4 h-4 text-amber-400" />
        </div>
        <div className="text-xs space-y-0.5">
          <p className="font-bold text-white">
            Mutfak Kapak Görseli (Doğrudan Müşteri Vitrininde Yayınlanır)
          </p>
          <p className="text-gray-400 leading-relaxed">
            Müşterilerin mutfak listesinde ve profilinizde göreceği kapak görseli doğrudan mutfak kaydınıza yazılır; görseli sürükleyip yakınlaştırarak odak noktasını ayarlayın.
          </p>
        </div>
      </div>

      {basariMesaji && (
        <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-600 text-emerald-200 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{basariMesaji}</span>
        </div>
      )}

      {hataMesaji && (
        <div className="p-3 rounded-xl bg-rose-950/80 border border-rose-600 text-rose-200 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{hataMesaji}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 space-y-3 text-xs">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="font-semibold text-gray-300">Kapak Fotoğrafı Yükle</span>
            <div className="flex items-center gap-1 bg-[#120414] p-1 rounded-xl border border-purple-900/60">
              <button
                type="button"
                onClick={() => setGorselModu('dosya')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                  gorselModu === 'dosya' ? 'bg-amber-500 text-purple-950' : 'text-gray-400 hover:text-white'
                }`}
              >
                <UploadCloud className="w-3.5 h-3.5" />
                <span>Cihazdan</span>
              </button>
              <button
                type="button"
                onClick={() => setGorselModu('url')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer ${
                  gorselModu === 'url' ? 'bg-amber-500 text-purple-950' : 'text-gray-400 hover:text-white'
                }`}
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>URL</span>
              </button>
            </div>
          </div>

          <input
            ref={dosyaInputRef}
            type="file"
            accept="image/*,.jpg,.jpeg,.png,.webp"
            onChange={dosyaSecildi}
            className="hidden"
          />

          {gorselModu === 'dosya' ? (
            <button
              type="button"
              disabled={yukleniyor}
              onClick={() => dosyaInputRef.current?.click()}
              className="w-full py-4 px-4 rounded-2xl border-2 border-dashed border-purple-800/80 hover:border-amber-400/80 bg-[#120614] flex items-center justify-center gap-2.5 text-gray-200 transition-all cursor-pointer disabled:opacity-60"
            >
              {yukleniyor ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin text-amber-400" />
                  <span className="font-bold text-amber-300">Kapak fotoğrafı yükleniyor...</span>
                </>
              ) : (
                <>
                  <UploadCloud className="w-5 h-5 text-amber-400" />
                  <span className="font-bold">Yeni Dükkan Kapak Fotoğrafı Seç</span>
                </>
              )}
            </button>
          ) : (
            <div className="flex gap-2">
              <input
                type="url"
                value={urlGirdisi}
                onChange={(e) => setUrlGirdisi(e.target.value)}
                placeholder="https://..."
                className="flex-1 bg-[#120614] border border-purple-900/60 rounded-xl px-3 py-2 text-white placeholder-gray-500 focus:border-amber-400 outline-none"
              />
              <button
                type="button"
                onClick={urlUygula}
                className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-purple-950 font-bold cursor-pointer shrink-0"
              >
                Uygula
              </button>
            </div>
          )}

          <AfisBoyutBilgiKutusu analiz={boyutAnalizi} />

          <div className="pt-2 flex items-center justify-between gap-2 flex-wrap border-t border-purple-900/40">
            {gorselUrl ? (
              <button
                type="button"
                disabled={kaydediliyor}
                onClick={kapakKaldir}
                className="px-3 py-2 rounded-xl bg-rose-950/60 hover:bg-rose-900/70 text-rose-200 border border-rose-800/60 font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Fotoğrafı Kaldır</span>
              </button>
            ) : (
              <span className="text-[11px] text-gray-400 flex items-center gap-1">
                <RotateCcw className="w-3 h-3 text-purple-400" />
                <span>Henüz görsel yüklenmedi</span>
              </span>
            )}

            <button
              type="button"
              disabled={kaydediliyor || yukleniyor}
              onClick={() =>
                kapakAyarlariniKaydet('Dükkan kapak fotoğrafınız vitrinle senkronize kaydedildi.')
              }
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold flex items-center gap-2 shadow-lg cursor-pointer disabled:opacity-50"
            >
              {kaydediliyor ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Kapak Fotoğrafını Kaydet</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-3">
          <KapakOnizlemeKarti
            gorselUrl={gorselUrl}
            mutfakAdi={mutfakAdi}
            konumMetni={mutfakKonumu}
            mutfakAcik={mutfakAcik}
            mutfakPuani={mutfakPuani}
            konumX={konumX}
            konumY={konumY}
            yakinlastirma={yakinlastirma}
            ayarlamaModu={ayarlamaModu}
            kaydediliyor={kaydediliyor}
            onKonumDegistir={(x, y) => {
              setKonumX(x);
              setKonumY(y);
            }}
            onAyarlamaModuAc={() => {
              setOrijinalKonum({ x: konumX, y: konumY, z: yakinlastirma });
              setAyarlamaModu(true);
            }}
            onAyarlamadanVazgec={() => {
              setKonumX(orijinalKonum.x);
              setKonumY(orijinalKonum.y);
              setYakinlastirma(orijinalKonum.z);
              setAyarlamaModu(false);
            }}
            onSadeceKonumKaydet={() =>
              kapakAyarlariniKaydet(
                `Kapak odak ve ölçek ayarı kaydedildi (X:%${konumX}, Y:%${konumY}, ${yakinlastirma.toFixed(2)}x).`
              )
            }
            onBoyutOkundu={(g, y) => setBoyutAnalizi(gorselOlculeriniAnalizEt(g, y))}
          />

          {ayarlamaModu && (
            <KapakAyarKontrolCubugu
              konumX={konumX}
              konumY={konumY}
              yakinlastirma={yakinlastirma}
              onKonumXDegistir={setKonumX}
              onKonumYDegistir={setKonumY}
              onYakinlastirmaDegistir={setYakinlastirma}
              onSifirla={() => {
                setKonumX(50);
                setKonumY(50);
                setYakinlastirma(1);
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};
