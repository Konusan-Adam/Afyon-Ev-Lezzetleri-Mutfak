import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  ClipboardCheck,
  RefreshCw,
  ShieldCheck,
  ShieldAlert,
  Wallet,
  Sparkles,
  Loader2,
  Clock,
  X,
} from 'lucide-react';
import {
  TopluSiparisPayDurumu,
  TopluSiparisPayiTipi,
  TopluSiparisTalebiTipi,
} from '@/src/veritabani/VeriTipleri';
import { TopluIhaleKarti } from './TopluIhaleKarti';
import { TopluPayKarti } from './TopluPayKarti';

interface TopluSiparisIhaleleriSekmesiProps {
  acikIhaleler: TopluSiparisTalebiTipi[];
  ustlenilenPaylar: TopluSiparisPayiTipi[];
  ucBelgeTamOnayliMi: boolean;
  toplamBelgeSayisi?: number;
  yukleniyor: boolean;
  yenileniyor: boolean;
  islemdekiTalepId: string | null;
  islemdekiPayId: string | null;
  sonHata: string | null;
  ozet: {
    acikIhaleSayisi: number;
    aktifPaySayisi: number;
    toplamPaySayisi: number;
    bekleyenHakedis: number;
    tamamlananHakedis: number;
  };
  onYenile: () => void;
  onPayKilitle: (
    talepId: string,
    alinanMiktar: number,
    standartOnaylandiMi: boolean
  ) => Promise<{ basarili: boolean; mesaj: string }>;
  onPayDurumuGuncelle: (
    payId: string,
    yeniDurum: TopluSiparisPayDurumu
  ) => Promise<{ basarili: boolean; mesaj?: string }>;
  onEvraklaraGit: () => void;
  altSekmeIstegi?: { sekme: 'ihaleler' | 'islerim'; tetik: number } | null;
}

export const TopluSiparisIhaleleriSekmesi: React.FC<TopluSiparisIhaleleriSekmesiProps> = ({
  acikIhaleler,
  ustlenilenPaylar,
  ucBelgeTamOnayliMi,
  toplamBelgeSayisi = 3,
  yukleniyor,
  yenileniyor,
  islemdekiTalepId,
  islemdekiPayId,
  sonHata,
  ozet,
  onYenile,
  onPayKilitle,
  onPayDurumuGuncelle,
  onEvraklaraGit,
  altSekmeIstegi,
}) => {
  const [altSekme, setAltSekme] = useState<'ihaleler' | 'islerim'>('ihaleler');
  const [kilitBilgiMesaji, setKilitBilgiMesaji] = useState<string | null>(null);

  useEffect(() => {
    if (altSekmeIstegi?.sekme) {
      setAltSekme(altSekmeIstegi.sekme);
    }
  }, [altSekmeIstegi]);

  const handlePayKilitleVeYonlendir = async (
    talepId: string,
    alinanMiktar: number,
    standartOnaylandiMi: boolean
  ) => {
    const sonuc = await onPayKilitle(talepId, alinanMiktar, standartOnaylandiMi);
    if (sonuc.basarili) {
      setKilitBilgiMesaji(
        'Payınız kilitlendi ve Üstlendiğim İşler listesine eklendi. Yönetim ödeme onayı verene kadar hazırlığa başlamayın.'
      );
      setAltSekme('islerim');
    }
    return sonuc;
  };

  return (
    <section className="space-y-4">
      {/* Üst Başlık ve Özet Paneli */}
      <div className="bg-[#180A1F] border border-amber-500/30 rounded-2xl p-4 sm:p-5 shadow-lg space-y-4">
        <div className="flex items-start justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0">
              <Briefcase className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base sm:text-lg font-black text-white">
                  Toplu Sipariş İhaleleri
                </h2>
                {ucBelgeTamOnayliMi ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-black tabular-nums">
                    <ShieldCheck className="w-3 h-3" />
                    {toplamBelgeSayisi}/{toplamBelgeSayisi} Yasal Onaylı · Pay Alabilir
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 text-[10px] font-black">
                    <ShieldAlert className="w-3 h-3" />
                    Belge Onayı Eksik · Pay Kilitli
                  </span>
                )}
              </div>
              <p className="text-xs text-purple-300 mt-0.5">
                Büyük organizasyon ve toplu yemek taleplerinden kapasiteniz kadar pay üstlenip standart ölçüyle hazırlayın.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onYenile}
            disabled={yenileniyor}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-950 hover:bg-purple-900 border border-purple-700/70 text-xs font-bold text-amber-300 cursor-pointer transition-all shrink-0"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${yenileniyor ? 'animate-spin' : ''}`} />
            <span>Yenile</span>
          </button>
        </div>

        {/* Finansal & Operasyonel Özet Kartları */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          <div className="p-3 rounded-xl bg-purple-950/60 border border-purple-900/70">
            <span className="text-[10px] text-purple-400 block">Açık İhaleler</span>
            <span className="text-lg font-black text-amber-400 tabular-nums">
              {ozet.acikIhaleSayisi} Talep
            </span>
          </div>
          <div className="p-3 rounded-xl bg-purple-950/60 border border-purple-900/70">
            <span className="text-[10px] text-purple-400 block">Aktif Üstlenilen İş</span>
            <span className="text-lg font-black text-white tabular-nums">
              {ozet.aktifPaySayisi} Pay
            </span>
          </div>
          <div className="p-3 rounded-xl bg-purple-950/60 border border-purple-900/70">
            <span className="text-[10px] text-purple-400 block">Devam Eden Hakediş</span>
            <span className="text-lg font-black text-sky-300 tabular-nums">
              {ozet.bekleyenHakedis.toLocaleString('tr-TR')} ₺
            </span>
          </div>
          <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30">
            <span className="text-[10px] text-emerald-300 flex items-center gap-1">
              <Wallet className="w-3 h-3" />
              <span>Teslim Edilen Hakediş</span>
            </span>
            <span className="text-lg font-black text-emerald-400 tabular-nums">
              {ozet.tamamlananHakedis.toLocaleString('tr-TR')} ₺
            </span>
          </div>
        </div>

        {/* Alt Sekme Geçişi */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            type="button"
            onClick={() => setAltSekme('ihaleler')}
            className={`py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
              altSekme === 'ihaleler'
                ? 'bg-amber-500 text-purple-950 shadow-md'
                : 'bg-[#250B2F] text-purple-200 border border-purple-800/60 hover:bg-purple-950'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            <span>Açık İhaleler ({acikIhaleler.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setAltSekme('islerim')}
            className={`py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
              altSekme === 'islerim'
                ? 'bg-amber-500 text-purple-950 shadow-md'
                : 'bg-[#250B2F] text-purple-200 border border-purple-800/60 hover:bg-purple-950'
            }`}
          >
            <ClipboardCheck className="w-4 h-4" />
            <span>Üstlendiğim İşler ({ustlenilenPaylar.length})</span>
          </button>
        </div>
      </div>

      {kilitBilgiMesaji && (
        <div className="px-4 py-3 rounded-xl bg-amber-500/15 border border-amber-400/50 text-amber-200 text-xs font-bold flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-300 shrink-0" />
            <span>{kilitBilgiMesaji}</span>
          </div>
          <button
            type="button"
            onClick={() => setKilitBilgiMesaji(null)}
            className="p-1 rounded-lg hover:bg-white/10 text-amber-300 cursor-pointer shrink-0"
            title="Kapat"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {sonHata && (
        <div className="px-4 py-3 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs font-bold">
          {sonHata}
        </div>
      )}

      {yukleniyor ? (
        <div className="py-12 text-center text-xs text-purple-300 bg-[#180A1F] rounded-2xl border border-purple-900/50 flex flex-col items-center gap-2">
          <Loader2 className="w-6 h-6 text-amber-400 animate-spin" />
          <span>Toplu sipariş ihaleleri yükleniyor...</span>
        </div>
      ) : altSekme === 'ihaleler' ? (
        acikIhaleler.length === 0 ? (
          <div className="py-12 px-4 text-center space-y-2 bg-[#180A1F] rounded-2xl border border-purple-900/50">
            <Sparkles className="w-8 h-8 text-amber-400 mx-auto opacity-70" />
            <p className="text-sm font-bold text-white">Şu anda açık toplu sipariş ihalesi bulunmuyor.</p>
            <p className="text-xs text-purple-300">
              Yeni toplu talepler açıldığında bu ekranda anlık olarak listelenecektir.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {acikIhaleler.map((ihale) => (
              <TopluIhaleKarti
                key={ihale.id}
                ihale={ihale}
                ucBelgeTamOnayliMi={ucBelgeTamOnayliMi}
                toplamBelgeSayisi={toplamBelgeSayisi}
                islemYapiliyorMu={islemdekiTalepId === ihale.id}
                onPayKilitle={handlePayKilitleVeYonlendir}
                onEvraklaraGit={onEvraklaraGit}
              />
            ))}
          </div>
        )
      ) : ustlenilenPaylar.length === 0 ? (
        <div className="py-12 px-4 text-center space-y-2 bg-[#180A1F] rounded-2xl border border-purple-900/50">
          <ClipboardCheck className="w-8 h-8 text-amber-400 mx-auto opacity-70" />
          <p className="text-sm font-bold text-white">Henüz üstlendiğiniz bir toplu sipariş payı yok.</p>
          <p className="text-xs text-purple-300">
            Açık İhaleler sekmesinden uygun bir talepten pay kilitleyerek başlayabilirsiniz.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {ustlenilenPaylar.map((pay) => (
            <TopluPayKarti
              key={pay.id}
              pay={pay}
              guncelleniyorMu={islemdekiPayId === pay.id}
              onDurumGuncelle={onPayDurumuGuncelle}
            />
          ))}
        </div>
      )}
    </section>
  );
};
