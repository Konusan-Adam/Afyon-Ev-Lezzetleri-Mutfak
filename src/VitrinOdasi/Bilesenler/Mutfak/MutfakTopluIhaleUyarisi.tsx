import React from 'react';
import { Briefcase, BellRing, MapPin, Calendar, ArrowRight, VolumeX, X } from 'lucide-react';
import { TopluSiparisTalebiTipi } from '@/src/veritabani/VeriTipleri';

export interface MutfakTopluIhaleUyarisiProps {
  uyari: TopluSiparisTalebiTipi | null;
  onKapat: () => void;
  onIhalelereGit: () => void;
}

export const MutfakTopluIhaleUyarisi: React.FC<MutfakTopluIhaleUyarisiProps> = ({
  uyari,
  onKapat,
  onIhalelereGit,
}) => {
  if (!uyari) return null;

  const tahminiToplam = Math.round(
    Number(uyari.kalan_miktar || 0) * Number(uyari.birim_fiyat || 0)
  );

  return (
    <div className="fixed inset-0 z-[9998] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-lg bg-gradient-to-b from-[#1D0C2E] via-[#150723] to-[#0C0316] border-2 border-amber-400/90 rounded-3xl p-5 sm:p-6 text-white shadow-2xl shadow-purple-950/90 space-y-4">
        <div className="flex items-start gap-3.5">
          <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-amber-500/20 border border-amber-400 flex items-center justify-center text-amber-300 shrink-0 animate-pulse">
            <BellRing className="w-7 h-7 sm:w-8 sm:h-8 text-amber-300" />
          </div>

          <div className="space-y-1 flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-purple-950 text-[11px] font-black tracking-wider uppercase">
                YENİ TOPLU İHALE
              </span>
              <span className="text-xs bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-lg font-bold">
                Pay Alımına Açık
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-black text-white leading-snug">
              {uyari.urun_adi}
            </h3>
            <p className="text-xs text-purple-200/90 font-medium">
              Uygun olduğunuz miktar kadar pay kilitleyip toplu kazanç sağlayabilirsiniz.
            </p>
          </div>

          <button
            type="button"
            onClick={onKapat}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-purple-200 transition-colors cursor-pointer shrink-0"
            title="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3.5 rounded-2xl bg-black/55 border border-purple-800/70 space-y-2 text-xs">
          <div className="flex justify-between items-center text-gray-300">
            <span>Kalan İhale Miktarı:</span>
            <strong className="text-sm sm:text-base font-black text-amber-300">
              {uyari.kalan_miktar} {uyari.olcu_birimi}
            </strong>
          </div>

          <div className="flex justify-between items-center text-gray-300">
            <span>Birim Fiyat / Toplam Değer:</span>
            <span className="font-extrabold text-emerald-300">
              {uyari.birim_fiyat.toLocaleString('tr-TR')} ₺/{uyari.olcu_birimi} •{' '}
              {tahminiToplam.toLocaleString('tr-TR')} ₺
            </span>
          </div>

          <div className="flex justify-between items-center text-gray-300">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-amber-400" />
              Teslim Bölgesi:
            </span>
            <span className="font-bold text-white">{uyari.mahalle}</span>
          </div>

          <div className="flex justify-between items-center text-gray-300">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-amber-400" />
              Teslim Zamanı:
            </span>
            <span className="font-bold text-amber-200">
              {uyari.teslim_tarihi || 'Belirtilecek'}
              {uyari.teslim_saati ? ` • ${uyari.teslim_saati}` : ''}
            </span>
          </div>

          {uyari.min_gramaj > 0 && (
            <div className="pt-1.5 border-t border-purple-900/60 text-[11px] text-purple-200/85">
              Standart Ölçü: En az <strong>{uyari.min_gramaj} g</strong> ({uyari.olcu_birimi}) • Tek tip ambalaj
            </div>
          )}
        </div>

        <div className="pt-1 flex flex-col sm:flex-row gap-2">
          <button
            type="button"
            onClick={() => {
              onKapat();
              onIhalelereGit();
            }}
            className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-purple-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-amber-950/60 cursor-pointer transition-all"
          >
            <Briefcase className="w-4 h-4" />
            <span>İhaleyi Gör &amp; Pay Al</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onKapat}
            className="py-3 px-4 rounded-xl bg-black/45 hover:bg-black/65 border border-white/20 text-gray-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all"
          >
            <VolumeX className="w-3.5 h-3.5" />
            <span>Sustur</span>
          </button>
        </div>
      </div>
    </div>
  );
};
