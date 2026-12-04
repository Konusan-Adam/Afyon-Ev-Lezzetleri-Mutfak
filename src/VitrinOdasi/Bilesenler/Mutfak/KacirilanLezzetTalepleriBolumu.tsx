import React, { useState } from 'react';
import {
  Flame,
  ShieldCheck,
  MapPin,
  User,
  Phone,
  UtensilsCrossed,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Calendar,
  Sparkles,
  ShoppingBag,
} from 'lucide-react';
import { KacirilanSiparisTipi } from '@/src/veritabani/VeriTipleri';

interface KacirilanLezzetTalepleriBolumuProps {
  talepler: KacirilanSiparisTipi[];
  toplamTutar: number;
  yukleniyor?: boolean;
  onEvraklaraGit?: () => void;
}

function tarihBicimlendir(isoTarih?: string): string {
  if (!isoTarih) return 'Tarih yok';
  try {
    const tarih = new Date(isoTarih);
    if (isNaN(tarih.getTime())) return isoTarih;
    return tarih.toLocaleDateString('tr-TR', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoTarih;
  }
}

export const KacirilanLezzetTalepleriBolumu: React.FC<KacirilanLezzetTalepleriBolumuProps> = ({
  talepler,
  toplamTutar,
  yukleniyor = false,
  onEvraklaraGit,
}) => {
  const [acikMi, setAcikMi] = useState(true);
  const [genisletilenId, setGenisletilenId] = useState<string | null>(null);

  const talepSayisi = talepler.length;

  return (
    <section className="bg-[#180A1F] border border-amber-500/30 rounded-2xl overflow-hidden shadow-lg transition-all">
      {/* Başlık Alanı (Akordiyon Aç/Kapa) */}
      <div
        onClick={() => setAcikMi((prev) => !prev)}
        className="p-4 sm:p-4.5 bg-gradient-to-r from-purple-950/70 via-[#260C2E] to-purple-950/70 border-b border-amber-500/20 flex items-center justify-between gap-3 cursor-pointer select-none hover:bg-purple-900/30 transition-colors"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center justify-center shrink-0">
            <Flame className="w-5 h-5 text-amber-400 animate-pulse" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm sm:text-base font-black text-white truncate">
                Kaçırılan Siparişler
              </h3>
              {talepSayisi > 0 ? (
                <span className="px-2 py-0.5 rounded-full bg-amber-500 text-purple-950 text-[11px] font-black shrink-0">
                  {talepSayisi} Sipariş • {toplamTutar.toLocaleString('tr-TR')} ₺
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[11px] font-bold shrink-0">
                  Temiz
                </span>
              )}
            </div>
            <p className="text-[11px] text-purple-200/80 mt-0.5 truncate">
              Mutfak kapalıyken veya evrak sürecinde müşterilerin veremediği siparişler
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            className="p-2 rounded-xl bg-purple-900/40 text-purple-300 hover:text-white transition-colors"
            aria-label={acikMi ? 'Bölümü Kapat' : 'Bölümü Aç'}
          >
            {acikMi ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* İçerik */}
      {acikMi && (
        <div className="p-4 sm:p-4.5 space-y-4">
          {/* Gizlilik & Aradan Çıkarmayı Önleme Bilgi Bandı */}
          <div className="p-3 rounded-xl bg-purple-950/40 border border-purple-800/40 text-[11px] text-purple-200/90 flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="leading-relaxed">
              <strong>Gizlilik Kuralı:</strong> Müşteri doğrudan iletişim bilgileri korunmakta olup yalnızca maskeli kimlik, maskeli telefon ve teslimat mahallesi listelenmektedir.
            </span>
          </div>

          {yukleniyor ? (
            <div className="py-8 text-center text-xs text-purple-300">
              Kaçırılan siparişler kontrol ediliyor...
            </div>
          ) : talepSayisi === 0 ? (
            <div className="py-8 px-4 text-center space-y-2 bg-purple-950/20 rounded-xl border border-purple-900/30">
              <Sparkles className="w-8 h-8 text-amber-400 mx-auto opacity-70" />
              <p className="text-xs font-bold text-white">Harika! Kaçırılan siparişiniz bulunmuyor.</p>
              <p className="text-[11px] text-purple-300/80 max-w-sm mx-auto">
                Mutfağınızı açık tutarak ve evraklarınızı güncelleyerek gelen tüm siparişleri zamanında yakalayabilirsiniz.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {talepler.map((talep) => {
                const acik = genisletilenId === talep.id;
                const kalemSayisi = talep.kalemler?.length || 0;

                return (
                  <div
                    key={talep.id}
                    className="p-3.5 sm:p-4 rounded-xl bg-[#200A29] border border-purple-800/60 hover:border-amber-500/40 transition-all space-y-3"
                  >
                    {/* Kart Üst Başlık Satırı */}
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-black uppercase">
                            Kaçırılan Sipariş
                          </span>
                          <span className="text-xs font-mono text-purple-300 flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-purple-400" />
                            {tarihBicimlendir(talep.olusturma_tarihi)}
                          </span>
                        </div>
                        {talep.sebep && (
                          <p className="text-[11px] text-rose-300/90 font-semibold flex items-center gap-1">
                            <AlertCircle className="w-3 h-3 text-rose-400 shrink-0" />
                            <span>{talep.sebep}</span>
                          </p>
                        )}
                      </div>

                      {/* Sepet Tutarı */}
                      <div className="text-right shrink-0">
                        <div className="text-xs text-purple-300">Sepet Tutarı</div>
                        <div className="text-base sm:text-lg font-black text-amber-400">
                          {talep.sepet_tutari.toLocaleString('tr-TR')} ₺
                        </div>
                      </div>
                    </div>

                    {/* Müşteri ve Mahalle Rozetleri (Maskelenmiş) */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 border-t border-purple-900/50 text-xs">
                      {/* Maskeli Müşteri Adı */}
                      <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-purple-950/60 border border-purple-900/70 text-gray-200">
                        <User className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <div className="truncate">
                          <span className="text-[10px] text-purple-400 block">Müşteri</span>
                          <span className="font-bold">{talep.musteri_adi_maskeli}</span>
                        </div>
                      </div>

                      {/* Maskeli Telefon */}
                      <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-purple-950/60 border border-purple-900/70 text-gray-200">
                        <Phone className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <div className="truncate">
                          <span className="text-[10px] text-purple-400 block">Telefon (Maskeli)</span>
                          <span className="font-mono font-bold">{talep.musteri_telefon_maskeli}</span>
                        </div>
                      </div>

                      {/* Teslimat Mahallesi */}
                      <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-purple-950/60 border border-purple-900/70 text-gray-200">
                        <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <div className="truncate">
                          <span className="text-[10px] text-purple-400 block">Bölge / Mahalle</span>
                          <span className="font-bold truncate">{talep.teslimat_mahalle}</span>
                        </div>
                      </div>
                    </div>

                    {/* Talep Edilen Yemekler Listesi */}
                    <div className="pt-2 border-t border-purple-900/50">
                      <div className="flex items-center justify-between text-xs font-bold text-amber-300 mb-2">
                        <span className="flex items-center gap-1.5">
                          <UtensilsCrossed className="w-3.5 h-3.5 text-amber-400" />
                          <span>İstenen Lezzetler ({kalemSayisi} Çeşit)</span>
                        </span>
                        {kalemSayisi > 2 && (
                          <button
                            type="button"
                            onClick={() => setGenisletilenId(acik ? null : talep.id)}
                            className="text-[11px] text-purple-300 hover:text-white cursor-pointer"
                          >
                            {acik ? 'Daralt' : 'Tümünü Gör'}
                          </button>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        {(acik ? talep.kalemler : talep.kalemler.slice(0, 3)).map((kalem, idx) => (
                          <div
                            key={kalem.id || idx}
                            className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-purple-950/30 text-xs text-gray-200"
                          >
                            <span className="truncate flex items-center gap-1.5">
                              <span className="font-bold text-amber-400">{kalem.adet}x</span>
                              <span className="font-medium text-white">{kalem.ad}</span>
                              {kalem.birim && kalem.birim !== 'Porsiyon' && (
                                <span className="text-[10px] text-purple-300">({kalem.birim})</span>
                              )}
                            </span>
                            {kalem.toplam_fiyat !== undefined && kalem.toplam_fiyat > 0 && (
                              <span className="text-amber-300 font-bold shrink-0">
                                {kalem.toplam_fiyat.toLocaleString('tr-TR')} ₺
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Eksik Evrak Hatırlatması ve Aksiyon Butonu */}
          {talepSayisi > 0 && onEvraklaraGit && (
            <div className="pt-2 flex items-center justify-between gap-3 flex-wrap">
              <p className="text-[11px] text-purple-300/80">
                Eksik evraklarınızı yükleyip dükkanınızı açık tutarak sipariş kaçırmayın.
              </p>
              <button
                type="button"
                onClick={onEvraklaraGit}
                className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-purple-950 font-black text-xs cursor-pointer transition-colors shrink-0"
              >
                Eksik Evraklarımı Tamamla
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
