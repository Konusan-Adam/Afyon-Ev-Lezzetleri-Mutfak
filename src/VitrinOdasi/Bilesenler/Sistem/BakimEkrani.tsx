import React from 'react';
import { Wrench, Clock, RefreshCw, ShieldAlert, UtensilsCrossed } from 'lucide-react';

interface BakimEkraniProps {
  baslik?: string;
  mesaj?: string;
  tahminiSure?: string;
  hataModu?: boolean;
  hataKodu?: string;
  kontrolEdiliyor?: boolean;
  onYenidenDene?: () => void;
}

export const BakimEkrani: React.FC<BakimEkraniProps> = ({
  baslik,
  mesaj,
  tahminiSure,
  hataModu = false,
  hataKodu,
  kontrolEdiliyor = false,
  onYenidenDene,
}) => {
  const gosterilenBaslik =
    (baslik && baslik.trim()) ||
    (hataModu ? 'Sistemimiz Kısa Süreli Bakımda' : 'Sistem Bakım Çalışması');

  const gosterilenMesaj =
    (mesaj && mesaj.trim()) ||
    (hataModu
      ? 'Beklenmeyen bir teknik aksaklık tespit ettik ve teknik ekibimize otomatik bildirim iletildi. Kısa süre içinde normale dönecektir.'
      : 'Size daha hızlı ve kesintisiz hizmet verebilmek için kısa bir güncelleme yapıyoruz. Lütfen biraz sonra tekrar deneyiniz.');

  const gosterilenSure = tahminiSure && tahminiSure.trim() ? tahminiSure.trim() : '';

  return (
    <div className="min-h-screen w-full bg-[#110514] text-gray-100 flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {/* Arka Plan Yumuşak Işık Halkaları */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 w-80 h-80 rounded-full bg-purple-700/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 -right-24 w-80 h-80 rounded-full bg-amber-500/15 blur-3xl"
      />

      <div className="relative w-full max-w-md bg-[#1C0924]/95 border border-purple-700/50 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-black/60 text-center space-y-5">
        {/* Marka Üst Satırı */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-950/90 border border-purple-700/50 text-[11px] font-bold text-purple-200 tracking-wide">
          <UtensilsCrossed className="w-3.5 h-3.5 text-amber-400" />
          <span>Afyon Ev Lezzetleri • Mutfak Paneli</span>
        </div>

        {/* Merkez İkon */}
        <div className="flex justify-center">
          <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-amber-500/20 via-purple-800/30 to-purple-950 border border-amber-400/50 flex items-center justify-center shadow-lg shadow-amber-500/10">
            {hataModu ? (
              <ShieldAlert className="w-10 h-10 text-amber-400" />
            ) : (
              <Wrench className="w-10 h-10 text-amber-400 animate-pulse" />
            )}
          </div>
        </div>

        {/* Başlık ve Açıklama */}
        <div className="space-y-2.5">
          <h1 className="text-xl sm:text-2xl font-black text-white leading-snug">
            {gosterilenBaslik}
          </h1>
          <p className="text-xs sm:text-sm text-purple-100/85 leading-relaxed">
            {gosterilenMesaj}
          </p>
        </div>

        {/* Tahmini Süre Kutusu */}
        {gosterilenSure && (
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-amber-500/15 border border-amber-400/40 text-amber-200 text-xs font-extrabold">
            <Clock className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Tahmini Süre: {gosterilenSure}</span>
          </div>
        )}

        {/* Hata Kodu Bilgisi */}
        {hataModu && hataKodu && (
          <div className="px-3 py-2 rounded-xl bg-[#120416] border border-purple-900/80 text-[11px] text-purple-300 font-mono break-all">
            Referans: {hataKodu}
          </div>
        )}

        {/* Eylem Butonu */}
        {onYenidenDene && (
          <div className="pt-1">
            <button
              type="button"
              disabled={kontrolEdiliyor}
              onClick={onYenidenDene}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-purple-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`w-4 h-4 ${kontrolEdiliyor ? 'animate-spin' : ''}`} />
              <span>
                {kontrolEdiliyor
                  ? 'Kontrol Ediliyor...'
                  : hataModu
                  ? 'Sayfayı Yenile'
                  : 'Durumu Tekrar Kontrol Et'}
              </span>
            </button>
          </div>
        )}

        <p className="text-[11px] text-purple-300/65 leading-relaxed pt-1">
          {hataModu
            ? 'Sipariş ve hesap verileriniz güvendedir.'
            : 'Bakım tamamlandığında ekranınız otomatik olarak açılacaktır.'}
        </p>
      </div>
    </div>
  );
};
