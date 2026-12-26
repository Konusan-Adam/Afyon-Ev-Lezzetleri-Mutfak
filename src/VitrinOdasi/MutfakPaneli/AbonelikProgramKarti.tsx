import React, { useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  MapPin,
  Snowflake,
  Truck,
  UtensilsCrossed,
  XCircle,
} from 'lucide-react';
import { YemekAbonelikProgrami } from '@/src/MalzemeCekmeceleri/Mutfak/yemekAboneligiServisi';

interface AbonelikProgramKartiProps {
  program: YemekAbonelikProgrami;
  islemYapiliyorMu: boolean;
  onOnayla?: (programId: string, mutfakNotu?: string) => Promise<{ basarili: boolean; mesaj?: string }>;
  onReddet?: (programId: string, redGerekcesi: string) => Promise<{ basarili: boolean; mesaj?: string }>;
}

function teslimatTipiEtiketi(tip: string): string {
  const k = tip.toLowerCase().trim();
  if (k === 'gel_al' || k === 'subeden_gel_al' || k === 'mutfaktan_gel_al') {
    return 'Gel-Al Teslimat';
  }
  return 'Adrese Teslimat';
}

export const AbonelikProgramKarti: React.FC<AbonelikProgramKartiProps> = ({
  program,
  islemYapiliyorMu,
  onOnayla,
  onReddet,
}) => {
  const [mutfakNotu, setMutfakNotu] = useState('');
  const [redFormuAcik, setRedFormuAcik] = useState(false);
  const [redGerekcesi, setRedGerekcesi] = useState('');
  const [yerelHata, setYerelHata] = useState<string | null>(null);

  const onayBekliyorMu = program.durum === 'mutfak_onayi_bekliyor';
  const odemeBekliyorMu = program.durum === 'odeme_bekliyor';
  const aktifMi = program.durum === 'aktif';

  const handleOnayla = async () => {
    if (!onOnayla || islemYapiliyorMu) return;
    setYerelHata(null);
    const sonuc = await onOnayla(program.id, mutfakNotu);
    if (!sonuc.basarili) {
      setYerelHata(sonuc.mesaj || 'Onay işlemi tamamlanamadı.');
    }
  };

  const handleReddet = async () => {
    if (!onReddet || islemYapiliyorMu) return;
    const temiz = redGerekcesi.trim();
    if (!temiz) {
      setYerelHata('Lütfen müşteriye iletilecek red gerekçesini yazınız.');
      return;
    }
    setYerelHata(null);
    const sonuc = await onReddet(program.id, temiz);
    if (!sonuc.basarili) {
      setYerelHata(sonuc.mesaj || 'Reddetme işlemi tamamlanamadı.');
    }
  };

  return (
    <article className="bg-[#180A1F] border border-purple-900/70 rounded-2xl p-4 space-y-3.5 shadow-md">
      {/* Üst Başlık & Tutar */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="min-w-0 space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="text-sm font-black text-white">{program.musteri_adi}</h4>
            {program.program_kodu && (
              <span className="text-[10px] px-2 py-0.5 rounded-lg bg-purple-950 border border-purple-700/60 text-purple-200 font-mono font-bold">
                #{program.program_kodu}
              </span>
            )}
            {onayBekliyorMu && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-300 font-extrabold">
                Mutfak Onayı Bekliyor
              </span>
            )}
            {odemeBekliyorMu && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/50 text-indigo-200 font-extrabold">
                Ödeme Bekliyor
              </span>
            )}
            {aktifMi && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 font-extrabold">
                Aktif Abonelik
              </span>
            )}
          </div>
          <p className="text-xs text-purple-200/85 font-semibold">{program.baslik}</p>
        </div>

        <div className="text-right shrink-0">
          <p className="text-[10px] text-purple-300/75 uppercase tracking-wider font-bold">
            Net Tutar
          </p>
          <p className="text-base font-black text-amber-300 tabular-nums">
            {program.net_tutar.toLocaleString('tr-TR')} ₺
          </p>
        </div>
      </div>

      {/* Ödeme Bekleyenler Özel Rozeti */}
      {odemeBekliyorMu && (
        <div className="p-3 rounded-xl bg-indigo-950/60 border border-indigo-500/40 flex items-center gap-2.5 text-xs text-indigo-100">
          <CreditCard className="w-4 h-4 text-indigo-300 shrink-0" />
          <span>
            Müşteri <strong>PayTR ödemesini tamamlayana kadar</strong> üretim başlamayacaktır.
          </span>
        </div>
      )}

      {/* Özet Bilgiler: Günler, Saatler, Teslimat */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
        <div className="p-2.5 rounded-xl bg-[#120516] border border-purple-900/60 flex items-start gap-2">
          <CalendarDays className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <span className="text-[10px] text-purple-300/70 block">Seçilen Günler</span>
            <span className="font-bold text-white leading-snug">
              {program.secili_gunler.length > 0
                ? program.secili_gunler.join(', ')
                : `${program.gunler.length} gün planlı`}
            </span>
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-[#120516] border border-purple-900/60 flex items-start gap-2">
          <Clock className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <span className="text-[10px] text-purple-300/70 block">Öğün Saatleri</span>
            <span className="font-bold text-white tabular-nums">
              {program.ogun_saatleri.length > 0 ? program.ogun_saatleri.join(' • ') : 'Belirtilmedi'}
            </span>
          </div>
        </div>

        <div className="p-2.5 rounded-xl bg-[#120516] border border-purple-900/60 flex items-start gap-2">
          <Truck className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <span className="text-[10px] text-purple-300/70 block">Teslimat Tipi</span>
            <span className="font-bold text-white">{teslimatTipiEtiketi(program.teslimat_tipi)}</span>
          </div>
        </div>
      </div>

      {program.teslimat_adresi && (
        <div className="flex items-start gap-2 text-[11px] text-gray-300 px-1">
          <MapPin className="w-3.5 h-3.5 text-purple-400 shrink-0 mt-0.5" />
          <span>{program.teslimat_adresi}</span>
        </div>
      )}

      {/* Öğün Planı & Yemek Porsiyon Listesi */}
      {program.gunler.length > 0 && (
        <div className="space-y-1.5 pt-1">
          <p className="text-[11px] font-bold text-purple-200 flex items-center gap-1.5">
            <UtensilsCrossed className="w-3.5 h-3.5 text-amber-400" />
            <span>Öğün &amp; Yemek Planı ({program.gunler.length} öğün)</span>
          </p>
          <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1">
            {program.gunler.map((gun, idx) => (
              <div
                key={gun.id || `${gun.tarih}_${idx}`}
                className={`p-2.5 rounded-xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                  gun.donduruldu_mu
                    ? 'bg-slate-900/60 border-cyan-800/40 opacity-75'
                    : 'bg-[#120516] border-purple-900/60'
                }`}
              >
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded-lg bg-purple-950 text-amber-300 font-bold text-[11px] tabular-nums">
                    {gun.tarih || gun.gun_adi || `Gün ${idx + 1}`} • {gun.ogun_saati}
                  </span>
                  {gun.donduruldu_mu && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-cyan-950/90 border border-cyan-500/40 text-cyan-200 text-[10px] font-black">
                      <Snowflake className="w-3 h-3" />
                      <span>Donduruldu — Hazırlanmayacak</span>
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {gun.yemekler.length > 0 ? (
                    gun.yemekler.map((y, yIdx) => (
                      <span
                        key={`${y.ad}_${yIdx}`}
                        className="px-2 py-0.5 rounded-lg bg-purple-900/50 border border-purple-700/50 text-purple-100 text-[11px] font-semibold tabular-nums"
                      >
                        {y.ad} × {y.adet} porsiyon
                      </span>
                    ))
                  ) : (
                    <span className="text-[11px] text-gray-400">Yemek detayı belirtilmedi</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {program.musteri_notu && (
        <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-100">
          <strong className="text-amber-300">Müşteri Notu: </strong>
          {program.musteri_notu}
        </div>
      )}

      {/* Mutfak Onay / Red Aksiyonları */}
      {onayBekliyorMu && (
        <div className="pt-2 border-t border-purple-900/50 space-y-2.5">
          {yerelHata && (
            <div className="p-2.5 rounded-xl bg-rose-950/70 border border-rose-500/50 text-rose-200 text-xs font-semibold">
              {yerelHata}
            </div>
          )}

          {!redFormuAcik ? (
            <>
              <input
                type="text"
                value={mutfakNotu}
                onChange={(e) => setMutfakNotu(e.target.value)}
                placeholder="Müşteriye opsiyonel mutfak notu ekleyin (örn: Öğünleriniz saat 12:15'te taze çıkar)..."
                className="w-full bg-[#120516] border border-purple-900/70 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:border-amber-400 outline-none"
              />
              <div className="flex flex-col sm:flex-row gap-2">
                <button
                  type="button"
                  disabled={islemYapiliyorMu}
                  onClick={() => void handleOnayla()}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-50"
                >
                  {islemYapiliyorMu ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  <span>Onayla (Ödemeye Aç)</span>
                </button>
                <button
                  type="button"
                  disabled={islemYapiliyorMu}
                  onClick={() => {
                    setYerelHata(null);
                    setRedFormuAcik(true);
                  }}
                  className="py-2.5 px-4 rounded-xl bg-rose-950/80 hover:bg-rose-900/80 border border-rose-600/50 text-rose-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-50"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Reddet</span>
                </button>
              </div>
            </>
          ) : (
            <div className="p-3 rounded-xl bg-rose-950/40 border border-rose-600/50 space-y-2.5">
              <label className="block text-xs font-bold text-rose-200">
                Reddetme Gerekçesi (Zorunlu)
              </label>
              <textarea
                rows={2}
                value={redGerekcesi}
                onChange={(e) => setRedGerekcesi(e.target.value)}
                placeholder="Örn: Seçilen tarihlerde mutfak kapasitemiz doludur."
                className="w-full bg-[#120516] border border-rose-800/70 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:border-rose-400 outline-none resize-none"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={islemYapiliyorMu}
                  onClick={() => void handleReddet()}
                  className="flex-1 py-2 px-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {islemYapiliyorMu ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5" />
                  )}
                  <span>Reddi Onayla ve Gönder</span>
                </button>
                <button
                  type="button"
                  disabled={islemYapiliyorMu}
                  onClick={() => {
                    setRedFormuAcik(false);
                    setYerelHata(null);
                  }}
                  className="py-2 px-3 rounded-xl bg-[#180A1F] border border-purple-800 text-gray-300 text-xs font-bold cursor-pointer"
                >
                  Vazgeç
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </article>
  );
};
