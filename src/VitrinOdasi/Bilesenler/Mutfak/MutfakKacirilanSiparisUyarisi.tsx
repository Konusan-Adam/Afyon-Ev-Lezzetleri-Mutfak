import React from 'react';
import { Flame, X, AlertTriangle, Store, FileText, ArrowRight, VolumeX } from 'lucide-react';
import { KacirilanSiparisTipi } from '@/src/veritabani/VeriTipleri';

export interface MutfakKacirilanSiparisUyarisiProps {
  uyari: KacirilanSiparisTipi | null;
  mutfakAcik?: boolean;
  onKapat: () => void;
  onDukkaniAc?: () => void;
  onEvraklaraGit?: () => void;
  onTalepleriIncele?: () => void;
}

export const MutfakKacirilanSiparisUyarisi: React.FC<MutfakKacirilanSiparisUyarisiProps> = ({
  uyari,
  mutfakAcik = true,
  onKapat,
  onDukkaniAc,
  onEvraklaraGit,
  onTalepleriIncele,
}) => {
  if (!uyari) return null;

  const kalemSayisi = uyari.kalemler?.length || 0;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-lg bg-gradient-to-b from-[#2F1108] via-[#1F0B06] to-[#120603] border-2 border-amber-500/80 rounded-3xl p-5 sm:p-6 text-white shadow-2xl shadow-amber-950/80 space-y-4 animate-scaleUp">
        {/* Başlık ve İkon */}
        <div className="flex items-start gap-3.5">
          <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-amber-500/20 border border-amber-400 flex items-center justify-center text-amber-400 shrink-0 shadow-lg shadow-amber-950 animate-pulse">
            <Flame className="w-7 h-7 sm:w-8 sm:h-8 text-amber-400" />
          </div>

          <div className="space-y-1 flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500 text-purple-950 text-[11px] font-black tracking-wider uppercase">
                KAÇIRILAN SİPARİŞ ALARMI
              </span>
              <span className="text-xs bg-black/50 text-amber-200 px-2 py-0.5 rounded-lg font-mono font-bold border border-amber-800/60">
                Az Önce
              </span>
            </div>
            <h3 className="text-base sm:text-lg font-black text-amber-100 leading-snug">
              Bir Müşteri Sipariş Vermek İstedi!
            </h3>
            <p className="text-xs text-amber-200/90 font-medium leading-relaxed">
              Dükkan kapalı veya evrak eksikliği nedeniyle müşteri siparişini tamamlayamadı.
            </p>
          </div>

          <button
            type="button"
            onClick={onKapat}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-amber-200 transition-colors cursor-pointer shrink-0"
            title="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Detay Bilgi Kartı */}
        <div className="p-3.5 rounded-2xl bg-black/60 border border-amber-900/60 space-y-2.5 text-xs">
          <div className="flex justify-between items-center text-gray-300">
            <span>Kaçan Sepet Tutarı:</span>
            <strong className="text-base sm:text-lg font-black text-amber-400">
              {uyari.sepet_tutari.toLocaleString('tr-TR')} ₺
            </strong>
          </div>

          <div className="flex justify-between items-center text-gray-300">
            <span>Müşteri (Maskeli):</span>
            <span className="font-bold text-white">{uyari.musteri_adi_maskeli}</span>
          </div>

          <div className="flex justify-between items-center text-gray-300">
            <span>Bölge / Mahalle:</span>
            <span className="font-bold text-emerald-300">{uyari.teslimat_mahalle}</span>
          </div>

          {/* İstenen Lezzetler */}
          {kalemSayisi > 0 && (
            <div className="pt-2 border-t border-amber-950/80 space-y-1">
              <span className="text-[11px] font-bold text-amber-300 block">
                İstenen Lezzetler ({kalemSayisi} Çeşit):
              </span>
              <div className="space-y-1 max-h-28 overflow-y-auto pr-1">
                {uyari.kalemler.map((kalem, idx) => (
                  <div
                    key={kalem.id || idx}
                    className="flex items-center justify-between text-xs py-0.5 text-gray-200"
                  >
                    <span className="truncate">
                      <strong className="text-amber-400">{kalem.adet}x</strong> {kalem.ad}
                    </span>
                    {kalem.toplam_fiyat !== undefined && kalem.toplam_fiyat > 0 && (
                      <span className="text-amber-300 font-bold shrink-0">
                        {kalem.toplam_fiyat} ₺
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {uyari.sebep && (
            <div className="pt-2 border-t border-amber-950/80 text-rose-300 flex items-start gap-1.5 text-[11px]">
              <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
              <span>
                Engel Nedeni: <strong>{uyari.sebep}</strong>
              </span>
            </div>
          )}
        </div>

        {/* Aksiyon Butonları */}
        <div className="pt-1 flex flex-col sm:flex-row gap-2">
          {!mutfakAcik && onDukkaniAc && (
            <button
              type="button"
              onClick={() => {
                onDukkaniAc();
                onKapat();
              }}
              className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-950 cursor-pointer transition-all"
            >
              <Store className="w-4 h-4" />
              <span>Dükkanı Hemen Aç</span>
            </button>
          )}

          {onEvraklaraGit && (
            <button
              type="button"
              onClick={() => {
                onKapat();
                onEvraklaraGit();
              }}
              className="flex-1 py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-purple-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-amber-950 cursor-pointer transition-all"
            >
              <FileText className="w-4 h-4" />
              <span>Evrakları Tamamla</span>
            </button>
          )}

          {onTalepleriIncele && (
            <button
              type="button"
              onClick={() => {
                onKapat();
                onTalepleriIncele();
              }}
              className="py-3 px-4 rounded-xl bg-[#2A101A] hover:bg-[#3A1425] border border-amber-500/40 text-amber-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all"
            >
              <span>Listeyi Gör</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={onKapat}
            className="py-3 px-4 rounded-xl bg-black/40 hover:bg-black/60 border border-white/20 text-gray-300 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all"
          >
            <VolumeX className="w-3.5 h-3.5" />
            <span>Sustur</span>
          </button>
        </div>
      </div>
    </div>
  );
};
