import React, { useRef, useState } from 'react';
import { Check, Image as ImageIcon, Loader2, Move, Star, X } from 'lucide-react';
import { gorselUrlGuvenliYap } from '@/src/MalzemeCekmeceleri/sunucuGorselYukleyici';

interface KapakOnizlemeKartiProps {
  gorselUrl: string;
  mutfakAdi: string;
  konumMetni: string;
  mutfakAcik: boolean;
  mutfakPuani: string;
  konumX: number;
  konumY: number;
  yakinlastirma: number;
  ayarlamaModu: boolean;
  kaydediliyor: boolean;
  onKonumDegistir: (x: number, y: number) => void;
  onAyarlamaModuAc: () => void;
  onAyarlamadanVazgec: () => void;
  onSadeceKonumKaydet: () => void;
  onBoyutOkundu?: (genislik: number, yukseklik: number) => void;
}

export const KapakOnizlemeKarti: React.FC<KapakOnizlemeKartiProps> = ({
  gorselUrl,
  mutfakAdi,
  konumMetni,
  mutfakAcik,
  mutfakPuani,
  konumX,
  konumY,
  yakinlastirma,
  ayarlamaModu,
  kaydediliyor,
  onKonumDegistir,
  onAyarlamaModuAc,
  onAyarlamadanVazgec,
  onSadeceKonumKaydet,
  onBoyutOkundu,
}) => {
  const [surukleniyor, setSurukleniyor] = useState(false);
  const [yazilariGizle, setYazilariGizle] = useState(false);
  const konteynerRef = useRef<HTMLDivElement>(null);
  const baslangicRef = useRef<{
    x: number;
    y: number;
    konumX: number;
    konumY: number;
    genislik: number;
    yukseklik: number;
  } | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!ayarlamaModu) return;
    if ((e.target as HTMLElement).closest('button, input, a')) return;
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {}
    const rect = konteynerRef.current?.getBoundingClientRect();
    baslangicRef.current = {
      x: e.clientX,
      y: e.clientY,
      konumX,
      konumY,
      genislik: rect?.width || 320,
      yukseklik: rect?.height || 210,
    };
    setSurukleniyor(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!surukleniyor || !baslangicRef.current) return;
    const b = baslangicRef.current;
    const dx = ((e.clientX - b.x) / Math.max(b.genislik, 120)) * 100;
    const dy = ((e.clientY - b.y) / Math.max(b.yukseklik, 120)) * 100;
    const yeniX = Math.min(100, Math.max(0, Math.round(b.konumX - dx)));
    const yeniY = Math.min(100, Math.max(0, Math.round(b.konumY - dy)));
    onKonumDegistir(yeniX, yeniY);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!surukleniyor) return;
    setSurukleniyor(false);
    baslangicRef.current = null;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}
  };

  return (
    <div
      ref={konteynerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative rounded-2xl overflow-hidden border transition-all bg-[#120415] h-[220px] flex flex-col justify-between select-none ${
        ayarlamaModu
          ? 'border-2 border-amber-400 ring-2 ring-amber-400/35 cursor-move touch-none'
          : 'border-purple-800/70'
      }`}
    >
      {gorselUrl ? (
        <img
          src={gorselUrlGuvenliYap(gorselUrl)}
          alt={`${mutfakAdi} Kapak Fotoğrafı`}
          referrerPolicy="no-referrer"
          draggable={false}
          onLoad={(e) => {
            const img = e.currentTarget;
            if (img.naturalWidth > 0 && img.naturalHeight > 0) {
              onBoyutOkundu?.(img.naturalWidth, img.naturalHeight);
            }
          }}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none transition-transform duration-75"
          style={{
            objectPosition: `${konumX}% ${konumY}%`,
            transform: `scale(${yakinlastirma})`,
            transformOrigin: `${konumX}% ${konumY}%`,
          }}
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-purple-400/60 gap-2 p-4 text-center">
          <ImageIcon className="w-9 h-9" />
          <span className="text-xs">Dükkan kapak fotoğrafı seçtiğinizde burada görünecektir</span>
        </div>
      )}

      {ayarlamaModu ? (
        <div className="relative z-20 m-2 flex items-center justify-between gap-2 p-2 rounded-xl bg-black/85 backdrop-blur-md border border-amber-500/60">
          <div className="flex items-center gap-1.5 text-amber-300 text-[11px] font-extrabold">
            <Move className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Görseli sürükleyerek hizalayın</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onAyarlamadanVazgec}
              className="px-2 py-1 rounded-lg bg-gray-800 hover:bg-gray-700 text-gray-200 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3 h-3" />
              <span>Vazgeç</span>
            </button>
            <button
              type="button"
              disabled={kaydediliyor}
              onClick={onSadeceKonumKaydet}
              className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-purple-950 text-[11px] font-black flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              {kaydediliyor ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
              <span>Konumu Kaydet</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="relative z-10 p-3 flex items-center justify-between gap-2">
          <span
            className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border backdrop-blur-md ${
              mutfakAcik
                ? 'bg-emerald-950/80 border-emerald-500/60 text-emerald-300'
                : 'bg-rose-950/80 border-rose-500/60 text-rose-300'
            }`}
          >
            {mutfakAcik ? '● Şu An Açık' : '● Kapalı'}
          </span>
          {gorselUrl && (
            <button
              type="button"
              onClick={onAyarlamaModuAc}
              className="px-2.5 py-1 rounded-xl bg-black/75 hover:bg-black/90 text-amber-300 border border-amber-500/40 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer backdrop-blur-md"
            >
              <Move className="w-3.5 h-3.5" />
              <span>Odak &amp; Yakınlık Ayarla</span>
            </button>
          )}
        </div>
      )}

      {ayarlamaModu && (
        <div className="relative z-10 flex items-center justify-center pointer-events-none">
          <span className="px-3 py-1 rounded-full bg-black/75 border border-amber-400/50 text-white text-[11px] font-mono font-bold">
            X:%{konumX} • Y:%{konumY} • {yakinlastirma.toFixed(2)}x
          </span>
        </div>
      )}

      <div
        className={`relative z-10 bg-gradient-to-t from-black/95 via-black/70 to-transparent p-3.5 pt-10 flex items-end justify-between gap-2 transition-opacity ${
          ayarlamaModu && yazilariGizle ? 'opacity-10' : 'opacity-100'
        }`}
      >
        <div className="min-w-0">
          <h4 className="text-sm font-black text-white truncate">{mutfakAdi}</h4>
          <p className="text-[11px] text-purple-200/85 truncate">{konumMetni}</p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {ayarlamaModu ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setYazilariGizle((v) => !v);
              }}
              className="px-2 py-1 rounded-lg bg-black/75 text-purple-200 border border-purple-700/60 text-[10px] font-bold cursor-pointer"
            >
              {yazilariGizle ? 'Kart Yazılarını Göster' : 'Kart Yazılarını Gizle'}
            </button>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-black/70 border border-amber-500/40 text-amber-300 text-[11px] font-bold">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span>{mutfakPuani}</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
