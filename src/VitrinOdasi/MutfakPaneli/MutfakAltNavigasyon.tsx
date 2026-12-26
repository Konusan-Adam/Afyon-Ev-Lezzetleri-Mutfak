import React from 'react';
import { ShoppingBag, Briefcase, CalendarClock, Flame, UtensilsCrossed, Wallet, Store, Coffee } from 'lucide-react';
import { useKaydirmaMenusu } from '@/src/MalzemeCekmeceleri/Mutfak/useKaydirmaMenusu';

export type MutfakAnaSekme =
  | 'siparisler'
  | 'toplu_ihaleler'
  | 'abonelikler'
  | 'kacirilanlar'
  | 'menum'
  | 'kazanc'
  | 'dukkanim';

interface MutfakAltNavigasyonProps {
  aktifSekme: MutfakAnaSekme;
  onSekmeSec: (sekme: MutfakAnaSekme) => void;
  aktifSiparisSayisi: number;
  topluIhaleSayisi?: number;
  abonelikSayisi?: number;
  kacirilanSiparisSayisi: number;
  yemekSayisi: number;
  subeStokUyariSayisi?: number;
  onMolaAc?: () => void;
  molaAktifMi?: boolean;
}

export const MutfakAltNavigasyon: React.FC<MutfakAltNavigasyonProps> = ({
  aktifSekme,
  onSekmeSec,
  aktifSiparisSayisi,
  topluIhaleSayisi = 0,
  abonelikSayisi = 0,
  kacirilanSiparisSayisi,
  yemekSayisi,
  subeStokUyariSayisi = 0,
  onMolaAc,
  molaAktifMi = false,
}) => {
  const gorunurMu = useKaydirmaMenusu(60, 8, aktifSekme);

  const ogeler: Array<{
    id: MutfakAnaSekme;
    etiket: string;
    ikon: React.ReactNode;
    rozet?: number;
    rozetVurgulu?: boolean;
  }> = [
    {
      id: 'siparisler',
      etiket: 'Sipariş',
      ikon: <ShoppingBag className="w-5 h-5" />,
      rozet: aktifSiparisSayisi > 0 ? aktifSiparisSayisi : undefined,
      rozetVurgulu: true,
    },
    {
      id: 'toplu_ihaleler',
      etiket: 'İhaleler',
      ikon: <Briefcase className="w-5 h-5" />,
      rozet: topluIhaleSayisi > 0 ? topluIhaleSayisi : undefined,
      rozetVurgulu: true,
    },
    {
      id: 'abonelikler',
      etiket: 'Abonelik',
      ikon: <CalendarClock className="w-5 h-5" />,
      rozet: abonelikSayisi > 0 ? abonelikSayisi : undefined,
      rozetVurgulu: true,
    },
    {
      id: 'kacirilanlar',
      etiket: 'Kaçırılan',
      ikon: <Flame className="w-5 h-5" />,
      rozet: kacirilanSiparisSayisi > 0 ? kacirilanSiparisSayisi : undefined,
      rozetVurgulu: true,
    },
    {
      id: 'menum',
      etiket: 'Menüm',
      ikon: <UtensilsCrossed className="w-5 h-5" />,
      rozet:
        subeStokUyariSayisi > 0
          ? subeStokUyariSayisi
          : yemekSayisi > 0
          ? yemekSayisi
          : undefined,
      rozetVurgulu: subeStokUyariSayisi > 0,
    },
    {
      id: 'kazanc',
      etiket: 'Kazancım',
      ikon: <Wallet className="w-5 h-5" />,
    },
    {
      id: 'dukkanim',
      etiket: 'Dükkanım',
      ikon: <Store className="w-5 h-5" />,
    },
  ];

  return (
    <nav
      aria-label="Mutfak Mobil Menü"
      className={`md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#14051A]/95 backdrop-blur-md border-t border-purple-900/70 shadow-[0_-8px_30px_rgba(0,0,0,0.65)] transition-all duration-300 ease-in-out ${
        gorunurMu
          ? 'translate-y-0 opacity-100 pointer-events-auto'
          : 'translate-y-full opacity-0 pointer-events-none'
      }`}
    >
      <div className="flex items-center gap-0.5 px-1 py-1.5 pb-[max(0.45rem,env(safe-area-inset-bottom))] overflow-x-auto">
        {ogeler.map((oge) => {
          const secili = aktifSekme === oge.id;
          return (
            <button
              key={oge.id}
              type="button"
              onClick={() => onSekmeSec(oge.id)}
              className={`relative flex-1 min-w-[46px] flex flex-col items-center justify-center gap-1 py-2 px-0.5 rounded-2xl transition-all cursor-pointer min-h-[58px] ${
                secili
                  ? 'bg-[#6D237A] text-white shadow-lg shadow-purple-950/60'
                  : 'text-purple-300/80 hover:text-white active:bg-purple-950/60'
              }`}
            >
              <div className="relative">
                {oge.ikon}
                {oge.rozet !== undefined && (
                  <span
                    className={`absolute -top-2 -right-2.5 min-w-[17px] h-[17px] px-1 rounded-full text-[9px] font-black flex items-center justify-center ${
                      oge.rozetVurgulu
                        ? 'bg-amber-400 text-purple-950 shadow'
                        : 'bg-purple-800 text-purple-100 border border-purple-500/40'
                    }`}
                  >
                    {oge.rozet}
                  </span>
                )}
              </div>
              <span
                className={`text-[9.5px] leading-tight truncate max-w-full ${
                  secili ? 'font-extrabold' : 'font-semibold'
                }`}
              >
                {oge.etiket}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={onMolaAc}
          className={`relative flex-1 min-w-[46px] flex flex-col items-center justify-center gap-1 py-2 px-0.5 rounded-2xl transition-all cursor-pointer min-h-[58px] ${
            molaAktifMi
              ? 'bg-amber-500/25 border border-amber-400 text-amber-300 shadow-lg shadow-amber-950/50 animate-pulse'
              : 'text-amber-300/90 hover:text-amber-200 active:bg-purple-950/60'
          }`}
        >
          <Coffee className="w-5 h-5" />
          <span className="text-[9.5px] leading-tight font-bold truncate max-w-full">
            {molaAktifMi ? 'Molada' : 'Mola'}
          </span>
        </button>
      </div>
    </nav>
  );
};
