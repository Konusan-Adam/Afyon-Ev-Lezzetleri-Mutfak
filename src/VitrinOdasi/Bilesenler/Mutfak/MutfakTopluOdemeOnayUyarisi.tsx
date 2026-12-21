import React from 'react';
import { ShieldCheck, ArrowRight, X, Flame } from 'lucide-react';
import { TopluSiparisPayiTipi } from '@/src/veritabani/VeriTipleri';
import {
  payHakedisGetir,
  payMiktariGetir,
} from '@/src/MalzemeCekmeceleri/Mutfak/topluPayYardimcilari';

export interface MutfakTopluOdemeOnayUyarisiProps {
  uyari: TopluSiparisPayiTipi | null;
  onKapat: () => void;
  onIslerimeGit: () => void;
}

export const MutfakTopluOdemeOnayUyarisi: React.FC<MutfakTopluOdemeOnayUyarisiProps> = ({
  uyari,
  onKapat,
  onIslerimeGit,
}) => {
  if (!uyari) return null;

  const miktar = payMiktariGetir(uyari);
  const hakedis = payHakedisGetir(uyari);

  return (
    <div className="fixed inset-0 z-[9998] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-md bg-gradient-to-b from-[#0F241E] via-[#121024] to-[#0B0414] border-2 border-emerald-400/90 rounded-3xl p-5 sm:p-6 text-white shadow-2xl shadow-emerald-950/60 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400 flex items-center justify-center text-emerald-300 shrink-0 animate-pulse">
            <ShieldCheck className="w-7 h-7" />
          </div>

          <div className="space-y-1 flex-1 min-w-0">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-400 text-emerald-950 text-[10px] font-black tracking-wider uppercase">
              ÖDEME ONAYLANDI
            </span>
            <h3 className="text-base sm:text-lg font-black text-white leading-snug">
              Artık Hazırlığa Başlayabilirsiniz
            </h3>
            <p className="text-xs text-emerald-100/90">
              Üstlendiğiniz toplu sipariş payının ödemesi yönetim tarafından onaylandı.
            </p>
          </div>

          <button
            type="button"
            onClick={onKapat}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-emerald-200 cursor-pointer shrink-0"
            title="Kapat"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3.5 rounded-2xl bg-black/50 border border-emerald-700/60 space-y-2 text-xs">
          <div className="flex justify-between gap-2">
            <span className="text-purple-300">Ürün:</span>
            <strong className="text-white text-right">{uyari.urun_adi}</strong>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-purple-300">Üstlenilen Miktar:</span>
            <strong className="text-amber-300 tabular-nums">
              {miktar.toLocaleString('tr-TR')} {uyari.olcu_birimi}
            </strong>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-purple-300">Hakediş:</span>
            <strong className="text-emerald-400 tabular-nums">
              {hakedis.toLocaleString('tr-TR')} ₺
            </strong>
          </div>
          <div className="flex justify-between gap-2">
            <span className="text-purple-300">Teslimat:</span>
            <strong className="text-white text-right">
              {uyari.teslim_tarihi || 'Belirtilmedi'} · {uyari.mahalle}
            </strong>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            onKapat();
            onIslerimeGit();
          }}
          className="w-full py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-black text-xs sm:text-sm transition-all shadow-lg cursor-pointer flex items-center justify-center gap-2"
        >
          <Flame className="w-4 h-4" />
          <span>Üstlendiğim İşlere Git &amp; Başla</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
