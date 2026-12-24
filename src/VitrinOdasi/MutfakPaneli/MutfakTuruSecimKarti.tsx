import React from 'react';
import { Home, Building2, CheckCircle2, ArrowRight } from 'lucide-react';
import type { MutfakTuruSecimi } from './MutfakKayitFormu';

interface MutfakTuruSecimKartiProps {
  seciliTur: MutfakTuruSecimi | null;
  onTurSec: (tur: MutfakTuruSecimi) => void;
}

export const MutfakTuruSecimKarti: React.FC<MutfakTuruSecimKartiProps> = ({
  seciliTur,
  onTurSec,
}) => {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-purple-200">
          Kayıt Türünü Seçiniz <span className="text-amber-400">*</span>
        </span>
        {!seciliTur && (
          <span className="text-[11px] font-semibold text-amber-300">
            Devam etmek için seçim yapın
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => onTurSec('ev_mutfagi')}
          className={`group p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
            seciliTur === 'ev_mutfagi'
              ? 'bg-purple-900/50 border-amber-400 text-white shadow-lg shadow-amber-500/10'
              : 'bg-[#120518] border-purple-900/60 text-gray-300 hover:border-purple-600'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                  seciliTur === 'ev_mutfagi'
                    ? 'bg-amber-500/20 border-amber-400/60 text-amber-300'
                    : 'bg-purple-950/70 border-purple-800/60 text-purple-300'
                }`}
              >
                <Home className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-extrabold text-white">Ev Mutfağı Kaydı</div>
                <div className="text-[11px] text-amber-300/90 font-semibold">
                  Evden Üreten Aşçı / Şef
                </div>
              </div>
            </div>
            {seciliTur === 'ev_mutfagi' ? (
              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            ) : (
              <ArrowRight className="w-4 h-4 text-purple-400 opacity-70 group-hover:translate-x-0.5 transition-transform shrink-0 mt-0.5" />
            )}
          </div>

          <p className="text-[11px] text-gray-400 leading-relaxed">
            Evde hazırlanan yöresel anne yemekleri, hamur işleri ve tatlılar.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onTurSec('ticari_restoran')}
          className={`group p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
            seciliTur === 'ticari_restoran'
              ? 'bg-amber-950/35 border-amber-400 text-white shadow-lg shadow-amber-500/10'
              : 'bg-[#120518] border-purple-900/60 text-gray-300 hover:border-amber-500/60'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                  seciliTur === 'ticari_restoran'
                    ? 'bg-amber-500/20 border-amber-400/60 text-amber-300'
                    : 'bg-purple-950/70 border-purple-800/60 text-amber-300'
                }`}
              >
                <Building2 className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-extrabold text-white">Ticari Mutfak / Restoran</div>
                <div className="text-[11px] text-amber-300/90 font-semibold">
                  Restoran / Lokanta / İşletme
                </div>
              </div>
            </div>
            {seciliTur === 'ticari_restoran' ? (
              <CheckCircle2 className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            ) : (
              <ArrowRight className="w-4 h-4 text-amber-400 opacity-70 group-hover:translate-x-0.5 transition-transform shrink-0 mt-0.5" />
            )}
          </div>

          <p className="text-[11px] text-gray-400 leading-relaxed">
            Fiziki dükkan, lokanta veya ticari mutfakta hazırlanan sıcak lezzetler.
          </p>
        </button>
      </div>
    </div>
  );
};
