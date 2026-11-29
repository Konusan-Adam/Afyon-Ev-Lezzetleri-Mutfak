import React from 'react';

export type CalismaModeliSecimi = 'sube_tedarikcisi' | 'sadece_site_uygulama' | 'her_ikisi' | '';
export type BelgeDurumSecimi = 'evet' | 'hayir_alacagim' | '';

interface MutfakCalismaVeBelgeSecimiProps {
  calismaModeli: CalismaModeliSecimi;
  calismaModeliDegistir: (deger: CalismaModeliSecimi) => void;
  hijyenBelgesi: BelgeDurumSecimi;
  hijyenBelgesiDegistir: (deger: BelgeDurumSecimi) => void;
  esnafMuafiyet: BelgeDurumSecimi;
  esnafMuafiyetDegistir: (deger: BelgeDurumSecimi) => void;
}

const CALISMA_MODELLERI: { deger: Exclude<CalismaModeliSecimi, ''>; baslik: string; ozet: string }[] = [
  {
    deger: 'sube_tedarikcisi',
    baslik: 'Şube Tedarikçisi',
    ozet: 'Her gün düzenli üretim yapabilirim.',
  },
  {
    deger: 'sadece_site_uygulama',
    baslik: 'Sadece Site / Uygulama',
    ozet: 'Müsait olduğum gün ve saatlerde üretim yapabilirim.',
  },
  {
    deger: 'her_ikisi',
    baslik: 'Her İkisi de',
    ozet: 'Hem şubeye düzenli üretim hem site/uygulama satışı yapabilirim.',
  },
];

export const MutfakCalismaVeBelgeSecimi: React.FC<MutfakCalismaVeBelgeSecimiProps> = ({
  calismaModeli,
  calismaModeliDegistir,
  hijyenBelgesi,
  hijyenBelgesiDegistir,
  esnafMuafiyet,
  esnafMuafiyetDegistir,
}) => {
  return (
    <div className="p-3 rounded-2xl bg-[#110417] border border-purple-800/60 space-y-3">
      {/* 1. Çalışma Modeli */}
      <div className="space-y-1.5">
        <p className="text-xs font-bold text-white">
          Çalışma Modeli <span className="text-amber-400">*</span>
        </p>
        <div className="grid grid-cols-1 gap-1.5">
          {CALISMA_MODELLERI.map((secenek) => {
            const secili = calismaModeli === secenek.deger;
            return (
              <label
                key={secenek.deger}
                className={`flex items-start gap-2.5 px-3 py-2 rounded-xl border text-xs cursor-pointer transition-colors ${
                  secili
                    ? 'bg-purple-900/40 border-amber-400/70 text-white'
                    : 'bg-[#16071D] border-purple-900/50 text-gray-300 hover:border-purple-700'
                }`}
              >
                <input
                  type="radio"
                  name="calismaModeli"
                  value={secenek.deger}
                  checked={secili}
                  onChange={() => calismaModeliDegistir(secenek.deger)}
                  className="mt-0.5 w-4 h-4 accent-amber-400 cursor-pointer shrink-0"
                  required
                />
                <span className="leading-snug">
                  <strong className="text-white">{secenek.baslik}:</strong> {secenek.ozet}
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* 2 & 3. Hijyen ve Esnaf Muafiyet Belgeleri (Yan yana kompakt) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-purple-900/50">
        <div className="space-y-1.5">
          <p className="text-[11px] font-bold text-white leading-tight">
            Hijyen Belgesi <span className="text-amber-400">*</span>
            <span className="block text-[10px] font-normal text-gray-400">
              Yoksa açılışa kadar alınmalıdır
            </span>
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            <label
              className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl border text-[11px] font-semibold cursor-pointer transition-colors ${
                hijyenBelgesi === 'evet'
                  ? 'bg-purple-900/40 border-amber-400/70 text-white'
                  : 'bg-[#16071D] border-purple-900/50 text-gray-300'
              }`}
            >
              <input
                type="radio"
                name="hijyenBelgesi"
                value="evet"
                checked={hijyenBelgesi === 'evet'}
                onChange={() => hijyenBelgesiDegistir('evet')}
                className="w-3.5 h-3.5 accent-amber-400 cursor-pointer shrink-0"
                required
              />
              <span>Var</span>
            </label>
            <label
              className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl border text-[11px] font-semibold cursor-pointer transition-colors ${
                hijyenBelgesi === 'hayir_alacagim'
                  ? 'bg-purple-900/40 border-amber-400/70 text-white'
                  : 'bg-[#16071D] border-purple-900/50 text-gray-300'
              }`}
            >
              <input
                type="radio"
                name="hijyenBelgesi"
                value="hayir_alacagim"
                checked={hijyenBelgesi === 'hayir_alacagim'}
                onChange={() => hijyenBelgesiDegistir('hayir_alacagim')}
                className="w-3.5 h-3.5 accent-amber-400 cursor-pointer shrink-0"
                required
              />
              <span>Alacağım</span>
            </label>
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-[11px] font-bold text-white leading-tight">
            Esnaf Muafiyeti <span className="text-amber-400">*</span>
            <span className="block text-[10px] font-normal text-gray-400">
              Vergi dairesinden ücretsiz alınır
            </span>
          </p>
          <div className="grid grid-cols-2 gap-1.5">
            <label
              className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl border text-[11px] font-semibold cursor-pointer transition-colors ${
                esnafMuafiyet === 'evet'
                  ? 'bg-purple-900/40 border-amber-400/70 text-white'
                  : 'bg-[#16071D] border-purple-900/50 text-gray-300'
              }`}
            >
              <input
                type="radio"
                name="esnafMuafiyet"
                value="evet"
                checked={esnafMuafiyet === 'evet'}
                onChange={() => esnafMuafiyetDegistir('evet')}
                className="w-3.5 h-3.5 accent-amber-400 cursor-pointer shrink-0"
                required
              />
              <span>Var</span>
            </label>
            <label
              className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl border text-[11px] font-semibold cursor-pointer transition-colors ${
                esnafMuafiyet === 'hayir_alacagim'
                  ? 'bg-purple-900/40 border-amber-400/70 text-white'
                  : 'bg-[#16071D] border-purple-900/50 text-gray-300'
              }`}
            >
              <input
                type="radio"
                name="esnafMuafiyet"
                value="hayir_alacagim"
                checked={esnafMuafiyet === 'hayir_alacagim'}
                onChange={() => esnafMuafiyetDegistir('hayir_alacagim')}
                className="w-3.5 h-3.5 accent-amber-400 cursor-pointer shrink-0"
                required
              />
              <span>Alacağım</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};
