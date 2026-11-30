import React from 'react';
import { MoveHorizontal, MoveVertical, RotateCcw, Sliders, ZoomIn } from 'lucide-react';

interface KapakAyarKontrolCubuguProps {
  konumX: number;
  konumY: number;
  yakinlastirma: number;
  onKonumXDegistir: (x: number) => void;
  onKonumYDegistir: (y: number) => void;
  onYakinlastirmaDegistir: (z: number) => void;
  onSifirla: () => void;
}

export const KapakAyarKontrolCubugu: React.FC<KapakAyarKontrolCubuguProps> = ({
  konumX,
  konumY,
  yakinlastirma,
  onKonumXDegistir,
  onKonumYDegistir,
  onYakinlastirmaDegistir,
  onSifirla,
}) => {
  return (
    <div className="p-3.5 rounded-2xl bg-[#140517] border border-amber-500/50 space-y-3 animate-fadeIn">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
          <Sliders className="w-4 h-4" />
          <span>Hassas Kapak Odak &amp; Ölçek Ayarı</span>
        </div>
        <button
          type="button"
          onClick={onSifirla}
          className="text-[11px] text-gray-300 hover:text-amber-300 flex items-center gap-1 cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          <span>Merkezle (1.0x)</span>
        </button>
      </div>

      <div className="space-y-2.5 text-[11px]">
        <div>
          <div className="flex justify-between text-gray-300 mb-1">
            <span className="flex items-center gap-1">
              <MoveVertical className="w-3.5 h-3.5 text-amber-400" />
              Dikey Odak
            </span>
            <span className="font-mono font-bold text-amber-300">%{konumY}</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={konumY}
            onChange={(e) => onKonumYDegistir(Number(e.target.value))}
            className="w-full h-2 bg-[#25082C] rounded-lg appearance-none cursor-pointer accent-amber-500"
          />
        </div>

        <div>
          <div className="flex justify-between text-gray-300 mb-1">
            <span className="flex items-center gap-1">
              <MoveHorizontal className="w-3.5 h-3.5 text-amber-400" />
              Yatay Odak
            </span>
            <span className="font-mono font-bold text-amber-300">%{konumX}</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={konumX}
            onChange={(e) => onKonumXDegistir(Number(e.target.value))}
            className="w-full h-2 bg-[#25082C] rounded-lg appearance-none cursor-pointer accent-amber-500"
          />
        </div>

        <div>
          <div className="flex justify-between text-gray-300 mb-1">
            <span className="flex items-center gap-1">
              <ZoomIn className="w-3.5 h-3.5 text-amber-400" />
              Yakınlaştırma
            </span>
            <span className="font-mono font-bold text-amber-300">{yakinlastirma.toFixed(2)}x</span>
          </div>
          <input
            type="range"
            min="1"
            max="2"
            step="0.05"
            value={yakinlastirma}
            onChange={(e) => onYakinlastirmaDegistir(Number(e.target.value))}
            className="w-full h-2 bg-[#25082C] rounded-lg appearance-none cursor-pointer accent-amber-500"
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-1.5 pt-1 flex-wrap">
        <span className="text-[10px] text-gray-400 font-semibold">Hızlı Dikey Odak:</span>
        <div className="flex gap-1.5">
          {[
            { etiket: 'Üst (%15)', y: 15 },
            { etiket: 'Orta (%50)', y: 50 },
            { etiket: 'Alt (%85)', y: 85 },
          ].map((h) => (
            <button
              key={h.y}
              type="button"
              onClick={() => onKonumYDegistir(h.y)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                konumY === h.y
                  ? 'bg-amber-500 text-purple-950 border-amber-400'
                  : 'bg-[#1D0823] text-gray-300 border-purple-900/60 hover:text-white'
              }`}
            >
              {h.etiket}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
