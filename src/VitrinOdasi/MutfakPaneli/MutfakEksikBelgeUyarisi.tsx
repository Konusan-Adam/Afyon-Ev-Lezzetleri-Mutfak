import React from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, FileWarning, UploadCloud, BellRing } from 'lucide-react';
import { EksikBelgeAnalizi } from '@/src/MalzemeCekmeceleri/MutfakYonetimi/BelgelerVeIzinler';

interface MutfakEksikBelgeUyarisiProps {
  analiz: EksikBelgeAnalizi;
  onGunlukModalAcik: boolean;
  onBelgelerimeGit: () => void;
  onGunlukModalErtele: () => void;
}

export const MutfakEksikBelgeUyarisi: React.FC<MutfakEksikBelgeUyarisiProps> = ({
  analiz,
  onGunlukModalAcik,
  onBelgelerimeGit,
  onGunlukModalErtele,
}) => {
  if (!analiz.eksikVarMi) return null;

  return (
    <>
      {/* Kapanmayan Kalıcı Eksik Belge Uyarısı (Mutfak belgeleri yükleyene kadar kalır) */}
      <div
        role="alert"
        className="bg-rose-950/65 border-2 border-rose-500/70 p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3.5 text-rose-100 shadow-lg shadow-rose-950/40"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-400/40 flex items-center justify-center shrink-0">
            <FileWarning className="w-5 h-5 text-rose-300" />
          </div>
          <div className="space-y-1">
            <h4 className="font-black text-sm text-white tracking-wide">
              Eksik Belgeleri Tamamlayın
            </h4>
            <p className="text-xs text-rose-100/90 leading-relaxed">
              Eksik belge(ler):{' '}
              <strong className="text-amber-300">{analiz.eksikBelgeler.join(' · ')}</strong>.{' '}
              Belgeler yüklenip kaydedilene kadar bu uyarı kapanmaz
              {analiz.kalanGun > 0
                ? ` (10 günlük periyodik hatırlatma: ${analiz.kalanGun} gün sonra).`
                : '.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onBelgelerimeGit}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-purple-950 text-xs font-black flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors shadow-md"
        >
          <UploadCloud className="w-4 h-4" />
          <span>Belgeleri Yükle</span>
        </button>
      </div>

      {/* 10 Günde Bir Çıkan Periyodik Hatırlatma Penceresi */}
      {onGunlukModalAcik &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-[9998] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-[#1A081E] border-2 border-amber-500/60 rounded-2xl p-5 space-y-4 shadow-2xl text-gray-100">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center shrink-0">
                  <BellRing className="w-6 h-6 text-amber-400" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">
                    Eksik Belgeleri Tamamlayın
                  </h3>
                  <p className="text-[11px] text-amber-300 font-semibold mt-0.5">
                    10 Günlük Periyodik Belge Hatırlatması
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-rose-950/50 border border-rose-700/50 space-y-1.5 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-rose-200">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>Sisteme henüz yüklenmemiş belgeleriniz var:</span>
                </div>
                <ul className="list-disc list-inside text-amber-200 font-semibold space-y-0.5">
                  {analiz.eksikBelgeler.map((belge) => (
                    <li key={belge}>{belge}</li>
                  ))}
                </ul>
              </div>

              <p className="text-xs text-gray-300 leading-relaxed">
                Mutfağınızın kesintisiz yayında kalması için eksik belgelerinizin fotoğrafını{' '}
                <strong className="text-white">Dükkanım → Belgelerim</strong> bölümünden yükleyip kaydediniz.
              </p>

              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onGunlukModalErtele();
                    onBelgelerimeGit();
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-purple-950 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>Hemen Belge Yükle</span>
                </button>
                <button
                  type="button"
                  onClick={onGunlukModalErtele}
                  className="py-2.5 px-4 rounded-xl bg-[#270E33] hover:bg-[#331343] border border-purple-700/60 text-purple-100 text-xs font-bold cursor-pointer transition-colors"
                >
                  Anladım (10 Gün Sonra Hatırlat)
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
