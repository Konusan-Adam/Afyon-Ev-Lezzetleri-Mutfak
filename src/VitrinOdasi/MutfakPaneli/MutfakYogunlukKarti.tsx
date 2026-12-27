import React from 'react';
import { Flame } from 'lucide-react';
import { etkinHazirlikSuresiMetniOlustur } from '@/src/MalzemeCekmeceleri/Mutfak/calismaSaatleriYardimcisi';

interface MutfakYogunlukKartiProps {
  hazirlanmaSuresi?: string;
  yogunlukEkDk: number;
  onYogunlukSec: (ekDk: number) => void;
  className?: string;
}

const YOGUNLUK_SECENEKLERI = [0, 15, 30] as const;

export const MutfakYogunlukKarti: React.FC<MutfakYogunlukKartiProps> = ({
  hazirlanmaSuresi,
  yogunlukEkDk,
  onYogunlukSec,
  className = '',
}) => {
  return (
    <div
      className={`bg-[#180A1F] border border-purple-900/60 rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-2.5 flex-wrap ${className}`}
    >
      <div className="flex items-center gap-2 text-xs min-w-0">
        <Flame
          className={`w-4 h-4 shrink-0 ${
            yogunlukEkDk > 0 ? 'text-amber-400 animate-pulse' : 'text-purple-400'
          }`}
        />
        <span className="text-purple-200 font-semibold">
          Tahmini Hazırlık:{' '}
          <strong className="text-amber-300">
            {etkinHazirlikSuresiMetniOlustur(hazirlanmaSuresi, yogunlukEkDk)}
          </strong>
        </span>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        {YOGUNLUK_SECENEKLERI.map((dk) => {
          const secili = yogunlukEkDk === dk;
          return (
            <button
              key={dk}
              type="button"
              onClick={() => onYogunlukSec(dk)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-black border cursor-pointer transition-all ${
                secili
                  ? dk > 0
                    ? 'bg-amber-500 border-amber-400 text-purple-950'
                    : 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                  : 'bg-[#120516] border-purple-800/60 text-gray-300 hover:text-white'
              }`}
            >
              {dk === 0 ? 'Normal' : `+${dk} dk Yoğun`}
            </button>
          );
        })}
      </div>
    </div>
  );
};
