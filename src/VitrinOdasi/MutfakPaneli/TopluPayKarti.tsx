import React, { useState } from 'react';
import {
  Calendar,
  MapPin,
  Scale,
  CheckCircle2,
  Loader2,
  Flame,
  PackageCheck,
  Wallet,
  ArrowRight,
  Lock,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { TopluSiparisPayDurumu, TopluSiparisPayiTipi } from '@/src/veritabani/VeriTipleri';
import {
  ODEME_ONAYI_UYARI_METNI,
  payHakedisGetir,
  payMiktariGetir,
  topluOdemeOnaylandiMi,
} from '@/src/MalzemeCekmeceleri/Mutfak/topluPayYardimcilari';
import { tarihVeSaatMetniHazirla } from '@/src/MalzemeCekmeceleri/Mutfak/topluDetayYardimcisi';
import { TopluSiparisDetayKutusu } from './TopluSiparisDetayKutusu';

interface TopluPayKartiProps {
  pay: TopluSiparisPayiTipi;
  guncelleniyorMu: boolean;
  onDurumGuncelle: (
    payId: string,
    yeniDurum: TopluSiparisPayDurumu
  ) => Promise<{ basarili: boolean; mesaj?: string }>;
}

const ASAMA_SIRASI: Array<{
  kod: TopluSiparisPayDurumu;
  etiket: string;
}> = [
  { kod: 'ustlenildi', etiket: 'Üstlenildi' },
  { kod: 'hazirlaniyor', etiket: 'Hazırlanıyor' },
  { kod: 'teslime_hazir', etiket: 'Teslime Hazır' },
  { kod: 'teslim_edildi', etiket: 'Teslim Edildi' },
];

const SONRAKI_ADIM: Record<
  TopluSiparisPayDurumu,
  { yeniDurum: TopluSiparisPayDurumu; butonMetni: string } | null
> = {
  ustlenildi: { yeniDurum: 'hazirlaniyor', butonMetni: 'Hazırlığa Başla' },
  hazirlaniyor: { yeniDurum: 'teslime_hazir', butonMetni: 'Teslime Hazır Olarak İşaretle' },
  teslime_hazir: { yeniDurum: 'teslim_edildi', butonMetni: 'Teslim Edildi Olarak Tamamla' },
  teslim_edildi: null,
};

export const TopluPayKarti: React.FC<TopluPayKartiProps> = ({
  pay,
  guncelleniyorMu,
  onDurumGuncelle,
}) => {
  const [yerelHata, setYerelHata] = useState<string | null>(null);
  const aktifAdimIndeksi = Math.max(
    0,
    ASAMA_SIRASI.findIndex((a) => a.kod === pay.durum)
  );
  const sonraki = SONRAKI_ADIM[pay.durum];
  const payMiktari = payMiktariGetir(pay);
  const hakedis = payHakedisGetir(pay);
  const odemeOnayliMi = topluOdemeOnaylandiMi(pay.odeme_durumu);
  const odemeKilitliMi = !odemeOnayliMi && pay.durum !== 'teslim_edildi';

  const handleDurumIlerlet = async (yeniDurum: TopluSiparisPayDurumu) => {
    if (odemeKilitliMi) {
      setYerelHata(ODEME_ONAYI_UYARI_METNI);
      return;
    }
    setYerelHata(null);
    const sonuc = await onDurumGuncelle(pay.id, yeniDurum);
    if (!sonuc.basarili) {
      setYerelHata(sonuc.mesaj || 'Pay durumu güncellenemedi.');
    }
  };

  return (
    <article className="bg-[#180A1F] border border-purple-900/70 rounded-2xl p-4 sm:p-5 space-y-4 shadow-lg">
      {/* Üst Başlık: Ürün, Üstlenilen Miktar ve Hakediş */}
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="space-y-1 min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`px-2.5 py-0.5 rounded-md text-[10px] font-black uppercase border ${
                pay.durum === 'teslim_edildi'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  : pay.durum === 'teslime_hazir'
                  ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                  : pay.durum === 'hazirlaniyor'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-purple-800/40 text-purple-200 border-purple-600/50'
              }`}
            >
              {ASAMA_SIRASI[aktifAdimIndeksi]?.etiket || 'Üstlenildi'}
            </span>
            {pay.durum !== 'teslim_edildi' &&
              (odemeOnayliMi ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-black bg-emerald-500/15 text-emerald-300 border border-emerald-500/40">
                  <ShieldCheck className="w-3 h-3" />
                  Ödeme Onaylı
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-black bg-amber-500/15 text-amber-300 border border-amber-500/40">
                  <Clock className="w-3 h-3" />
                  Ödeme Bekleniyor
                </span>
              ))}
            {pay.kategori && (
              <span className="px-2 py-0.5 rounded-md bg-purple-950 text-purple-300 border border-purple-800/60 text-[10px] font-bold">
                {pay.kategori}
              </span>
            )}
            <span className="text-[11px] font-black text-amber-300 tabular-nums">
              {payMiktari.toLocaleString('tr-TR')} {pay.olcu_birimi}
            </span>
          </div>
          <h3 className="text-base font-black text-white leading-snug">{pay.urun_adi}</h3>
          {pay.birim_fiyat > 0 && (
            <p className="text-[11px] text-purple-300 font-semibold tabular-nums">
              Birim Fiyat: {pay.birim_fiyat.toLocaleString('tr-TR')} ₺ / {pay.olcu_birimi}
            </p>
          )}
        </div>

        <div className="text-right shrink-0 bg-emerald-950/40 border border-emerald-500/30 rounded-xl px-3.5 py-2">
          <span className="text-[10px] text-emerald-300 flex items-center justify-end gap-1 font-semibold">
            <Wallet className="w-3 h-3" />
            <span>Hakediş</span>
          </span>
          <span className="text-base sm:text-lg font-black text-emerald-400 tabular-nums">
            {hakedis.toLocaleString('tr-TR')} ₺
          </span>
        </div>
      </div>

      {pay.standart_aciklama && (
        <div className="bg-[#230B2D] border border-amber-500/30 rounded-xl p-3 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] font-black text-amber-300">
            <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Ölçü ve Ambalaj Standardı</span>
          </div>
          <p className="text-xs text-purple-100 leading-relaxed">{pay.standart_aciklama}</p>
        </div>
      )}

      {/* Teslimat Zamanı, Mahalle ve Standart Bilgisi */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-purple-950/60 border border-purple-900/70">
          <Calendar className="w-4 h-4 text-amber-400 shrink-0" />
          <div className="min-w-0">
            <span className="text-[10px] text-purple-400 block">Teslim Tarihi</span>
            <span className="font-bold text-white truncate block">
              {tarihVeSaatMetniHazirla(pay.teslim_tarihi, pay.teslim_saati)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-purple-950/60 border border-purple-900/70">
          <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
          <div className="min-w-0">
            <span className="text-[10px] text-purple-400 block">Mahalle</span>
            <span className="font-bold text-white truncate block">{pay.mahalle}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-purple-950/60 border border-purple-900/70">
          <Scale className="w-4 h-4 text-amber-400 shrink-0" />
          <div className="min-w-0">
            <span className="text-[10px] text-purple-400 block">Ölçü Kilidi</span>
            <span className="font-bold text-white truncate block">
              {pay.olcu_birimi}
              {pay.min_gramaj ? ` · Min ${pay.min_gramaj} gr` : ''}
            </span>
          </div>
        </div>
      </div>

      <TopluSiparisDetayKutusu
        olcuBirimi={pay.olcu_birimi}
        aciklama={pay.aciklama}
        siparisNotu={pay.siparis_notu}
        kalemler={pay.kalemler}
      />

      {/* 4 Aşamalı İlerleme Çubuğu */}
      <div className="grid grid-cols-4 gap-1.5 pt-1">
        {ASAMA_SIRASI.map((asama, idx) => {
          const tamamlandi = idx <= aktifAdimIndeksi;
          const suAnki = idx === aktifAdimIndeksi;
          return (
            <div
              key={asama.kod}
              className={`px-2 py-2 rounded-xl border text-center transition-all ${
                suAnki
                  ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                  : tamamlandi
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                  : 'bg-purple-950/40 border-purple-900/50 text-purple-400'
              }`}
            >
              <span className="text-[10px] font-black block truncate">{asama.etiket}</span>
            </div>
          );
        })}
      </div>

      {odemeKilitliMi && (
        <div className="px-3.5 py-2.5 rounded-xl bg-amber-500/15 border border-amber-400/50 text-amber-200 text-xs font-bold flex items-center gap-2">
          <Lock className="w-4 h-4 text-amber-300 shrink-0" />
          <span>{ODEME_ONAYI_UYARI_METNI}</span>
        </div>
      )}

      {yerelHata && (
        <div className="px-3 py-2 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs font-bold">
          {yerelHata}
        </div>
      )}

      {/* Sonraki Aşamaya Geçiş Butonu */}
      {sonraki ? (
        <button
          type="button"
          disabled={guncelleniyorMu || odemeKilitliMi}
          onClick={() => handleDurumIlerlet(sonraki.yeniDurum)}
          className={`w-full py-2.5 px-4 rounded-xl font-black text-xs sm:text-sm transition-all shadow-md flex items-center justify-center gap-2 ${
            odemeKilitliMi
              ? 'bg-purple-950/80 border border-purple-800/70 text-purple-400 cursor-not-allowed opacity-75'
              : 'bg-[#6D237A] hover:bg-[#7E298E] disabled:opacity-60 text-white cursor-pointer'
          }`}
        >
          {guncelleniyorMu ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Güncelleniyor...</span>
            </>
          ) : odemeKilitliMi ? (
            <>
              <Lock className="w-4 h-4 text-amber-400" />
              <span>{sonraki.butonMetni} (Ödeme Onayı Bekleniyor)</span>
            </>
          ) : (
            <>
              {pay.durum === 'ustlenildi' ? (
                <Flame className="w-4 h-4 text-amber-400" />
              ) : (
                <PackageCheck className="w-4 h-4 text-amber-400" />
              )}
              <span>{sonraki.butonMetni}</span>
              <ArrowRight className="w-4 h-4 text-amber-300" />
            </>
          )}
        </button>
      ) : (
        <div className="py-2.5 px-4 rounded-xl bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 text-xs font-black flex items-center justify-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>Teslim Edildi · Hakediş Kaydınıza İşlendi</span>
        </div>
      )}
    </article>
  );
};
