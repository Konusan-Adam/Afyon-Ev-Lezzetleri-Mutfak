import React from 'react';
import {
  Phone,
  Lock,
  Loader2,
  ShieldCheck,
  User,
  Store,
  ShieldQuestion,
  MapPin,
  FileCheck2,
  Home,
  Building2,
} from 'lucide-react';
import { GUVENLIK_SORULARI } from '@/src/MalzemeCekmeceleri/GuvenlikSorusuServisi';
import { HukukiSozlesme } from '@/src/MalzemeCekmeceleri/HukukVeSozlesmeler/tipler';
import {
  BelgeDurumSecimi,
  MutfakTuruSecimi,
  MutfakCalismaVeBelgeSecimi,
} from './MutfakCalismaVeBelgeSecimi';
import { GorunmezBotTuzagi } from './GorunmezBotTuzagi';

interface MutfakKayitFormuProps {
  mutfakTuru: MutfakTuruSecimi;
  mutfakTuruDegistir: (tur: MutfakTuruSecimi) => void;
  adSoyad: string;
  adSoyadDegistir: (deger: string) => void;
  isletmeAdi: string;
  isletmeAdiDegistir: (deger: string) => void;
  telefon: string;
  telefonDegistir: (deger: string) => void;
  sifre: string;
  sifreDegistir: (deger: string) => void;
  ilce: string;
  ilceDegistir: (deger: string) => void;
  adres: string;
  adresDegistir: (deger: string) => void;
  guvenlikSorusu: string;
  guvenlikSorusuDegistir: (deger: string) => void;
  guvenlikCevabi: string;
  guvenlikCevabiDegistir: (deger: string) => void;
  hijyenBelgesi: BelgeDurumSecimi;
  hijyenBelgesiDegistir: (deger: BelgeDurumSecimi) => void;
  hijyenGorselUrl: string;
  hijyenGorselUrlDegistir: (url: string) => void;
  esnafMuafiyet: BelgeDurumSecimi;
  esnafMuafiyetDegistir: (deger: BelgeDurumSecimi) => void;
  ikinciBelgeGorselUrl: string;
  ikinciBelgeGorselUrlDegistir: (url: string) => void;
  onBelgeHata?: (mesaj: string) => void;
  kayitSozlesmeleri: HukukiSozlesme[];
  zorunluSozlesmeSayisi: number;
  onaylananSayisi: number;
  sozlesmelerTamam: boolean;
  okunanTurler: Record<string, boolean>;
  onayliTurler: Record<string, boolean>;
  sozlesmeOnayDegistir: (tur: string, onayli: boolean) => void;
  sozlesmeOkuAc: (tur: string) => void;
  botTuzagi: string;
  botTuzagiDegistir: (deger: string) => void;
  yukleniyor: boolean;
  kilitliMi: boolean;
  kalanSaniye: number;
  onGonder: (e: React.FormEvent) => void;
}

export const MutfakKayitFormu: React.FC<MutfakKayitFormuProps> = ({
  mutfakTuru,
  mutfakTuruDegistir,
  adSoyad,
  adSoyadDegistir,
  isletmeAdi,
  isletmeAdiDegistir,
  telefon,
  telefonDegistir,
  sifre,
  sifreDegistir,
  ilce,
  ilceDegistir,
  adres,
  adresDegistir,
  guvenlikSorusu,
  guvenlikSorusuDegistir,
  guvenlikCevabi,
  guvenlikCevabiDegistir,
  hijyenBelgesi,
  hijyenBelgesiDegistir,
  hijyenGorselUrl,
  hijyenGorselUrlDegistir,
  esnafMuafiyet,
  esnafMuafiyetDegistir,
  ikinciBelgeGorselUrl,
  ikinciBelgeGorselUrlDegistir,
  onBelgeHata,
  kayitSozlesmeleri,
  zorunluSozlesmeSayisi,
  onaylananSayisi,
  sozlesmelerTamam,
  okunanTurler,
  onayliTurler,
  sozlesmeOnayDegistir,
  sozlesmeOkuAc,
  botTuzagi,
  botTuzagiDegistir,
  yukleniyor,
  kilitliMi,
  kalanSaniye,
  onGonder,
}) => {
  const ticariMi = mutfakTuru === 'ticari_restoran';

  return (
    <form onSubmit={onGonder} className="flex-1 min-h-0 flex flex-col">
      <GorunmezBotTuzagi
        deger={botTuzagi}
        degistir={botTuzagiDegistir}
        alanAdi="kayit_web_sayfasi_url"
      />

      {/* Tek Sayfa Kaydırılabilir Form Gövdesi */}
      <div className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-3 space-y-3">
        {/* Mutfak Türü Seçimi */}
        <div>
          <label className="block text-xs font-semibold text-purple-300 mb-1.5">
            Mutfak Türü <span className="text-amber-400">*</span>
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => mutfakTuruDegistir('ev_mutfagi')}
              className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                mutfakTuru === 'ev_mutfagi'
                  ? 'bg-purple-900/45 border-amber-400/80 text-white shadow-sm'
                  : 'bg-[#120518] border-purple-900/60 text-gray-300 hover:border-purple-700'
              }`}
            >
              <Home
                className={`w-4 h-4 shrink-0 ${
                  mutfakTuru === 'ev_mutfagi' ? 'text-amber-400' : 'text-purple-400'
                }`}
              />
              <div className="min-w-0">
                <div className="text-xs font-bold leading-tight">Ev Mutfağı</div>
                <div className="text-[10px] text-gray-400 truncate">Evden üretim</div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => mutfakTuruDegistir('ticari_restoran')}
              className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                mutfakTuru === 'ticari_restoran'
                  ? 'bg-purple-900/45 border-amber-400/80 text-white shadow-sm'
                  : 'bg-[#120518] border-purple-900/60 text-gray-300 hover:border-purple-700'
              }`}
            >
              <Building2
                className={`w-4 h-4 shrink-0 ${
                  mutfakTuru === 'ticari_restoran' ? 'text-amber-400' : 'text-purple-400'
                }`}
              />
              <div className="min-w-0">
                <div className="text-xs font-bold leading-tight">Ticari Mutfak</div>
                <div className="text-[10px] text-gray-400 truncate">Restoran / İşletme</div>
              </div>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-semibold text-purple-300 mb-1">
              Ad Soyad <span className="text-amber-400">*</span>
            </label>
            <div className="relative flex items-center">
              <User className="absolute left-3 w-4 h-4 text-purple-400" />
              <input
                type="text"
                value={adSoyad}
                onChange={(e) => adSoyadDegistir(e.target.value)}
                placeholder="Örn: Ayşe Demir"
                className="w-full pl-9 pr-3 py-2.5 text-xs bg-[#120518] border border-purple-900/60 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-amber-400"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-purple-300 mb-1">
              {ticariMi ? 'Restoran / İşletme Adı' : 'Mutfak / İşletme Adı'}{' '}
              <span className="text-amber-400">*</span>
            </label>
            <div className="relative flex items-center">
              <Store className="absolute left-3 w-4 h-4 text-purple-400" />
              <input
                type="text"
                value={isletmeAdi}
                onChange={(e) => isletmeAdiDegistir(e.target.value)}
                placeholder={ticariMi ? 'Örn: Afyon Lezzet Sofrası' : 'Örn: Ayşe Hanım Mutfağı'}
                className="w-full pl-9 pr-3 py-2.5 text-xs bg-[#120518] border border-purple-900/60 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-amber-400"
                required
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-semibold text-purple-300 mb-1">
              Telefon <span className="text-amber-400">*</span>
            </label>
            <div className="relative flex items-center">
              <Phone className="absolute left-3 w-4 h-4 text-purple-400" />
              <input
                type="tel"
                value={telefon}
                onChange={(e) => telefonDegistir(e.target.value)}
                placeholder="05XX XXX XX XX"
                className="w-full pl-9 pr-3 py-2.5 text-xs bg-[#120518] border border-purple-900/60 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-amber-400"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-purple-300 mb-1">
              Şifre <span className="text-amber-400">*</span>
            </label>
            <div className="relative flex items-center">
              <Lock className="absolute left-3 w-4 h-4 text-purple-400" />
              <input
                type="password"
                value={sifre}
                onChange={(e) => sifreDegistir(e.target.value)}
                placeholder="En az 4 karakter"
                className="w-full pl-9 pr-3 py-2.5 text-xs bg-[#120518] border border-purple-900/60 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-amber-400"
                required
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div>
            <label className="block text-xs font-semibold text-purple-300 mb-1">İlçe</label>
            <input
              type="text"
              value={ilce}
              onChange={(e) => ilceDegistir(e.target.value)}
              placeholder="Merkez"
              className="w-full px-3 py-2.5 text-xs bg-[#120518] border border-purple-900/60 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-purple-300 mb-1">
              Mutfak Açık Adresi <span className="text-amber-400">*</span>
            </label>
            <div className="relative flex items-center">
              <MapPin className="absolute left-3 w-4 h-4 text-purple-400" />
              <input
                type="text"
                value={adres}
                onChange={(e) => adresDegistir(e.target.value)}
                placeholder="Mahalle, sokak, bina ve daire no"
                className="w-full pl-9 pr-3 py-2.5 text-xs bg-[#120518] border border-purple-900/60 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-amber-400"
                required
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 border-t border-purple-900/40">
          <div>
            <label className="block text-xs font-semibold text-purple-300 mb-1">
              Güvenlik Sorusu <span className="text-amber-400">*</span>
            </label>
            <div className="relative flex items-center">
              <ShieldQuestion className="absolute left-3 w-4 h-4 text-amber-400 pointer-events-none" />
              <select
                value={guvenlikSorusu}
                onChange={(e) => guvenlikSorusuDegistir(e.target.value)}
                className="w-full pl-9 pr-2.5 py-2.5 text-xs bg-[#120518] border border-purple-900/60 rounded-xl text-white focus:outline-none focus:border-amber-400 cursor-pointer"
                required
              >
                {GUVENLIK_SORULARI.map((soru) => (
                  <option key={soru} value={soru} className="bg-[#16071D] text-white">
                    {soru}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-purple-300 mb-1">
              Güvenlik Cevabı <span className="text-amber-400">*</span>
            </label>
            <input
              type="text"
              value={guvenlikCevabi}
              onChange={(e) => guvenlikCevabiDegistir(e.target.value)}
              placeholder="Şifre kurtarma cevabınız"
              className="w-full px-3 py-2.5 text-xs bg-[#120518] border border-purple-900/60 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-amber-400"
              required
            />
          </div>
        </div>

        <MutfakCalismaVeBelgeSecimi
          mutfakTuru={mutfakTuru}
          hijyenBelgesi={hijyenBelgesi}
          hijyenBelgesiDegistir={hijyenBelgesiDegistir}
          hijyenGorselUrl={hijyenGorselUrl}
          hijyenGorselUrlDegistir={hijyenGorselUrlDegistir}
          esnafMuafiyet={esnafMuafiyet}
          esnafMuafiyetDegistir={esnafMuafiyetDegistir}
          ikinciBelgeGorselUrl={ikinciBelgeGorselUrl}
          ikinciBelgeGorselUrlDegistir={ikinciBelgeGorselUrlDegistir}
          onBelgeHata={onBelgeHata}
        />

        {/* Yasal Sözleşme Onayları */}
        <div className="p-3 rounded-2xl bg-[#110417] border border-purple-800/60 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
              <FileCheck2 className="w-4 h-4" />
              <span>Yasal Sözleşme ve Onaylar</span>
            </div>
            <span className="text-[11px] font-semibold text-purple-200 tabular-nums">
              {onaylananSayisi} / {kayitSozlesmeleri.length} Onaylandı
            </span>
          </div>

          {kayitSozlesmeleri.map((soz, idx) => {
            const okundu = Boolean(okunanTurler[soz.tur]);
            const onayli = Boolean(onayliTurler[soz.tur]);
            const zorunlu = soz.zorunluMu !== false;

            return (
              <div
                key={soz.tur}
                className={`flex items-start gap-2.5 text-[11px] text-gray-200 leading-snug ${
                  idx > 0 ? 'pt-2 border-t border-purple-900/40' : ''
                }`}
              >
                <input
                  type="checkbox"
                  checked={onayli}
                  onChange={(e) => {
                    if (!okundu) {
                      sozlesmeOkuAc(soz.tur);
                      return;
                    }
                    sozlesmeOnayDegistir(soz.tur, e.target.checked);
                  }}
                  className="mt-0.5 w-4 h-4 rounded accent-amber-400 cursor-pointer shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => sozlesmeOkuAc(soz.tur)}
                    className="text-amber-300 underline hover:text-amber-200 font-semibold cursor-pointer text-left"
                  >
                    {soz.baslik}
                  </button>
                  <span> metnini okudum, kabul ediyorum. </span>
                  {zorunlu ? (
                    <span className="text-amber-400">*</span>
                  ) : (
                    <span className="text-gray-400">(İsteğe bağlı)</span>
                  )}
                  <span className="ml-1.5 text-[10px]">
                    {okundu && onayli ? (
                      <span className="text-emerald-400 font-semibold">✓ Onaylandı</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => sozlesmeOkuAc(soz.tur)}
                        className="text-amber-300/90 hover:text-amber-200 font-semibold cursor-pointer"
                      >
                        Oku →
                      </button>
                    )}
                  </span>
                </div>
              </div>
            );
          })}

          {!sozlesmelerTamam && (
            <p className="text-[11px] text-amber-300/90 font-medium pt-1">
              Devam etmek için zorunlu sözleşmeleri ({zorunluSozlesmeSayisi} adet) okuyup onaylayınız.
            </p>
          )}
        </div>
      </div>

      {/* Sabit Alt İşlem Çubuğu */}
      <div className="shrink-0 px-4 sm:px-6 py-3 border-t border-purple-900/40 bg-[#130519]">
        <button
          type="submit"
          disabled={yukleniyor || !sozlesmelerTamam || kilitliMi}
          className={`w-full py-3 rounded-xl text-xs font-extrabold transition-all flex items-center justify-center gap-2 ${
            yukleniyor || !sozlesmelerTamam || kilitliMi
              ? 'bg-gray-800/80 text-gray-500 border border-gray-700/70 cursor-not-allowed'
              : 'bg-amber-500 hover:bg-amber-400 text-purple-950 shadow-lg shadow-amber-500/20 cursor-pointer'
          }`}
        >
          {yukleniyor ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Kaydediliyor...</span>
            </>
          ) : kilitliMi ? (
            <span>Güvenlik Kilidi ({kalanSaniye} sn)</span>
          ) : (
            <>
              <ShieldCheck className="w-4 h-4" />
              <span>Mutfak Başvurusunu Oluştur</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
