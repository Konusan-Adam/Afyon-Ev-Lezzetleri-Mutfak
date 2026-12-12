import React, { useState } from 'react';
import { YasalAlerjenKodu } from '@/src/MalzemeCekmeceleri/TarifVeBesin/tipler';
import { YASAL_14_ALERJEN_LISTESI } from '@/src/MalzemeCekmeceleri/TarifVeBesin/yasalAlerjenListesi';
import { ChevronDown, ChevronUp, ShieldAlert, Check } from 'lucide-react';

interface AlerjenSecimKutusuProps {
  seciliAlerjenler: YasalAlerjenKodu[];
  onAlerjenDegisti: (yeniListe: YasalAlerjenKodu[]) => void;
}

export const AlerjenSecimKutusu: React.FC<AlerjenSecimKutusuProps> = ({
  seciliAlerjenler,
  onAlerjenDegisti,
}) => {
  const [tumunuGoster, setTumunuGoster] = useState(false);

  const toggleAlerjen = (kod: YasalAlerjenKodu) => {
    if (seciliAlerjenler.includes(kod)) {
      onAlerjenDegisti(seciliAlerjenler.filter((k) => k !== kod));
    } else {
      onAlerjenDegisti([...seciliAlerjenler, kod]);
    }
  };

  const listelenecekler = tumunuGoster
    ? YASAL_14_ALERJEN_LISTESI
    : YASAL_14_ALERJEN_LISTESI.filter((a) => seciliAlerjenler.includes(a.kod));

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-gray-300 font-semibold flex items-center gap-1.5 text-xs">
          <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
          <span>Yasal Alerjen Uyarısı (14 Zorunlu Madde)</span>
        </label>
        <button
          type="button"
          onClick={() => setTumunuGoster(!tumunuGoster)}
          className="text-[11px] text-amber-300 hover:text-amber-200 flex items-center gap-1 font-bold cursor-pointer"
        >
          <span>{tumunuGoster ? 'Sadece Seçilenler' : 'Tüm 14 Alerjeni Aç'}</span>
          {tumunuGoster ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>
      </div>

      <p className="text-[11px] text-gray-400">
        Tarife göre otomatik seçildi. Yanlışsa üzerine basıp kaldırabilir veya eksikse ekleyebilirsiniz.
      </p>

      <div className="flex flex-wrap gap-1.5 pt-1">
        {listelenecekler.map((item) => {
          const seciliMi = seciliAlerjenler.includes(item.kod);
          return (
            <button
              key={item.kod}
              type="button"
              onClick={() => toggleAlerjen(item.kod)}
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                seciliMi
                  ? item.renkSinifi + ' ring-1 ring-amber-400/40 shadow-xs'
                  : 'bg-[#150717] text-gray-400 border-purple-900/40 hover:border-purple-700 hover:text-gray-200'
              }`}
              title={item.ornekler}
            >
              <span>{item.ikon}</span>
              <span>{item.kisaBaslik}</span>
              {seciliMi && <Check className="w-3 h-3 ml-0.5 text-amber-400 stroke-[3]" />}
            </button>
          );
        })}

        {listelenecekler.length === 0 && !tumunuGoster && (
          <div className="text-[11px] text-emerald-400 bg-emerald-950/30 border border-emerald-800/40 rounded-xl px-3 py-1.5">
            ✓ Şu an tespit edilen alerjen yok (veya eklemek için &quot;Tüm 14 Alerjeni Aç&quot;a basın).
          </div>
        )}
      </div>
    </div>
  );
};
