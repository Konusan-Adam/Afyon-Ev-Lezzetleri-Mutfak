import React from 'react';
import { Briefcase, Coffee, Flame } from 'lucide-react';

interface MutfakHizliErisimKartiProps {
  topluIhaleSayisi: number;
  kacirilanSiparisSayisi: number;
  molaAktifMi: boolean;
  onTopluIhalelerAc: () => void;
  onKacirilanlarAc: () => void;
  onMolaAc: () => void;
}

export const MutfakHizliErisimKarti: React.FC<MutfakHizliErisimKartiProps> = ({
  topluIhaleSayisi,
  kacirilanSiparisSayisi,
  molaAktifMi,
  onTopluIhalelerAc,
  onKacirilanlarAc,
  onMolaAc,
}) => {
  return (
    <div className="grid grid-cols-3 gap-2.5">
      <button
        type="button"
        onClick={onTopluIhalelerAc}
        className="relative flex flex-col items-center justify-center gap-1.5 py-3.5 px-2 rounded-2xl bg-[#180A1F] hover:bg-[#240F2F] border border-purple-800/60 text-center cursor-pointer transition-all active:scale-[0.98]"
      >
        {topluIhaleSayisi > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-[20px] px-1 rounded-full bg-amber-400 text-purple-950 text-[10px] font-black flex items-center justify-center shadow">
            {topluIhaleSayisi}
          </span>
        )}
        <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-300 flex items-center justify-center">
          <Briefcase className="w-4 h-4" />
        </div>
        <span className="text-[11px] font-extrabold text-white leading-tight">
          Toplu İhaleler
        </span>
      </button>

      <button
        type="button"
        onClick={onKacirilanlarAc}
        className="relative flex flex-col items-center justify-center gap-1.5 py-3.5 px-2 rounded-2xl bg-[#180A1F] hover:bg-[#240F2F] border border-purple-800/60 text-center cursor-pointer transition-all active:scale-[0.98]"
      >
        {kacirilanSiparisSayisi > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-[20px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center shadow">
            {kacirilanSiparisSayisi}
          </span>
        )}
        <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-300 flex items-center justify-center">
          <Flame className="w-4 h-4" />
        </div>
        <span className="text-[11px] font-extrabold text-white leading-tight">
          Kaçırılanlar
        </span>
      </button>

      <button
        type="button"
        onClick={onMolaAc}
        className={`relative flex flex-col items-center justify-center gap-1.5 py-3.5 px-2 rounded-2xl border text-center cursor-pointer transition-all active:scale-[0.98] ${
          molaAktifMi
            ? 'bg-amber-500/20 border-amber-400 text-amber-200 animate-pulse'
            : 'bg-[#180A1F] hover:bg-[#240F2F] border-purple-800/60 text-white'
        }`}
      >
        <div
          className={`w-9 h-9 rounded-xl border flex items-center justify-center ${
            molaAktifMi
              ? 'bg-amber-500/30 border-amber-300 text-amber-200'
              : 'bg-purple-500/15 border-purple-400/30 text-amber-300'
          }`}
        >
          <Coffee className="w-4 h-4" />
        </div>
        <span className="text-[11px] font-extrabold leading-tight">
          {molaAktifMi ? 'Molada' : 'Mola Ver'}
        </span>
      </button>
    </div>
  );
};
