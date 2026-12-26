import React from 'react';
import { Calendar, Clock, Snowflake, Utensils, Truck } from 'lucide-react';
import { GunlukUretimGunu } from '@/src/MalzemeCekmeceleri/Mutfak/yemekAboneligiServisi';

interface AbonelikUretimTakvimiProps {
  gunler: GunlukUretimGunu[];
}

export const AbonelikUretimTakvimi: React.FC<AbonelikUretimTakvimiProps> = ({ gunler }) => {
  if (gunler.length === 0) {
    return (
      <div className="py-10 text-center text-gray-400 text-xs bg-[#180A1F] rounded-2xl border border-purple-900/40 space-y-1.5">
        <Calendar className="w-8 h-8 mx-auto text-amber-400 opacity-50" />
        <p className="font-semibold text-gray-300">
          Bugün ve yaklaşan günler için aktif üretim öğünü bulunmuyor.
        </p>
        <p className="text-[11px] text-purple-300/70">
          PayTR ödemesi tamamlanan abonelikler burada saat sırasıyla listelenir.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {gunler.map((gun) => (
        <section
          key={gun.tarih}
          className={`rounded-2xl border p-4 space-y-3 ${
            gun.bugunMu
              ? 'bg-[#1D0B25] border-amber-500/60 shadow-lg shadow-amber-950/20'
              : 'bg-[#180A1F] border-purple-900/60'
          }`}
        >
          {/* Gün Başlığı ve Toplam Üretim Özeti */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <Calendar
                className={`w-4 h-4 ${gun.bugunMu ? 'text-amber-400' : 'text-purple-400'}`}
              />
              <h4 className="text-sm font-black text-white">{gun.tarihEtiketi}</h4>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-1 rounded-lg bg-emerald-950/80 border border-emerald-600/40 text-emerald-300 text-[11px] font-black tabular-nums">
                Hazırlanacak: {gun.toplamAktifPorsiyon} porsiyon
              </span>
              {gun.dondurulanOgunSayisi > 0 && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-950/80 border border-cyan-500/40 text-cyan-200 text-[11px] font-bold tabular-nums">
                  <Snowflake className="w-3 h-3" />
                  <span>{gun.dondurulanOgunSayisi} Donduruldu</span>
                </span>
              )}
            </div>
          </div>

          {/* O Gün İçin Toplu Yemek Pişirme Özeti */}
          {gun.yemekOzetleri.length > 0 && (
            <div className="p-2.5 rounded-xl bg-[#120516] border border-purple-900/70 flex items-center gap-2 flex-wrap">
              <span className="text-[11px] font-extrabold text-amber-300 flex items-center gap-1 mr-1">
                <Utensils className="w-3.5 h-3.5" />
                <span>Günlük Toplam:</span>
              </span>
              {gun.yemekOzetleri.map((ozet) => (
                <span
                  key={ozet.ad}
                  className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/40 text-amber-200 text-[11px] font-bold tabular-nums"
                >
                  {ozet.ad}: <strong className="text-white">{ozet.toplamAdet} adet</strong>
                </span>
              ))}
            </div>
          )}

          {/* Saat Sırasına Göre Öğün Satırları */}
          <div className="space-y-2">
            {gun.satirlar.map((satir) => (
              <div
                key={satir.anahtar}
                className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs ${
                  satir.donduruldu_mu
                    ? 'bg-slate-900/55 border-cyan-800/40 opacity-75'
                    : 'bg-[#120516] border-purple-900/60'
                }`}
              >
                <div className="flex items-start sm:items-center gap-2.5 flex-wrap">
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-mono font-black text-xs tabular-nums shrink-0 ${
                      satir.donduruldu_mu
                        ? 'bg-slate-800 text-cyan-300'
                        : 'bg-amber-500 text-purple-950'
                    }`}
                  >
                    <Clock className="w-3 h-3" />
                    <span>{satir.ogun_saati}</span>
                  </span>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-white">{satir.musteri_adi}</span>
                      <span className="text-[10px] text-purple-300/80 flex items-center gap-1">
                        <Truck className="w-3 h-3" />
                        <span>
                          {satir.teslimat_tipi.includes('gel_al') ? 'Gel-Al' : 'Adrese Teslimat'}
                        </span>
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-400">{satir.program_baslik}</p>
                  </div>
                </div>

                {satir.donduruldu_mu ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-950/90 border border-cyan-500/50 text-cyan-200 text-[11px] font-black shrink-0">
                    <Snowflake className="w-3.5 h-3.5 text-cyan-300" />
                    <span>Donduruldu — Hazırlanmayacak</span>
                  </span>
                ) : (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {satir.yemekler.map((y, idx) => (
                      <span
                        key={`${y.ad}_${idx}`}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-200 font-bold text-[11px] tabular-nums"
                      >
                        {y.ad} × {y.adet}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
};
