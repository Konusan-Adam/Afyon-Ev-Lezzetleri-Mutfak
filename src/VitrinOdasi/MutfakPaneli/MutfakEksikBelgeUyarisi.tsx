import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  FileWarning,
  UploadCloud,
  BellRing,
  ShoppingBag,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  EksikBelgeAnalizi,
  KacirilanSiparisOzeti,
} from '@/src/MalzemeCekmeceleri/MutfakYonetimi/BelgelerVeIzinler';
import { mutfakZiliCal } from '@/src/MalzemeCekmeceleri/Mutfak/MutfakZilServisi';

interface MutfakEksikBelgeUyarisiProps {
  analiz: EksikBelgeAnalizi;
  kacirilanSiparis?: KacirilanSiparisOzeti;
  ucGunlukModalAcik: boolean;
  satisKilitliMi?: boolean;
  onBelgelerimeGit: () => void;
  onUcGunlukModalErtele: () => void;
  onKacirilanTaleplereGit?: () => void;
}

export const MutfakEksikBelgeUyarisi: React.FC<MutfakEksikBelgeUyarisiProps> = ({
  analiz,
  kacirilanSiparis,
  ucGunlukModalAcik,
  satisKilitliMi = false,
  onBelgelerimeGit,
  onUcGunlukModalErtele,
  onKacirilanTaleplereGit,
}) => {
  const [acik, setAcik] = useState(false);
  const zilCalindiRef = useRef(false);
  const siradakiAdim = analiz.siradakiEksikAdim;

  useEffect(() => {
    if (!analiz.eksikVarMi || !siradakiAdim || !ucGunlukModalAcik) {
      zilCalindiRef.current = false;
      return;
    }
    if (zilCalindiRef.current) return;
    zilCalindiRef.current = true;
    mutfakZiliCal(
      `Eksik Belge: ${siradakiAdim.baslik}`,
      `Mutfağınızın onay süreci için lütfen ${siradakiAdim.baslik} belgesini yükleyiniz.`,
      { sureSn: 4 }
    );
  }, [analiz.eksikVarMi, siradakiAdim, ucGunlukModalAcik]);

  if (!analiz.eksikVarMi || !siradakiAdim) return null;

  const kacirilanSayi = kacirilanSiparis?.sayi || 0;
  const kacirilanTutar = kacirilanSiparis?.toplamTutar || 0;

  return (
    <>
      {/* İnce Akordiyon Eksik Belge Şeridi (Üzerine basılınca açılır, sadece sıradaki tek belgeyi gösterir) */}
      <div
        role="alert"
        className="bg-rose-950/60 border border-rose-500/60 rounded-xl text-rose-100 shadow-md overflow-hidden"
      >
        <button
          type="button"
          onClick={() => setAcik((mevcut) => !mevcut)}
          aria-expanded={acik}
          className="w-full px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-left cursor-pointer hover:bg-rose-900/30 transition-colors"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <FileWarning className="w-4 h-4 text-amber-300 shrink-0" />
            <span className="text-xs font-extrabold text-white truncate">
              Eksik Belge: <span className="text-amber-300">{siradakiAdim.baslik}</span>
            </span>
          </div>
          <span className="text-[11px] font-bold text-amber-300 flex items-center gap-1 shrink-0">
            <span>{acik ? 'Gizle' : 'Yükle'}</span>
            {acik ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </span>
        </button>

        {acik && (
          <div className="px-3.5 pb-3.5 pt-2.5 border-t border-rose-500/25 space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <p className="text-xs text-rose-100/90 leading-relaxed">
                {siradakiAdim.aciklama}{' '}
                {satisKilitliMi && (
                  <span className="text-amber-200 font-semibold">
                    Eksik evraklar tamamlanana kadar satış kapalıdır; menü ekleyebilirsiniz.{' '}
                  </span>
                )}
                {analiz.kalanGun > 0 && (
                  <span className="text-rose-200/75">
                    (Hatırlatma: {analiz.kalanGun} gün sonra)
                  </span>
                )}
              </p>
              <button
                type="button"
                onClick={onBelgelerimeGit}
                className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-purple-950 text-xs font-black flex items-center justify-center gap-1.5 shrink-0 cursor-pointer transition-colors"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                <span>Belgeyi Yükle</span>
              </button>
            </div>

            {kacirilanSayi > 0 && (
              <div className="px-3 py-2 rounded-lg bg-black/30 border border-amber-400/35 flex items-center justify-between gap-2 flex-wrap text-xs">
                <div className="flex items-center gap-1.5 text-amber-200 font-bold">
                  <ShoppingBag className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                  <span className="tabular-nums">
                    Kaçırılan sipariş: <strong className="text-white">{kacirilanSayi} adet</strong>
                    {kacirilanTutar > 0 ? ` (${kacirilanTutar} ₺)` : ''}
                  </span>
                </div>
                {onKacirilanTaleplereGit && (
                  <button
                    type="button"
                    onClick={onKacirilanTaleplereGit}
                    className="text-amber-300 hover:text-white font-black text-[11px] underline cursor-pointer"
                  >
                    Talepleri İncele →
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 3 Günde Bir Zil Çalıp Bildirim Atan Tek Belge Hatırlatma Penceresi */}
      {ucGunlukModalAcik &&
        typeof document !== 'undefined' &&
        createPortal(
          <div className="fixed inset-0 z-[9998] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-[#1A081E] border-2 border-amber-500/60 rounded-2xl p-5 space-y-4 shadow-2xl text-gray-100">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center shrink-0">
                  <BellRing className="w-6 h-6 text-amber-400 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-base font-black text-white">
                    Eksik Belge: {siradakiAdim.baslik}
                  </h3>
                  <p className="text-[11px] text-amber-300 font-semibold mt-0.5">
                    3 Günlük Zil &amp; Bildirim Hatırlatması
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-rose-950/50 border border-rose-700/50 space-y-1.5 text-xs">
                <div className="font-bold text-amber-200">{siradakiAdim.baslik}</div>
                <p className="text-gray-200 leading-relaxed">{siradakiAdim.aciklama}</p>
              </div>

              {kacirilanSayi > 0 && (
                <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-400/40 text-xs text-amber-200 font-bold tabular-nums">
                  Dikkat: Eksik evrak yüzünden şu ana kadar {kacirilanSayi} sipariş
                  {kacirilanTutar > 0 ? ` (${kacirilanTutar} ₺)` : ''} kaçırdınız.
                </div>
              )}

              <p className="text-xs text-gray-300 leading-relaxed">
                Mutfağınızın kesintisiz yayında kalması için{' '}
                <strong className="text-white">{siradakiAdim.baslik}</strong> fotoğrafını veya
                numarasını <strong className="text-white">Dükkanım → Belgelerim</strong> bölümünden
                yükleyip kaydediniz.
              </p>

              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    onUcGunlukModalErtele();
                    onBelgelerimeGit();
                  }}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-purple-950 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>Belgeyi Yükle</span>
                </button>
                <button
                  type="button"
                  onClick={onUcGunlukModalErtele}
                  className="py-2.5 px-4 rounded-xl bg-[#270E33] hover:bg-[#331343] border border-purple-700/60 text-purple-100 text-xs font-bold cursor-pointer transition-colors"
                >
                  Anladım (3 Gün Sonra Hatırlat)
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
