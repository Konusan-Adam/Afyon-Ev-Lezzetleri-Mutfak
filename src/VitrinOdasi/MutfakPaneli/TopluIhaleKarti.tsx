import React, { useState } from 'react';
import {
  Scale,
  MapPin,
  Calendar,
  Clock,
  Lock,
  CheckCircle2,
  ShieldAlert,
  Loader2,
  PackageCheck,
} from 'lucide-react';
import { TopluSiparisTalebiTipi } from '@/src/veritabani/VeriTipleri';
import { tarihVeSaatMetniHazirla } from '@/src/MalzemeCekmeceleri/Mutfak/topluDetayYardimcisi';
import { TopluSiparisDetayKutusu } from './TopluSiparisDetayKutusu';

interface TopluIhaleKartiProps {
  ihale: TopluSiparisTalebiTipi;
  ucBelgeTamOnayliMi: boolean;
  toplamBelgeSayisi?: number;
  islemYapiliyorMu: boolean;
  onPayKilitle: (
    talepId: string,
    alinanMiktar: number,
    standartOnaylandiMi: boolean
  ) => Promise<{ basarili: boolean; mesaj: string }>;
  onEvraklaraGit: () => void;
}

export const TopluIhaleKarti: React.FC<TopluIhaleKartiProps> = ({
  ihale,
  ucBelgeTamOnayliMi,
  toplamBelgeSayisi = 3,
  islemYapiliyorMu,
  onPayKilitle,
  onEvraklaraGit,
}) => {
  const varsayilanMiktar = Math.min(ihale.kalan_miktar, Math.max(1, Math.min(10, ihale.kalan_miktar)));
  const [secilenMiktar, setSecilenMiktar] = useState<number>(varsayilanMiktar);
  const [standartOnaylandi, setStandartOnaylandi] = useState<boolean>(false);
  const [yerelMesaj, setYerelMesaj] = useState<{ tip: 'basari' | 'hata'; metin: string } | null>(null);

  const gecerliMiktar = Math.max(1, Math.min(ihale.kalan_miktar, Math.floor(secilenMiktar || 1)));
  const tahminiKazanc = Math.round(gecerliMiktar * ihale.birim_fiyat * 100) / 100;
  const dolulukYuzdesi =
    ihale.toplam_miktar > 0
      ? Math.max(
          0,
          Math.min(100, Math.round(((ihale.toplam_miktar - ihale.kalan_miktar) / ihale.toplam_miktar) * 100))
        )
      : 0;

  const handlePayKilitle = async () => {
    setYerelMesaj(null);
    const sonuc = await onPayKilitle(ihale.id, gecerliMiktar, standartOnaylandi);
    setYerelMesaj({
      tip: sonuc.basarili ? 'basari' : 'hata',
      metin: sonuc.mesaj,
    });
    if (sonuc.basarili) {
      setStandartOnaylandi(false);
    }
  };

  return (
    <article className="bg-[#180A1F] border border-purple-900/70 hover:border-amber-500/50 rounded-2xl p-4 sm:p-5 space-y-4 shadow-lg transition-all">
      {/* Üst Başlık: Ürün, Durum ve Birim Fiyat */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="space-y-1.5 min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase border ${
                ihale.durum === 'kismi_alindi'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
              }`}
            >
              {ihale.durum === 'kismi_alindi' ? 'Kısmi Alındı · Pay Açık' : 'Açık İhale'}
            </span>
            {ihale.kategori && (
              <span className="px-2 py-0.5 rounded-md bg-purple-950 text-purple-300 border border-purple-800/60 text-[10px] font-bold">
                {ihale.kategori}
              </span>
            )}
          </div>
          <h3 className="text-base sm:text-lg font-black text-white leading-snug">
            {ihale.urun_adi}
          </h3>
        </div>

        <div className="text-right shrink-0 bg-[#240D2E] border border-amber-500/30 rounded-xl px-3.5 py-2">
          <span className="text-[10px] text-purple-300 block font-semibold">Birim Fiyat</span>
          <span className="text-base sm:text-lg font-black text-amber-400 tabular-nums">
            {ihale.birim_fiyat.toLocaleString('tr-TR')} ₺
          </span>
          <span className="text-[11px] text-amber-200/80 font-bold"> / {ihale.olcu_birimi}</span>
        </div>
      </div>

      {/* Kilitli Ölçü & Standart Şart Kutusu */}
      <div className="bg-[#230B2D] border border-amber-500/30 rounded-xl p-3.5 space-y-2">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs font-black text-amber-300">
            <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Kilitli Ölçü ve Ambalaj Standardı</span>
          </div>
          <div className="flex items-center gap-2 text-xs font-bold text-white">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-950 border border-purple-700/70">
              <Scale className="w-3 h-3 text-amber-400" />
              {ihale.olcu_birimi}
            </span>
            {ihale.min_gramaj > 0 && (
              <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/40 text-amber-300 tabular-nums">
                Min. {ihale.min_gramaj} gr
              </span>
            )}
          </div>
        </div>
        <p className="text-xs text-purple-100 leading-relaxed">{ihale.standart_aciklama}</p>
      </div>

      {/* Teslimat Tarihi, Mahalle ve Kalan Miktar (Müşteri telefon ve açık adresi GİZLİDİR) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-purple-950/60 border border-purple-900/70">
          <Calendar className="w-4 h-4 text-amber-400 shrink-0" />
          <div className="min-w-0">
            <span className="text-[10px] text-purple-400 block">Teslim Zamanı</span>
            <span className="font-bold text-white truncate block">
              {tarihVeSaatMetniHazirla(ihale.teslim_tarihi, ihale.teslim_saati)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-purple-950/60 border border-purple-900/70">
          <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
          <div className="min-w-0">
            <span className="text-[10px] text-purple-400 block">Teslimat Bölgesi (Mahalle)</span>
            <span className="font-bold text-white truncate block">{ihale.mahalle}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-purple-950/60 border border-purple-900/70">
          <PackageCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <div className="min-w-0 flex-1">
            <span className="text-[10px] text-purple-400 block">Kalan Açık Miktar</span>
            <span className="font-black text-emerald-300 tabular-nums">
              {ihale.kalan_miktar} / {ihale.toplam_miktar} {ihale.olcu_birimi}
            </span>
          </div>
        </div>
      </div>

      <TopluSiparisDetayKutusu
        olcuBirimi={ihale.olcu_birimi}
        aciklama={ihale.aciklama}
        siparisNotu={ihale.siparis_notu}
        kalemler={ihale.kalemler}
      />

      {ihale.toplam_miktar > 0 && (
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[11px] text-purple-300">
            <span>İhale Doluluk Oranı</span>
            <span className="font-bold tabular-nums">%{dolulukYuzdesi} Üstlenildi</span>
          </div>
          <div className="w-full h-2 rounded-full bg-purple-950 overflow-hidden border border-purple-900/50">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-emerald-400 transition-all duration-300"
              style={{ width: `${dolulukYuzdesi}%` }}
            />
          </div>
        </div>
      )}

      {/* Pay Kilitleme Alanı (Yalnızca 3 Belgesi Tam Onaylı Mutfaklar) */}
      {ucBelgeTamOnayliMi ? (
        <div className="pt-3 border-t border-purple-900/60 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 flex-wrap">
              <label
                htmlFor={`miktar_${ihale.id}`}
                className="text-xs font-bold text-purple-200"
              >
                Alınacak Miktar ({ihale.olcu_birimi}):
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSecilenMiktar(Math.max(1, gecerliMiktar - 1))}
                  className="w-8 h-8 rounded-lg bg-purple-950 border border-purple-700 text-white font-black hover:bg-purple-900 cursor-pointer"
                >
                  -
                </button>
                <input
                  id={`miktar_${ihale.id}`}
                  type="number"
                  min={1}
                  max={ihale.kalan_miktar}
                  value={gecerliMiktar}
                  onChange={(e) => setSecilenMiktar(Number(e.target.value))}
                  className="w-20 h-8 rounded-lg bg-[#120418] border border-purple-700 text-center text-sm font-black text-amber-300 tabular-nums focus:outline-none focus:border-amber-400"
                />
                <button
                  type="button"
                  onClick={() => setSecilenMiktar(Math.min(ihale.kalan_miktar, gecerliMiktar + 1))}
                  className="w-8 h-8 rounded-lg bg-purple-950 border border-purple-700 text-white font-black hover:bg-purple-900 cursor-pointer"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => setSecilenMiktar(ihale.kalan_miktar)}
                  className="px-2.5 h-8 rounded-lg bg-purple-900/60 hover:bg-purple-800 border border-purple-700/70 text-[11px] font-bold text-purple-200 cursor-pointer"
                >
                  Tamamı ({ihale.kalan_miktar})
                </button>
              </div>
            </div>

            <div className="text-left sm:text-right">
              <span className="text-[10px] text-purple-300 block">Bu Payın Hakediş Tutarı</span>
              <span className="text-base font-black text-emerald-400 tabular-nums">
                {tahminiKazanc.toLocaleString('tr-TR')} ₺
              </span>
            </div>
          </div>

          <label className="flex items-start gap-2.5 p-3 rounded-xl bg-purple-950/50 border border-purple-800/70 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={standartOnaylandi}
              onChange={(e) => setStandartOnaylandi(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-amber-500 rounded cursor-pointer shrink-0"
            />
            <span className="text-xs text-purple-100 font-semibold leading-snug">
              Standart gramaj ve tek tip ambalaj şartını kabul ediyorum
            </span>
          </label>

          {yerelMesaj && (
            <div
              className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-2 ${
                yerelMesaj.tip === 'basari'
                  ? 'bg-emerald-500/15 border border-emerald-500/40 text-emerald-300'
                  : 'bg-rose-500/15 border border-rose-500/40 text-rose-300'
              }`}
            >
              {yerelMesaj.tip === 'basari' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <Clock className="w-4 h-4 shrink-0" />
              )}
              <span>{yerelMesaj.metin}</span>
            </div>
          )}

          <div className="px-3 py-2.5 rounded-xl bg-amber-500/10 border border-amber-400/40 text-amber-200 text-[11px] font-semibold flex items-start gap-2 leading-snug">
            <Clock className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
            <span>
              <strong>Önemli:</strong> Payı üstlendiğinizde yönetim ödeme onayını verene kadar hazırlığa başlanmaz. Ödeme onaylandığında bildirim gelecektir.
            </span>
          </div>

          <button
            type="button"
            disabled={islemYapiliyorMu || !standartOnaylandi || ihale.kalan_miktar <= 0}
            onClick={handlePayKilitle}
            className="w-full py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-purple-950 disabled:text-purple-500 disabled:border disabled:border-purple-800/60 text-purple-950 font-black text-xs sm:text-sm transition-all shadow-md cursor-pointer disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {islemYapiliyorMu ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Pay Kilitleniyor...</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                <span>
                  {gecerliMiktar} {ihale.olcu_birimi} Payı Kilitle ve Üstlen
                </span>
              </>
            )}
          </button>
        </div>
      ) : (
        <div className="pt-3 border-t border-purple-900/60">
          <div className="p-3.5 rounded-xl bg-rose-950/30 border border-rose-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div className="text-xs space-y-0.5">
                <p className="font-black text-rose-200 tabular-nums">
                  Pay Kilitleme Yasal Onay Bekliyor ({toplamBelgeSayisi}/{toplamBelgeSayisi} Belge Şartı)
                </p>
                <p className="text-rose-300/80">
                  {toplamBelgeSayisi === 5
                    ? 'İhalelerden pay alabilmek için ticari işletme belgelerinizin (Hijyen, Vergi Levhası, Gıda İşletme, Çalışma Ruhsatı, Yetkili İmza) tamamı onaylı olmalıdır.'
                    : 'İhalelerden pay alabilmek için Hijyen, GVK Muafiyet ve Gıda Kayıt belgelerinizin tamamının onaylı olması gerekir.'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onEvraklaraGit}
              className="px-3.5 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-black shrink-0 cursor-pointer transition-all"
            >
              Belgelerime Git
            </button>
          </div>
        </div>
      )}
    </article>
  );
};
