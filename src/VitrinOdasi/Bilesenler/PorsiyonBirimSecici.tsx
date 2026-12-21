import React from 'react';
import { Scale } from 'lucide-react';

interface PorsiyonBirimSeciciProps {
  value: string;
  onChange: (yeniBirim: string) => void;
  mod?: 'tekli' | 'coklu';
  label?: string;
}

const TEKLI_ONERILER = [
  '1 Kişilik Doyurucu Porsiyon',
  '4 Adet (~400 gr)',
  'Porsiyon',
  'Adet',
  'Kg',
  'Gram',
  'Tepsi',
  'Kavanoz',
  'Tabak',
  'Dilim',
  'Paket',
];

const COKLU_ONERILER = [
  '2-3 Kişilik Ziyafet Menüsü',
  '2 Kişilik Afyon Yöresel Gurme Menüsü',
  '4 Kişilik Aile Menüsü',
  '1 Kişilik Doyurucu Menü',
  '6 Kişilik Davet Menüsü',
  'Menü',
];

export const PorsiyonBirimSecici: React.FC<PorsiyonBirimSeciciProps> = ({
  value,
  onChange,
  mod = 'tekli',
  label = 'Porsiyon / Gramaj / Kişi Sayısı (Satış Birimi)',
}) => {
  const oneriler = mod === 'coklu' ? COKLU_ONERILER : TEKLI_ONERILER;
  const placeholderMetni =
    mod === 'coklu'
      ? 'Örn: 2-3 Kişilik Ziyafet Menüsü'
      : 'Örn: 4 Adet (~400 gr) veya 1 Kişilik Doyurucu Porsiyon';

  return (
    <div className="space-y-1.5">
      <label className="text-gray-300 font-semibold text-xs flex items-center gap-1.5">
        <Scale className="w-3.5 h-3.5 text-amber-400" />
        <span>{label}</span>
      </label>

      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholderMetni}
        className="w-full bg-[#130713] border border-purple-900/60 rounded-xl px-3 py-2 text-white placeholder-gray-500 focus:border-amber-400 outline-none font-bold text-xs"
      />

      {/* Hızlı Öneri Etiketleri */}
      <div className="flex flex-wrap items-center gap-1 pt-0.5">
        <span className="text-[10px] text-gray-400">Hızlı Seçim:</span>
        {oneriler.slice(0, 5).map((oneri) => {
          const aktif = value.trim().toLowerCase() === oneri.toLowerCase();
          return (
            <button
              key={oneri}
              type="button"
              onClick={() => onChange(oneri)}
              className={`px-2 py-0.5 rounded-md text-[10px] font-bold border transition-all cursor-pointer ${
                aktif
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/60'
                  : 'bg-[#150717] text-gray-400 border-purple-900/40 hover:text-gray-200 hover:border-purple-700'
              }`}
            >
              {oneri}
            </button>
          );
        })}
      </div>
    </div>
  );
};
