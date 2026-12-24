import React, { useState, useEffect } from 'react';
import {
  Mail,
  CheckCircle2,
  AlertTriangle,
  Pencil,
  Save,
  X,
  Loader2,
} from 'lucide-react';
import { kullaniciHafizasiKullan } from '@/src/OrtakHavuz/KullaniciHafizasi';
import { epostaGecerliMi } from '@/src/MalzemeCekmeceleri/Dogrulama/epostaDogrulayici';
import {
  mutfakEpostaCozumle,
  mutfakEpostaGuncelle,
} from '@/src/MalzemeCekmeceleri/Mutfak/mutfakEpostaServisi';

interface MutfakEpostaYonetimKartiProps {
  mutfakId: string;
  mutfakKaydi?: any;
  sadeceEksikseGoster?: boolean;
  onEpostaGuncellendi?: (yeniEposta: string) => void;
}

export const MutfakEpostaYonetimKarti: React.FC<MutfakEpostaYonetimKartiProps> = ({
  mutfakId,
  mutfakKaydi,
  sadeceEksikseGoster = false,
  onEpostaGuncellendi,
}) => {
  const { aktifKullanici, aktifKullaniciBilgisiGuncelle } = kullaniciHafizasiKullan();
  const mevcutEposta = mutfakEpostaCozumle(mutfakKaydi, aktifKullanici);
  const gecerliEpostaVarMi = epostaGecerliMi(mevcutEposta).gecerli;

  const [duzenlemeAcik, setDuzenlemeAcik] = useState(false);
  const [epostaGirdisi, setEpostaGirdisi] = useState(mevcutEposta);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [bildirim, setBildirim] = useState<{ tip: 'basari' | 'hata'; metin: string } | null>(null);

  useEffect(() => {
    setEpostaGirdisi(mevcutEposta);
  }, [mevcutEposta]);

  if (sadeceEksikseGoster && gecerliEpostaVarMi) {
    return null;
  }

  const formAcikMi = !gecerliEpostaVarMi || duzenlemeAcik;

  const kaydet = async (e: React.FormEvent) => {
    e.preventDefault();
    setKaydediliyor(true);
    setBildirim(null);

    const sonuc = await mutfakEpostaGuncelle({
      mutfakId,
      mutfakKaydi,
      aktifKullanici,
      yeniEposta: epostaGirdisi,
      aktifKullaniciBilgisiGuncelle,
    });

    setKaydediliyor(false);
    if (!sonuc.basarili) {
      setBildirim({ tip: 'hata', metin: sonuc.mesaj });
      return;
    }

    if (sonuc.eposta) {
      setEpostaGirdisi(sonuc.eposta);
      onEpostaGuncellendi?.(sonuc.eposta);
    }
    setDuzenlemeAcik(false);
    setBildirim({ tip: 'basari', metin: sonuc.mesaj });
    setTimeout(() => setBildirim(null), 3500);
  };

  return (
    <div
      className={`rounded-2xl p-4 space-y-3 border transition-colors ${
        !gecerliEpostaVarMi
          ? 'bg-amber-500/10 border-amber-500/45 shadow-lg shadow-amber-950/30'
          : 'bg-[#180A1F] border-purple-900/60'
      }`}
    >
      <div className="flex items-start sm:items-center justify-between gap-3 flex-wrap">
        <div className="flex items-start gap-2.5 min-w-0">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
              !gecerliEpostaVarMi
                ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                : 'bg-purple-900/50 border-purple-700/60 text-amber-300'
            }`}
          >
            {!gecerliEpostaVarMi ? (
              <AlertTriangle className="w-4 h-4" />
            ) : (
              <Mail className="w-4 h-4" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-xs sm:text-sm font-bold text-white">
                {!gecerliEpostaVarMi
                  ? 'Fatura & Hakediş E-postanız Eksik'
                  : 'Fatura & Hakediş E-posta Adresi'}
              </h4>
              {gecerliEpostaVarMi ? (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  Kayıtlı
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                  Zorunlu
                </span>
              )}
            </div>
            <p className="text-[11px] text-gray-300/90 mt-0.5 leading-relaxed">
              {!gecerliEpostaVarMi
                ? 'Komisyon faturaları, e-Arşiv belgeleri, hakediş ödeme dekontları ve hesap bildirimlerinin ulaşması için e-posta adresinizi ekleyin.'
                : 'Faturalarınız, hakediş ödeme dekontlarınız ve hesap bildirimleriniz bu adrese gönderilir.'}
            </p>
          </div>
        </div>

        {gecerliEpostaVarMi && !duzenlemeAcik && (
          <button
            type="button"
            onClick={() => {
              setEpostaGirdisi(mevcutEposta);
              setBildirim(null);
              setDuzenlemeAcik(true);
            }}
            className="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-300 text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Değiştir</span>
          </button>
        )}
      </div>

      {bildirim && (
        <div
          className={`p-2.5 rounded-xl text-xs flex items-center gap-2 border ${
            bildirim.tip === 'basari'
              ? 'bg-emerald-950/80 border-emerald-500/60 text-emerald-200'
              : 'bg-rose-950/80 border-rose-500/60 text-rose-200'
          }`}
        >
          {bildirim.tip === 'basari' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          )}
          <span>{bildirim.metin}</span>
        </div>
      )}

      {!formAcikMi ? (
        <div className="px-3 py-2.5 rounded-xl bg-[#120415] border border-purple-900/60 flex items-center justify-between gap-2 text-xs">
          <span className="text-gray-400 shrink-0">Aktif E-posta:</span>
          <span className="font-bold text-amber-300 truncate">{mevcutEposta}</span>
        </div>
      ) : (
        <form onSubmit={kaydet} className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1 flex items-center">
            <Mail className="absolute left-3 w-4 h-4 text-purple-400 pointer-events-none" />
            <input
              type="email"
              required
              value={epostaGirdisi}
              onChange={(e) => {
                setEpostaGirdisi(e.target.value);
                if (bildirim) setBildirim(null);
              }}
              placeholder="ornek@eposta.com"
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#120415] border border-purple-900/80 text-white text-xs placeholder-gray-500 focus:outline-none focus:border-amber-400"
            />
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="submit"
              disabled={kaydediliyor}
              className="flex-1 sm:flex-initial px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              {kaydediliyor ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              <span>{gecerliEpostaVarMi ? 'Güncelle' : 'E-posta Ekle'}</span>
            </button>
            {gecerliEpostaVarMi && (
              <button
                type="button"
                onClick={() => {
                  setEpostaGirdisi(mevcutEposta);
                  setBildirim(null);
                  setDuzenlemeAcik(false);
                }}
                className="px-3 py-2.5 rounded-xl bg-[#120415] border border-purple-800/70 text-gray-300 hover:text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Vazgeç</span>
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
};
