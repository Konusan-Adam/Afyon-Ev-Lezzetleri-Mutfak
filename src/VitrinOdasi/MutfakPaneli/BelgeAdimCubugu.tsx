import React from 'react';
import { CheckCircle2, LayoutGrid, ListChecks } from 'lucide-react';
import {
  BelgeAdimKimligi,
  SiraliBelgeAdimi,
} from '@/src/MalzemeCekmeceleri/MutfakYonetimi/BelgelerVeIzinler';

interface BelgeAdimCubuguProps {
  acikAdimlar: SiraliBelgeAdimi[];
  aktifAdim: BelgeAdimKimligi;
  tumunuGoster: boolean;
  onAdimSec: (kimlik: BelgeAdimKimligi) => void;
  onTumunuGosterDegistir: () => void;
}

export const BelgeAdimCubugu: React.FC<BelgeAdimCubuguProps> = ({
  acikAdimlar,
  aktifAdim,
  tumunuGoster,
  onAdimSec,
  onTumunuGosterDegistir,
}) => {
  // Yalnızca tek belge açıksa (örneğin sadece Hijyen) üst çubuğu tamamen gizle
  if (acikAdimlar.length <= 1) return null;

  return (
    <div className="p-3.5 rounded-2xl bg-[#180A1F] border border-purple-800/50 space-y-2.5 shadow-lg">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="text-[11px] font-extrabold text-amber-300">
          Belgeleriniz
        </span>
        <button
          type="button"
          onClick={onTumunuGosterDegistir}
          className="px-2.5 py-1 rounded-lg bg-purple-950/70 hover:bg-purple-900/70 border border-purple-700/60 text-purple-200 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          {tumunuGoster ? (
            <>
              <ListChecks className="w-3.5 h-3.5 text-amber-300" />
              <span>Tek Tek Göster</span>
            </>
          ) : (
            <>
              <LayoutGrid className="w-3.5 h-3.5 text-amber-300" />
              <span>Birlikte Gör</span>
            </>
          )}
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {acikAdimlar.map((adim) => {
          const seciliMi = !tumunuGoster && adim.kimlik === aktifAdim;
          return (
            <button
              key={adim.kimlik}
              type="button"
              onClick={() => onAdimSec(adim.kimlik)}
              className={`px-3 py-2 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2 flex-1 min-w-[150px] ${
                seciliMi
                  ? 'bg-amber-500/20 border-amber-400 text-white shadow-md shadow-amber-500/10'
                  : adim.tamamlandiMi
                  ? 'bg-emerald-950/40 border-emerald-600/40 text-emerald-200 hover:border-emerald-400/60'
                  : 'bg-[#240C28] border-purple-900/60 text-gray-300 hover:border-purple-600'
              }`}
            >
              {adim.tamamlandiMi ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
              )}
              <div className="min-w-0">
                <div className="text-[11px] font-extrabold truncate">{adim.kisaBaslik}</div>
                <div className="text-[10px] opacity-80 truncate">
                  {adim.onayDurumu === 'onaylandi'
                    ? 'Onaylandı ✓'
                    : adim.tamamlandiMi
                    ? 'Yüklendi ✓'
                    : 'Belge Girilmedi'}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
