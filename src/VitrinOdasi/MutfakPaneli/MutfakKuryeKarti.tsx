import React from 'react';
import { Truck, Phone, MapPin, Navigation, Clock, Gauge, CheckCircle2, UserCheck } from 'lucide-react';
import { KuryeCanliKonumVerisi } from '@/src/veritabani/VeriTipleri';

interface MutfakKuryeKartiProps {
  kuryeAdi?: string;
  kuryeTelefon?: string;
  kuryePlaka?: string;
  durum?: string;
  tahminiDakika?: number | string;
  canliKonum?: KuryeCanliKonumVerisi | null;
  teslimAlanKurye?: string;
  teslimZamani?: string;
  onKuryeBelirt?: () => void;
}

function mesafeFormatla(metre?: number): string | null {
  const deger = Number(metre);
  if (!Number.isFinite(deger) || deger <= 0) return null;
  if (deger >= 1000) return `${(deger / 1000).toFixed(1)} km`;
  return `${Math.round(deger)} m`;
}

function guncellemeSaatiFormatla(tarih?: string): string | null {
  if (!tarih) return null;
  const ms = Date.parse(String(tarih));
  if (!Number.isFinite(ms)) return null;
  return new Date(ms).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
}

export const MutfakKuryeKarti: React.FC<MutfakKuryeKartiProps> = ({
  kuryeAdi,
  kuryeTelefon,
  kuryePlaka,
  durum,
  tahminiDakika,
  canliKonum,
  teslimAlanKurye,
  teslimZamani,
  onKuryeBelirt,
}) => {
  const gosterilecekAd = kuryeAdi || canliKonum?.kurye_adi || teslimAlanKurye;
  const gosterilecekTel = kuryeTelefon || canliKonum?.kurye_telefon;
  const gosterilecekPlaka = kuryePlaka || canliKonum?.plaka;
  const koordinatGecerliMi = Boolean(
    canliKonum &&
      Number.isFinite(Number(canliKonum.enlem)) &&
      Number.isFinite(Number(canliKonum.boylam)) &&
      Number(canliKonum.enlem) !== 0 &&
      Number(canliKonum.boylam) !== 0 &&
      canliKonum.tamamlandi_mi !== true
  );

  const kuryeAtandiMi = Boolean(gosterilecekAd || gosterilecekTel || koordinatGecerliMi);
  const paketlendiMi = durum === 'paketlendi' || durum === 'teslime_hazir';
  const yoldaMi = durum === 'yolda' || durum === 'kuryede';

  // Durum eğer ne paketlendi ne de kuryede/yolda ise ve kurye bilgisi yoksa gösterme
  if (!kuryeAtandiMi && !paketlendiMi && !yoldaMi) {
    return null;
  }

  // AŞAMA 1: Henüz Kurye Atanmadı & Sipariş Paketlendi (Bekleniyor)
  if (!kuryeAtandiMi && paketlendiMi) {
    return (
      <div className="p-3 rounded-2xl bg-[#211204] border border-amber-500/50 space-y-2.5 animate-fadeIn">
        <div className="flex items-center justify-between gap-2.5 flex-wrap">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300 flex items-center justify-center shrink-0">
              <Truck className="w-4 h-4 animate-bounce" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[10px] px-2 py-0.5 rounded-md bg-amber-950 text-amber-300 font-extrabold border border-amber-600/50 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                  <span>Kurye Aranıyor...</span>
                </span>
                <span className="text-xs font-bold text-amber-100">
                  Sistem çağrısı yapıldı
                </span>
              </div>
              <p className="text-[11px] text-amber-200/80 mt-0.5">
                Paket hazır, çevredeki uygun kuryelerden onay bekleniyor.
              </p>
            </div>
          </div>

          {onKuryeBelirt && (
            <button
              type="button"
              onClick={onKuryeBelirt}
              className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-purple-950 font-black text-xs flex items-center gap-1.5 shadow-md transition-all cursor-pointer shrink-0"
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Kuryeyi Teyit Et</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  // AŞAMA 2, 3 ve 4: Kurye Atandı (Mutfağa Geliyor / Kapıda / Yolda)
  const kalanMetre = canliKonum?.kalan_metre;
  const kapidaMi = paketlendiMi && typeof kalanMetre === 'number' && kalanMetre > 0 && kalanMetre <= 200;
  const kalanDakika = canliKonum?.kalan_dakika ?? canliKonum?.tahmini_dakika ?? tahminiDakika;
  const kalanMesafeMetni = mesafeFormatla(canliKonum?.kalan_metre);
  const hiz = Number(canliKonum?.anlik_hiz_kmh);
  const hizMetni = Number.isFinite(hiz) && hiz > 0 ? `${Math.round(hiz)} km/sa` : null;
  const sonSaat = guncellemeSaatiFormatla(
    canliKonum?.guncellenme_zamani || canliKonum?.guncellenme_tarihi || teslimZamani
  );
  const haritaUrl = koordinatGecerliMi
    ? `https://www.google.com/maps?q=${encodeURIComponent(
        `${Number(canliKonum!.enlem)},${Number(canliKonum!.boylam)}`
      )}`
    : null;

  return (
    <div className={`p-3 rounded-2xl border space-y-2 transition-all ${
      yoldaMi
        ? 'bg-[#0f172a] border-indigo-500/50'
        : kapidaMi
        ? 'bg-[#062c19] border-emerald-400 shadow-lg shadow-emerald-950/40'
        : 'bg-[#200A29] border-cyan-500/50'
    }`}>
      <div className="flex items-center justify-between gap-2.5 flex-wrap">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${
            yoldaMi
              ? 'bg-indigo-500/20 border-indigo-400/40 text-indigo-300'
              : kapidaMi
              ? 'bg-emerald-500/30 border-emerald-400 text-emerald-200'
              : 'bg-cyan-500/20 border-cyan-400/40 text-cyan-300'
          }`}>
            <Truck className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              {yoldaMi ? (
                <span className="text-[10px] px-2 py-0.5 rounded-md bg-indigo-950 text-indigo-300 font-extrabold border border-indigo-600/50 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-indigo-400" />
                  <span>Siparişi Aldı & Yolda</span>
                </span>
              ) : kapidaMi ? (
                <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-900 text-emerald-200 font-black border border-emerald-400 flex items-center gap-1 animate-pulse">
                  <MapPin className="w-3 h-3 text-emerald-300" />
                  <span>Kurye Kapıda / Ulaştı</span>
                </span>
              ) : (
                <span className="text-[10px] px-2 py-0.5 rounded-md bg-cyan-950 text-cyan-300 font-bold border border-cyan-600/40">
                  🛵 Kurye Mutfağa Geliyor
                </span>
              )}

              {koordinatGecerliMi && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-emerald-950 text-emerald-300 font-bold border border-emerald-600/50 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Canlı Konum</span>
                </span>
              )}

              <span className="text-xs font-black text-white truncate">
                {gosterilecekAd || 'Kurye'}
              </span>

              {gosterilecekPlaka && (
                <span className="text-[10px] font-mono text-cyan-200/90 bg-cyan-950/60 px-1.5 py-0.5 rounded border border-cyan-800/50">
                  {gosterilecekPlaka}
                </span>
              )}
            </div>

            <p className="text-[11px] text-cyan-100/80 truncate mt-0.5">
              {yoldaMi
                ? `Paketi teslim aldı, müşteriye götürüyor${sonSaat ? ` (${sonSaat})` : ''}`
                : kapidaMi
                ? 'Kurye mutfağınıza ulaştı, paketi teslim edebilirsiniz.'
                : 'Siparişi teslim almak için mutfağınıza doğru yolda'}
              {kalanDakika ? ` • ~${kalanDakika} dk` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {haritaUrl && (
            <a
              href={haritaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1 shadow-sm transition-all cursor-pointer"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span>Konum</span>
            </a>
          )}
          {gosterilecekTel && (
            <a
              href={`tel:${gosterilecekTel}`}
              className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Kuryeyi Ara</span>
            </a>
          )}
          {onKuryeBelirt && !yoldaMi && (
            <button
              type="button"
              onClick={onKuryeBelirt}
              className="px-2 py-1.5 rounded-lg bg-purple-900/80 hover:bg-purple-800 text-purple-200 text-xs font-bold border border-purple-600/50 cursor-pointer"
              title="Kurye Bilgisini Değiştir / Güncelle"
            >
              <UserCheck className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {koordinatGecerliMi && (kalanMesafeMetni || hizMetni || sonSaat) && (
        <div className="pt-1.5 border-t border-cyan-900/50 flex items-center gap-3 flex-wrap text-[10px] text-cyan-100/85">
          {kalanMesafeMetni && (
            <span className="flex items-center gap-1">
              <Navigation className="w-3 h-3 text-cyan-400" />
              <span>Mutfağa Kalan: {kalanMesafeMetni}</span>
            </span>
          )}
          {hizMetni && (
            <span className="flex items-center gap-1">
              <Gauge className="w-3 h-3 text-emerald-400" />
              <span>{hizMetni}</span>
            </span>
          )}
          {sonSaat && (
            <span className="flex items-center gap-1 ml-auto text-cyan-300/80">
              <Clock className="w-3 h-3" />
              <span>Son Konum: {sonSaat}</span>
            </span>
          )}
        </div>
      )}
    </div>
  );
};

