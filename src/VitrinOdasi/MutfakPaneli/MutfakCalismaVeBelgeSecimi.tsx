import React from 'react';
import { BelgeGorselYuklemeKutusu } from './BelgeGorselYuklemeKutusu';

export type MutfakTuruSecimi = 'ev_mutfagi' | 'ticari_restoran';
export type BelgeDurumSecimi = 'evet' | 'hayir_alacagim' | '';

interface MutfakCalismaVeBelgeSecimiProps {
  mutfakTuru: MutfakTuruSecimi;
  hijyenBelgesi: BelgeDurumSecimi;
  hijyenBelgesiDegistir: (deger: BelgeDurumSecimi) => void;
  hijyenGorselUrl: string;
  hijyenGorselUrlDegistir: (url: string) => void;
  esnafMuafiyet: BelgeDurumSecimi;
  esnafMuafiyetDegistir: (deger: BelgeDurumSecimi) => void;
  ikinciBelgeGorselUrl: string;
  ikinciBelgeGorselUrlDegistir: (url: string) => void;
  onBelgeHata?: (mesaj: string) => void;
}

export const MutfakCalismaVeBelgeSecimi: React.FC<MutfakCalismaVeBelgeSecimiProps> = ({
  mutfakTuru,
  hijyenBelgesi,
  hijyenBelgesiDegistir,
  hijyenGorselUrl,
  hijyenGorselUrlDegistir,
  esnafMuafiyet,
  esnafMuafiyetDegistir,
  ikinciBelgeGorselUrl,
  ikinciBelgeGorselUrlDegistir,
  onBelgeHata,
}) => {
  const ticariMi = mutfakTuru === 'ticari_restoran';

  return (
    <div className="p-3 rounded-2xl bg-[#110417] border border-purple-800/60 space-y-3">
      {/* Hijyen ve Resmi Faaliyet Belgeleri */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-2">
          <p className="text-[11px] font-bold text-white leading-tight">
            Hijyen Belgesi <span className="text-amber-400">*</span>
            <span className="block text-[10px] font-normal text-gray-400">
              Varsa yükleyin, yoksa 3 günde bir zil ve bildirimle hatırlatılır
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
              <span>Var (Yükle)</span>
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
                onChange={() => {
                  hijyenBelgesiDegistir('hayir_alacagim');
                  hijyenGorselUrlDegistir('');
                }}
                className="w-3.5 h-3.5 accent-amber-400 cursor-pointer shrink-0"
                required
              />
              <span>Yok / Alacağım</span>
            </label>
          </div>

          {hijyenBelgesi === 'evet' && (
            <BelgeGorselYuklemeKutusu
              etiket="Hijyen Belgesi Fotoğrafı *"
              gorselUrl={hijyenGorselUrl}
              onGorselDegistir={hijyenGorselUrlDegistir}
              onHata={onBelgeHata}
            />
          )}
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-bold text-white leading-tight">
            {ticariMi ? 'Vergi Levhası / İşletme Belgesi' : 'Esnaf Muafiyeti'}{' '}
            <span className="text-amber-400">*</span>
            <span className="block text-[10px] font-normal text-gray-400">
              {ticariMi ? 'Resmi ticari faaliyet belgesi' : 'Vergi dairesinden ücretsiz alınır'}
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
              <span>Var (Yükle)</span>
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
                onChange={() => {
                  esnafMuafiyetDegistir('hayir_alacagim');
                  ikinciBelgeGorselUrlDegistir('');
                }}
                className="w-3.5 h-3.5 accent-amber-400 cursor-pointer shrink-0"
                required
              />
              <span>{ticariMi ? 'Eksik / Sonra' : 'Yok / Alacağım'}</span>
            </label>
          </div>

          {esnafMuafiyet === 'evet' && (
            <BelgeGorselYuklemeKutusu
              etiket={
                ticariMi
                  ? 'Vergi Levhası / İşletme Belgesi *'
                  : 'Esnaf Muafiyet Belgesi Fotoğrafı *'
              }
              gorselUrl={ikinciBelgeGorselUrl}
              onGorselDegistir={ikinciBelgeGorselUrlDegistir}
              onHata={onBelgeHata}
            />
          )}
        </div>
      </div>
    </div>
  );
};
