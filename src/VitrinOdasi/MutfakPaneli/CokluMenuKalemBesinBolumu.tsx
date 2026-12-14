import React, { useState } from 'react';
import { ChevronDown, ChevronUp, ShieldAlert, Flame } from 'lucide-react';
import { CokluMenuKalemiTipi } from '@/src/veritabani/VeriTipleri';
import { KaloriBesinDegeri, YasalAlerjenKodu } from '@/src/MalzemeCekmeceleri/TarifVeBesin/tipler';
import { TarifVeBesinFormBolumu } from '@/src/VitrinOdasi/Bilesenler/TarifVeBesin/TarifVeBesinFormBolumu';

interface CokluMenuKalemBesinBolumuProps {
  kalem: CokluMenuKalemiTipi;
  onParcaDegistir: (parca: Partial<CokluMenuKalemiTipi>) => void;
}

export const CokluMenuKalemBesinBolumu: React.FC<CokluMenuKalemBesinBolumuProps> = ({
  kalem,
  onParcaDegistir,
}) => {
  const [acik, setAcik] = useState(false);
  const [malzemelerMetni, setMalzemelerMetni] = useState<string>(() =>
    Array.isArray(kalem.malzemeler) ? kalem.malzemeler.join(', ') : ''
  );

  const alerjenListesi = (kalem.alerjenler as YasalAlerjenKodu[]) || [];
  const kaloriDegeri = Number(kalem.kalori_bilgisi?.kalori) || 0;
  const kaloriBilgisi: KaloriBesinDegeri = {
    kalori: kaloriDegeri,
    protein: Number(kalem.kalori_bilgisi?.protein) || 0,
    karbonhidrat: Number(kalem.kalori_bilgisi?.karbonhidrat) || 0,
    yag: Number(kalem.kalori_bilgisi?.yag) || 0,
    porsiyon_bilgisi: kalem.kalori_bilgisi?.porsiyon_bilgisi,
  };

  return (
    <div className="pt-1 border-t border-purple-900/40 space-y-2.5">
      <button
        type="button"
        onClick={() => setAcik((v) => !v)}
        className="w-full px-3 py-2 rounded-xl bg-[#1A0720] hover:bg-[#230B2B] border border-purple-800/60 flex items-center justify-between gap-2 text-left cursor-pointer transition-all"
      >
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span className="text-[11px] font-bold text-purple-100">
            Tarif, Alerjen &amp; Kalori Bilgisi
          </span>
          {alerjenListesi.length > 0 && (
            <span className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-extrabold">
              {alerjenListesi.length} Alerjen
            </span>
          )}
          {kaloriDegeri > 0 && (
            <span className="px-2 py-0.5 rounded-md bg-rose-500/20 border border-rose-500/40 text-rose-300 text-[10px] font-extrabold inline-flex items-center gap-1">
              <Flame className="w-2.5 h-2.5" />
              {kaloriDegeri} kcal
            </span>
          )}
          {alerjenListesi.length === 0 && kaloriDegeri === 0 && !kalem.tarif && (
            <span className="text-[10px] text-purple-300/70">
              (İsteğe bağlı — boş bırakılırsa vitrin otomatik tahmin eder)
            </span>
          )}
        </div>
        {acik ? (
          <ChevronUp className="w-4 h-4 text-amber-400 shrink-0" />
        ) : (
          <ChevronDown className="w-4 h-4 text-purple-300 shrink-0" />
        )}
      </button>

      {acik && (
        <TarifVeBesinFormBolumu
          tarif={kalem.tarif || ''}
          onTarifDegisti={(yeniTarif) => onParcaDegistir({ tarif: yeniTarif })}
          malzemeler={malzemelerMetni}
          onMalzemelerDegisti={(yeniMetin) => {
            setMalzemelerMetni(yeniMetin);
            onParcaDegistir({
              malzemeler: yeniMetin
                ? yeniMetin.split(/[\n,;•-]+/).map((s) => s.trim()).filter(Boolean)
                : [],
            });
          }}
          alerjenler={alerjenListesi}
          onAlerjenlerDegisti={(yeniAlerjenler) => onParcaDegistir({ alerjenler: yeniAlerjenler })}
          kaloriBilgisi={kaloriBilgisi}
          onKaloriBilgisiDegisti={(yeniKalori) =>
            onParcaDegistir({
              kalori_bilgisi: yeniKalori.kalori > 0 ? yeniKalori : undefined,
            })
          }
        />
      )}
    </div>
  );
};
