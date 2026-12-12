import React from 'react';
import { KaloriBesinDegeri } from '@/src/MalzemeCekmeceleri/TarifVeBesin/tipler';
import { Flame } from 'lucide-react';

interface KaloriGostergeKutusuProps {
  degerler: KaloriBesinDegeri;
  onDegerDegisti: (yeni: KaloriBesinDegeri) => void;
}

export const KaloriGostergeKutusu: React.FC<KaloriGostergeKutusuProps> = ({
  degerler,
  onDegerDegisti,
}) => {
  const guncelle = (alan: keyof KaloriBesinDegeri, deger: number) => {
    onDegerDegisti({
      ...degerler,
      [alan]: Math.max(0, deger || 0),
    });
  };

  return (
    <div className="bg-[#150717] border border-purple-900/50 rounded-2xl p-3 space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-gray-200 flex items-center gap-1.5">
          <Flame className="w-3.5 h-3.5 text-rose-400" />
          <span>1 Porsiyon Besin Değerleri</span>
        </span>
        <span className="text-[10px] text-purple-300">İsteğe bağlı düzenlenebilir</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        {/* Kalori */}
        <div className="bg-[#200A23] border border-rose-900/40 rounded-xl p-2 text-center">
          <span className="text-[10px] text-rose-300 font-bold block mb-1">🔥 Enerji (Kalori)</span>
          <div className="flex items-center justify-center gap-1">
            <input
              type="number"
              value={degerler.kalori || ''}
              onChange={(e) => guncelle('kalori', parseInt(e.target.value, 10))}
              className="w-16 bg-[#130713] text-center font-extrabold text-white text-xs py-1 rounded-lg border border-purple-800/60 focus:border-rose-400 outline-none"
            />
            <span className="text-[10px] text-gray-400">kcal</span>
          </div>
        </div>

        {/* Protein */}
        <div className="bg-[#200A23] border border-blue-900/40 rounded-xl p-2 text-center">
          <span className="text-[10px] text-blue-300 font-bold block mb-1">🥩 Protein</span>
          <div className="flex items-center justify-center gap-1">
            <input
              type="number"
              value={degerler.protein || ''}
              onChange={(e) => guncelle('protein', parseFloat(e.target.value))}
              className="w-14 bg-[#130713] text-center font-bold text-white text-xs py-1 rounded-lg border border-purple-800/60 focus:border-blue-400 outline-none"
            />
            <span className="text-[10px] text-gray-400">g</span>
          </div>
        </div>

        {/* Karbonhidrat */}
        <div className="bg-[#200A23] border border-amber-900/40 rounded-xl p-2 text-center">
          <span className="text-[10px] text-amber-300 font-bold block mb-1">🌾 Karbonhidrat</span>
          <div className="flex items-center justify-center gap-1">
            <input
              type="number"
              value={degerler.karbonhidrat || ''}
              onChange={(e) => guncelle('karbonhidrat', parseFloat(e.target.value))}
              className="w-14 bg-[#130713] text-center font-bold text-white text-xs py-1 rounded-lg border border-purple-800/60 focus:border-amber-400 outline-none"
            />
            <span className="text-[10px] text-gray-400">g</span>
          </div>
        </div>

        {/* Yağ */}
        <div className="bg-[#200A23] border border-yellow-900/40 rounded-xl p-2 text-center">
          <span className="text-[10px] text-yellow-300 font-bold block mb-1">🧈 Yağ</span>
          <div className="flex items-center justify-center gap-1">
            <input
              type="number"
              value={degerler.yag || ''}
              onChange={(e) => guncelle('yag', parseFloat(e.target.value))}
              className="w-14 bg-[#130713] text-center font-bold text-white text-xs py-1 rounded-lg border border-purple-800/60 focus:border-yellow-400 outline-none"
            />
            <span className="text-[10px] text-gray-400">g</span>
          </div>
        </div>
      </div>
    </div>
  );
};
