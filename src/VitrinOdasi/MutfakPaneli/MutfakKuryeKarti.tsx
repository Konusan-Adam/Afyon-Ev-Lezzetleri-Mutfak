import React from 'react';
import { Truck, Phone, MapPin, Navigation, Clock, Gauge } from 'lucide-react';
import { KuryeCanliKonumVerisi } from '@/src/veritabani/VeriTipleri';

interface MutfakKuryeKartiProps {
  kuryeAdi?: string;
  kuryeTelefon?: string;
  durum?: string;
  tahminiDakika?: number | string;
  canliKonum?: KuryeCanliKonumVerisi | null;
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
  durum,
  tahminiDakika,
  canliKonum,
}) => {
  const gosterilecekAd = kuryeAdi || canliKonum?.kurye_adi;
  const gosterilecekTel = kuryeTelefon || canliKonum?.kurye_telefon;
  const koordinatGecerliMi = Boolean(
    canliKonum &&
      Number.isFinite(Number(canliKonum.enlem)) &&
      Number.isFinite(Number(canliKonum.boylam)) &&
      Number(canliKonum.enlem) !== 0 &&
      Number(canliKonum.boylam) !== 0 &&
      canliKonum.tamamlandi_mi !== true
  );

  if (!gosterilecekAd && !gosterilecekTel && !koordinatGecerliMi) return null;

  const yoldaMi = durum === 'yolda' || durum === 'kuryede';
  const kalanDakika = canliKonum?.kalan_dakika ?? canliKonum?.tahmini_dakika ?? tahminiDakika;
  const kalanMesafeMetni = mesafeFormatla(canliKonum?.kalan_metre);
  const hiz = Number(canliKonum?.anlik_hiz_kmh);
  const hizMetni = Number.isFinite(hiz) && hiz > 0 ? `${Math.round(hiz)} km/sa` : null;
  const sonSaat = guncellemeSaatiFormatla(
    canliKonum?.guncellenme_zamani || canliKonum?.guncellenme_tarihi
  );
  const haritaUrl = koordinatGecerliMi
    ? `https://www.google.com/maps?q=${encodeURIComponent(
        `${Number(canliKonum!.enlem)},${Number(canliKonum!.boylam)}`
      )}`
    : null;

  return (
    <div className="p-2.5 rounded-xl bg-[#200A29] border border-cyan-500/50 space-y-2">
      <div className="flex items-center justify-between gap-2.5 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 flex items-center justify-center shrink-0">
            <Truck className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-cyan-950 text-cyan-300 font-bold border border-cyan-600/40">
                {yoldaMi ? '🛵 Kurye Yolda' : '🛵 Kurye Atandı'}
              </span>
              {koordinatGecerliMi && (
                <span className="text-[10px] px-1.5 py-0.5 rounded-md bg-emerald-950 text-emerald-300 font-bold border border-emerald-600/50 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Canlı Konum</span>
                </span>
              )}
              <span className="text-xs font-black text-white truncate">
                {gosterilecekAd || 'Kurye'}
              </span>
              {canliKonum?.plaka && (
                <span className="text-[10px] font-mono text-cyan-200/90 bg-cyan-950/60 px-1.5 py-0.5 rounded border border-cyan-800/50">
                  {canliKonum.plaka}
                </span>
              )}
            </div>
            <p className="text-[10px] text-cyan-200/80 truncate mt-0.5">
              {yoldaMi
                ? 'Siparişi teslim aldı, müşteriye götürüyor'
                : 'Siparişi almak için mutfağınıza geliyor'}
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
              className="px-2.5 py-1.5 rounded-lg bg-emerald-700/80 hover:bg-emerald-600 text-white text-xs font-bold flex items-center gap-1 shadow-sm transition-all cursor-pointer"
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
        </div>
      </div>

      {koordinatGecerliMi && (kalanMesafeMetni || hizMetni || sonSaat) && (
        <div className="pt-1.5 border-t border-cyan-900/50 flex items-center gap-3 flex-wrap text-[10px] text-cyan-100/85">
          {kalanMesafeMetni && (
            <span className="flex items-center gap-1">
              <Navigation className="w-3 h-3 text-cyan-400" />
              <span>Kalan: {kalanMesafeMetni}</span>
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
              <span>Güncellendi: {sonSaat}</span>
            </span>
          )}
        </div>
      )}
    </div>
  );
};
