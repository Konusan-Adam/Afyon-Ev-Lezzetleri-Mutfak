import React from 'react';
import { createPortal } from 'react-dom';
import { BellRing, CheckCircle2, Volume2 } from 'lucide-react';

interface MutfakMolaBitisAlarmiProps {
  acik: boolean;
  bitisSaati: string;
  mutfakAdi: string;
  onOnaylaVeSustur: () => void;
}

export const MutfakMolaBitisAlarmi: React.FC<MutfakMolaBitisAlarmiProps> = ({
  acik,
  bitisSaati,
  mutfakAdi,
  onOnaylaVeSustur,
}) => {
  if (!acik || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="mola-bitis-alarm-baslik"
      className="fixed inset-0 z-[9999] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
    >
      <div className="w-full max-w-md bg-[#1A081E] border-2 border-emerald-400 rounded-3xl p-6 space-y-5 shadow-2xl shadow-emerald-950/60 text-center">
        <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border-2 border-emerald-400/70 flex items-center justify-center mx-auto animate-bounce">
          <BellRing className="w-8 h-8 text-emerald-300" />
        </div>

        <div className="space-y-2">
          <h3 id="mola-bitis-alarm-baslik" className="text-lg font-black text-white tracking-tight">
            Mola Süreniz Doldu — Dükkan Açıldı
          </h3>
          <p className="text-xs text-emerald-200 font-semibold leading-relaxed">
            {mutfakAdi} için belirlenen mola süresi{bitisSaati ? ` (${bitisSaati})` : ''} sona erdi.
            Mutfağınız otomatik olarak <strong className="text-white">Dükkan Açık</strong> konumuna geçirildi.
          </p>
        </div>

        <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-400/40 text-xs text-amber-200 flex items-center justify-center gap-2 font-semibold">
          <Volume2 className="w-4 h-4 text-amber-300 shrink-0 animate-pulse" />
          <span>Onaylayıp kapatana kadar alarm kesintisiz çalmaya devam eder.</span>
        </div>

        <button
          type="button"
          onClick={onOnaylaVeSustur}
          className="w-full py-3.5 px-5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-purple-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/30 cursor-pointer transition-colors"
        >
          <CheckCircle2 className="w-5 h-5" />
          <span>Anladım, Alarmı Sustur</span>
        </button>
      </div>
    </div>,
    document.body
  );
};
