import React from 'react';
import { Loader2, Power } from 'lucide-react';

interface DukkanDurumSwitchProps {
  acikMi: boolean;
  yukleniyor?: boolean;
  islemdeMi?: boolean;
  moladaMi?: boolean;
  kilitliMi?: boolean;
  kilitMetni?: string;
  baslik?: string;
  onDegistir: () => void;
}

export const DukkanDurumSwitch: React.FC<DukkanDurumSwitchProps> = ({
  acikMi,
  yukleniyor = false,
  islemdeMi = false,
  moladaMi = false,
  kilitliMi = false,
  kilitMetni = 'Satış Kapalı',
  baslik,
  onDegistir,
}) => {
  const devreDisi = yukleniyor || islemdeMi || kilitliMi;
  const etkinAcik = !yukleniyor && !kilitliMi && acikMi;

  const durumMetni = yukleniyor
    ? 'Yükleniyor...'
    : kilitliMi
    ? kilitMetni
    : etkinAcik
    ? 'Dükkan Açık'
    : moladaMi
    ? 'Molada'
    : 'Dükkan Kapalı';

  const cerceveSinifi = yukleniyor
    ? 'bg-purple-950/90 border-purple-600/60 text-purple-200'
    : kilitliMi
    ? 'bg-rose-950/70 border-rose-500/40 text-rose-200'
    : etkinAcik
    ? 'bg-emerald-950/90 border-emerald-500/70 text-emerald-300 shadow-emerald-900/40 shadow-sm hover:border-emerald-400'
    : moladaMi
    ? 'bg-amber-950/80 border-amber-500/60 text-amber-300 hover:border-amber-400'
    : 'bg-rose-950/90 border-rose-500/70 text-rose-300 hover:border-rose-400';

  const raySinifi = yukleniyor
    ? 'bg-purple-700/70'
    : kilitliMi
    ? 'bg-rose-900/80'
    : etkinAcik
    ? 'bg-emerald-500'
    : moladaMi
    ? 'bg-amber-500'
    : 'bg-rose-600/80';

  const ikonSinifi = yukleniyor
    ? 'text-purple-700'
    : etkinAcik
    ? 'text-emerald-600'
    : moladaMi
    ? 'text-amber-600'
    : 'text-rose-600';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={etkinAcik}
      aria-label={durumMetni}
      disabled={devreDisi}
      onClick={onDegistir}
      title={baslik || durumMetni}
      className={`inline-flex items-center gap-2.5 pl-3 pr-2 py-1.5 rounded-full border text-xs font-extrabold transition-all shrink-0 select-none ${cerceveSinifi} ${
        devreDisi ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer active:scale-[0.98]'
      }`}
    >
      <span className="whitespace-nowrap">{durumMetni}</span>
      <span
        className={`relative inline-flex items-center w-11 h-6 rounded-full p-0.5 transition-colors duration-200 shrink-0 ${raySinifi}`}
      >
        <span
          className={`w-5 h-5 rounded-full bg-white shadow-md transition-transform duration-200 flex items-center justify-center ${
            etkinAcik ? 'translate-x-5' : 'translate-x-0'
          }`}
        >
          {yukleniyor || islemdeMi ? (
            <Loader2 className={`w-3 h-3 animate-spin ${ikonSinifi}`} />
          ) : (
            <Power className={`w-3 h-3 ${ikonSinifi}`} />
          )}
        </span>
      </span>
    </button>
  );
};
