import React from 'react';
import { AlertTriangle, CheckCheck, Package } from 'lucide-react';
import {
  SUBE_STOK_UYARI_METNI,
  SubeStokUyarisi,
} from '@/src/MalzemeCekmeceleri/Mutfak/useSubeStokUyarilari';

interface SubeStokUyariKutusuProps {
  uyarilar: SubeStokUyarisi[];
  onStokPlanlayiciAc: () => void;
  onTumunuOnayla: () => void;
}

export const SubeStokUyariKutusu: React.FC<SubeStokUyariKutusuProps> = ({
  uyarilar,
  onStokPlanlayiciAc,
  onTumunuOnayla,
}) => {
  if (!uyarilar || uyarilar.length === 0) return null;

  return (
    <div className="rounded-2xl bg-gradient-to-r from-amber-950/90 via-[#2C1606] to-amber-950/90 border border-amber-400/70 p-3.5 shadow-lg shadow-amber-950/40 space-y-2.5">
      <div className="flex items-start justify-between gap-2.5 flex-wrap">
        <div className="flex items-start gap-2.5 min-w-0 flex-1">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/60 text-amber-300 flex items-center justify-center shrink-0 animate-pulse">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-black text-amber-200">
                Şube Stok Bildirimi
              </span>
              <span className="px-2 py-0.5 rounded-full bg-amber-400 text-purple-950 text-[10px] font-black">
                {uyarilar.length} Ürün
              </span>
            </div>
            <p className="text-xs text-amber-100/95 font-semibold mt-0.5">
              {SUBE_STOK_UYARI_METNI}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={onStokPlanlayiciAc}
            className="px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-purple-950 text-[11px] font-black flex items-center gap-1.5 cursor-pointer transition-all"
          >
            <Package className="w-3.5 h-3.5" />
            <span>Mutfak Stoğunu Gözden Geçir</span>
          </button>
          <button
            type="button"
            onClick={onTumunuOnayla}
            className="px-3 py-2 rounded-xl bg-[#1A0E06] hover:bg-amber-900/60 border border-amber-500/50 text-amber-200 text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-all"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>Gözden Geçirdim</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 pt-1 border-t border-amber-500/25">
        {uyarilar.slice(0, 6).map((u) => (
          <span
            key={u.yemekId}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#1A0E06]/90 border border-amber-500/40 text-[11px] text-amber-100"
          >
            <strong className="font-extrabold text-amber-300 truncate max-w-[160px]">
              {u.yemekBaslik}
            </strong>
            <span className="text-amber-200/80">
              • Şube Tezgahı: {u.subeStokAdedi} Adet
            </span>
          </span>
        ))}
        {uyarilar.length > 6 && (
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-[#1A0E06]/90 border border-amber-500/40 text-[11px] text-amber-300 font-bold">
            +{uyarilar.length - 6} ürün daha
          </span>
        )}
      </div>
    </div>
  );
};
