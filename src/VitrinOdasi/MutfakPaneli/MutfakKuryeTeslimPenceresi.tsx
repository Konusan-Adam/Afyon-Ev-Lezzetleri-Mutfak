import React, { useState, useEffect } from 'react';
import { X, Truck, AlertTriangle, CheckCircle2, Phone, ShieldCheck, Loader2 } from 'lucide-react';
import { MutfakKuryeTeslimBilgisi } from '@/src/MalzemeCekmeceleri/Mutfak/MutfakSiparisIslemleri';

interface MutfakKuryeTeslimPenceresiProps {
  siparisKodu: string;
  varsayilanKuryeId?: string;
  varsayilanKuryeAdi?: string;
  varsayilanKuryeTelefon?: string;
  varsayilanKuryePlaka?: string;
  sistemdeKuryeVarMi: boolean;
  islemde: boolean;
  onOnayla: (bilgi: MutfakKuryeTeslimBilgisi) => Promise<void>;
  onKapat: () => void;
}

export const MutfakKuryeTeslimPenceresi: React.FC<MutfakKuryeTeslimPenceresiProps> = ({
  siparisKodu,
  varsayilanKuryeId,
  varsayilanKuryeAdi = '',
  varsayilanKuryeTelefon = '',
  varsayilanKuryePlaka = '',
  sistemdeKuryeVarMi,
  islemde,
  onOnayla,
  onKapat,
}) => {
  const [kuryeAdi, setKuryeAdi] = useState(varsayilanKuryeAdi);
  const [kuryeTelefon, setKuryeTelefon] = useState(varsayilanKuryeTelefon);
  const [kuryePlaka, setKuryePlaka] = useState(varsayilanKuryePlaka);
  const [hataMesaji, setHataMesaji] = useState('');

  useEffect(() => {
    setKuryeAdi(varsayilanKuryeAdi);
    setKuryeTelefon(varsayilanKuryeTelefon);
    setKuryePlaka(varsayilanKuryePlaka);
  }, [varsayilanKuryeAdi, varsayilanKuryeTelefon, varsayilanKuryePlaka]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const temizAd = kuryeAdi.trim();
    if (!temizAd) {
      setHataMesaji('Paketi teslim alan kuryenin adı zorunludur.');
      return;
    }
    setHataMesaji('');
    await onOnayla({
      kuryeId: varsayilanKuryeId,
      kuryeAdi: temizAd,
      kuryeTelefon: kuryeTelefon.trim() || undefined,
      kuryePlaka: kuryePlaka.trim() || undefined,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/80 backdrop-blur-sm animate-fadeIn">
      <div className="bg-[#180A1F] border border-cyan-700/60 rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
        <div className="p-4 bg-[#220B2A] border-b border-purple-900/60 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-sm text-white">Kurye Teslim Teyidi</h3>
              <p className="text-[11px] text-purple-300">Sipariş #{siparisKodu}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onKapat}
            disabled={islemde}
            className="p-1.5 rounded-xl text-gray-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-3.5">
          {sistemdeKuryeVarMi ? (
            <div className="p-3 rounded-2xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-200 text-xs flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold text-emerald-100">Kurye sistemde eşleşti</p>
                <p className="text-[11px] text-emerald-200/85 mt-0.5">
                  Bilgileri kontrol edip paketi teslim ettiğinizde sipariş yola çıktı olarak mühürlenir.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-2xl bg-amber-950/60 border border-amber-500/50 text-amber-200 text-xs flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold text-amber-100">Henüz sistemden kurye atanmamış</p>
                <p className="text-[11px] text-amber-200/85 mt-0.5">
                  Paketi elden teslim ediyorsanız, hangi kuryenin aldığını aşağıya yazarak kayıt altına alın.
                </p>
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-bold text-gray-200 block">
              Paketi Teslim Alan Kurye Adı Soyadı *
            </label>
            <input
              type="text"
              value={kuryeAdi}
              onChange={(e) => {
                setKuryeAdi(e.target.value);
                if (hataMesaji) setHataMesaji('');
              }}
              placeholder="Örn: Ahmet Yılmaz"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#110617] border border-purple-700 text-white text-sm font-semibold focus:outline-none focus:border-cyan-400 placeholder:text-gray-500"
              autoFocus
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-300 flex items-center gap-1">
                <Phone className="w-3 h-3 text-cyan-400" />
                <span>Telefon (Opsiyonel)</span>
              </label>
              <input
                type="tel"
                value={kuryeTelefon}
                onChange={(e) => setKuryeTelefon(e.target.value)}
                placeholder="05XX XXX XX XX"
                className="w-full px-3 py-2 rounded-xl bg-[#110617] border border-purple-800 text-white text-xs font-medium focus:outline-none focus:border-cyan-400 placeholder:text-gray-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-300 block">
                Plaka / Araç (Opsiyonel)
              </label>
              <input
                type="text"
                value={kuryePlaka}
                onChange={(e) => setKuryePlaka(e.target.value.toUpperCase())}
                placeholder="03 ABC 123"
                className="w-full px-3 py-2 rounded-xl bg-[#110617] border border-purple-800 text-white text-xs font-mono font-semibold focus:outline-none focus:border-cyan-400 placeholder:text-gray-500"
              />
            </div>
          </div>

          {hataMesaji && (
            <p className="text-xs font-bold text-rose-400 bg-rose-950/50 border border-rose-500/40 rounded-xl px-3 py-2">
              {hataMesaji}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-purple-900/50">
            <button
              type="button"
              onClick={onKapat}
              disabled={islemde}
              className="px-4 py-2.5 rounded-xl bg-purple-950/80 hover:bg-purple-900 text-gray-300 text-xs font-bold cursor-pointer"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              disabled={islemde}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white text-xs font-extrabold flex items-center gap-2 shadow-lg shadow-cyan-950/40 cursor-pointer disabled:opacity-60"
            >
              {islemde ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              <span>Teslimi Onayla & Yola Çıkar</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
