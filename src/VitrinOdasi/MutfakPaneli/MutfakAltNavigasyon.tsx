import React from 'react';
import { ShoppingBag, CalendarClock, UtensilsCrossed, Wallet, Store } from 'lucide-react';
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
  molaAktifMi = false,
}) => {
  const gorunurMu = useKaydirmaMenusu(60, 8, aktifSekme);
  const dukkanRozetSayisi = topluIhaleSayisi + kacirilanSiparisSayisi;
  const dukkanAltSeciliMi =
    aktifSekme === 'dukkanim' ||
    aktifSekme === 'toplu_ihaleler' ||
    aktifSekme === 'kacirilanlar';

  const ogeler: Array<{
    id: MutfakAnaSekme;
    etiket: string;
    ikon: React.ReactNode;
    rozet?: number;
    rozetVurgulu?: boolean;
    molaNoktasi?: boolean;
    seciliMi?: boolean;
  }> = [
    {
      id: 'siparisler',
      etiket: 'Sipariş',
      ikon: <ShoppingBag className="w-5 h-5" />,
      rozet: aktifSiparisSayisi > 0 ? aktifSiparisSayisi : undefined,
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
      rozet: dukkanRozetSayisi > 0 ? dukkanRozetSayisi : undefined,
      rozetVurgulu: true,
      molaNoktasi: molaAktifMi,
      seciliMi: dukkanAltSeciliMi,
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
      <div className="grid grid-cols-5 gap-1 px-2 py-1.5 pb-[max(0.45rem,env(safe-area-inset-bottom))]">
        {ogeler.map((oge) => {
          const secili = oge.seciliMi ?? aktifSekme === oge.id;
          return (
            <button
              key={oge.id}
              type="button"
              onClick={() => onSekmeSec(oge.id)}
              className={`relative flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-2xl transition-all cursor-pointer min-h-[58px] ${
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
                {oge.molaNoktasi && oge.rozet === undefined && (
                  <span
                    aria-label="Mola aktif"
                    className="absolute -top-1 -right-1.5 w-2.5 h-2.5 rounded-full bg-amber-400 border border-[#14051A] animate-pulse"
                  />
                )}
              </div>
              <span
                className={`text-[10.5px] leading-tight whitespace-nowrap ${
                  secili ? 'font-extrabold' : 'font-semibold'
                }`}
              >
                {oge.etiket}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
