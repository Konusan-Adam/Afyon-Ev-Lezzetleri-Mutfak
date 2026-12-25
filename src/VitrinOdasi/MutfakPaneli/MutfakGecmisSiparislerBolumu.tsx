import React, { useMemo, useState } from 'react';
import {
  CheckCircle,
  Search,
  TrendingUp,
  Award,
  X,
  Calendar,
} from 'lucide-react';
import { siparisTutarBilesenleriniCoz } from '@/src/MalzemeCekmeceleri/HakedisServisi';
import { MutfakTekliSiparisKarti } from '../Bilesenler/Mutfak/MutfakTekliSiparisKarti';

type GecmisDurumFiltresi = 'tumu' | 'teslim' | 'iptal';
type GecmisTarihFiltresi = 'tumu' | 'bugun' | '7gun' | '30gun';

interface MutfakGecmisSiparislerBolumuProps {
  siparisler: any[];
  mutfakAdi: string;
  onYenile: () => void;
}

function iptalMi(durum?: string): boolean {
  const k = String(durum || '').toLowerCase().trim();
  return k === 'iptal' || k === 'iptal_edildi' || k === 'reddedildi' || k === 'iade';
}

function siparisZamaniMs(siparis: any): number {
  const ham =
    siparis?.teslim_tarihi ||
    siparis?.tamamlanma_tarihi ||
    siparis?.olusturma_tarihi ||
    siparis?.olusturulma_tarihi ||
    siparis?.tarih;
  if (!ham) return 0;
  const parsed = Date.parse(String(ham));
  return Number.isFinite(parsed) ? parsed : 0;
}

function siparisUrunAdlariniAl(siparis: any): string[] {
  const liste =
    siparis?.elemanlar ||
    siparis?.urunler ||
    siparis?.siparis_elemanlari ||
    siparis?.ogeler ||
    siparis?.sepet ||
    [];
  if (!Array.isArray(liste)) return [];
  return liste.map((u) => String(u?.ad || u?.yemek_adi || u?.isim || '')).filter(Boolean);
}

export const MutfakGecmisSiparislerBolumu: React.FC<MutfakGecmisSiparislerBolumuProps> = ({
  siparisler,
  mutfakAdi,
  onYenile,
}) => {
  const [arama, setArama] = useState('');
  const [durumFiltre, setDurumFiltre] = useState<GecmisDurumFiltresi>('tumu');
  const [tarihFiltre, setTarihFiltre] = useState<GecmisTarihFiltresi>('tumu');

  const istatistik = useMemo(() => {
    const simdi = new Date();
    const bugunBas = new Date(simdi.getFullYear(), simdi.getMonth(), simdi.getDate()).getTime();
    const yediGunOnce = simdi.getTime() - 7 * 24 * 60 * 60 * 1000;

    let bugunCiro = 0;
    let bugunAdet = 0;
    let haftaCiro = 0;
    let haftaAdet = 0;
    let teslimAdet = 0;
    let iptalAdet = 0;
    const yemekSayaci = new Map<string, number>();

    siparisler.forEach((s) => {
      const iptal = iptalMi(s.durum);
      if (iptal) {
        iptalAdet++;
        return;
      }
      teslimAdet++;
      const { urunTutari } = siparisTutarBilesenleriniCoz(s);
      const zaman = siparisZamaniMs(s);

      if (zaman >= bugunBas) {
        bugunCiro += urunTutari;
        bugunAdet++;
      }
      if (zaman >= yediGunOnce) {
        haftaCiro += urunTutari;
        haftaAdet++;
      }

      const kalemler =
        s?.elemanlar || s?.urunler || s?.siparis_elemanlari || s?.ogeler || s?.sepet || [];
      if (Array.isArray(kalemler)) {
        kalemler.forEach((k: any) => {
          const ad = String(k?.ad || k?.yemek_adi || k?.isim || '').trim();
          const adet = Math.max(1, Number(k?.adet || 1));
          if (ad) {
            yemekSayaci.set(ad, (yemekSayaci.get(ad) || 0) + adet);
          }
        });
      }
    });

    const enCokSatanlar = Array.from(yemekSayaci.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);

    const toplam = teslimAdet + iptalAdet;
    const basariOrani = toplam > 0 ? Math.round((teslimAdet / toplam) * 100) : 100;

    return {
      bugunCiro: Math.round(bugunCiro),
      bugunAdet,
      haftaCiro: Math.round(haftaCiro),
      haftaAdet,
      teslimAdet,
      iptalAdet,
      basariOrani,
      enCokSatanlar,
    };
  }, [siparisler]);

  const filtrelenmisSiparisler = useMemo(() => {
    const q = arama.trim().toLowerCase();
    const simdi = new Date();
    const bugunBas = new Date(simdi.getFullYear(), simdi.getMonth(), simdi.getDate()).getTime();
    const esikMs =
      tarihFiltre === 'bugun'
        ? bugunBas
        : tarihFiltre === '7gun'
        ? simdi.getTime() - 7 * 24 * 60 * 60 * 1000
        : tarihFiltre === '30gun'
        ? simdi.getTime() - 30 * 24 * 60 * 60 * 1000
        : 0;

    return siparisler
      .filter((s) => {
        const iptal = iptalMi(s.durum);
        if (durumFiltre === 'teslim' && iptal) return false;
        if (durumFiltre === 'iptal' && !iptal) return false;

        if (esikMs > 0) {
          const z = siparisZamaniMs(s);
          if (z > 0 && z < esikMs) return false;
        }

        if (!q) return true;
        const kod = String(s.siparis_kodu || s.siparisKodu || s.id || '').toLowerCase();
        const musteri = String(s.musteri_adi || s.musteriAdi || '').toLowerCase();
        const urunMetni = siparisUrunAdlariniAl(s).join(' ').toLowerCase();
        return kod.includes(q) || musteri.includes(q) || urunMetni.includes(q);
      })
      .sort((a, b) => siparisZamaniMs(b) - siparisZamaniMs(a));
  }, [siparisler, arama, durumFiltre, tarihFiltre]);

  return (
    <div className="space-y-4">
      {/* Performans & Ciro Özeti */}
      {siparisler.length > 0 && (
        <div className="bg-[#180A1F] border border-purple-900/60 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2 text-amber-300 font-black text-xs">
              <TrendingUp className="w-4 h-4 text-amber-400" />
              <span>Mutfak Satış Performansı</span>
            </div>
            <span className="text-[11px] font-bold text-emerald-300 bg-emerald-950/70 border border-emerald-700/50 px-2.5 py-0.5 rounded-lg tabular-nums">
              Teslim Başarısı: %{istatistik.basariOrani}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div className="p-2.5 rounded-xl bg-[#120516] border border-purple-900/60">
              <p className="text-[10px] text-purple-300/75">Bugünkü Satış</p>
              <p className="text-sm font-black text-amber-300 tabular-nums mt-0.5">
                {istatistik.bugunCiro} ₺
              </p>
              <p className="text-[10px] text-gray-400 tabular-nums">{istatistik.bugunAdet} sipariş</p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#120516] border border-purple-900/60">
              <p className="text-[10px] text-purple-300/75">Son 7 Gün</p>
              <p className="text-sm font-black text-emerald-300 tabular-nums mt-0.5">
                {istatistik.haftaCiro} ₺
              </p>
              <p className="text-[10px] text-gray-400 tabular-nums">{istatistik.haftaAdet} sipariş</p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#120516] border border-purple-900/60">
              <p className="text-[10px] text-purple-300/75">Teslim Edilen</p>
              <p className="text-sm font-black text-white tabular-nums mt-0.5">
                {istatistik.teslimAdet}
              </p>
              <p className="text-[10px] text-emerald-400">Tamamlanan</p>
            </div>
            <div className="p-2.5 rounded-xl bg-[#120516] border border-purple-900/60">
              <p className="text-[10px] text-purple-300/75">İptal / İade</p>
              <p className="text-sm font-black text-rose-300 tabular-nums mt-0.5">
                {istatistik.iptalAdet}
              </p>
              <p className="text-[10px] text-gray-400">Toplam kayıt</p>
            </div>
          </div>

          {istatistik.enCokSatanlar.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap pt-1 border-t border-purple-900/40 text-[11px]">
              <span className="text-amber-300 font-bold flex items-center gap-1 shrink-0">
                <Award className="w-3.5 h-3.5" />
                <span>En Çok Tercih Edilenler:</span>
              </span>
              {istatistik.enCokSatanlar.map(([ad, adet]) => (
                <span
                  key={ad}
                  className="px-2 py-0.5 rounded-lg bg-amber-500/15 border border-amber-400/35 text-amber-200 font-semibold tabular-nums"
                >
                  {ad} ({adet})
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Arama ve Filtre Çubuğu */}
      {siparisler.length > 0 && (
        <div className="bg-[#180A1F] border border-purple-900/60 rounded-2xl p-3 space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-purple-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={arama}
              onChange={(e) => setArama(e.target.value)}
              placeholder="Sipariş kodu, müşteri veya yemek adı ara..."
              className="w-full bg-[#120516] border border-purple-900/70 rounded-xl pl-9 pr-8 py-2 text-xs text-white placeholder-gray-500 focus:border-amber-400 outline-none"
            />
            {arama && (
              <button
                type="button"
                onClick={() => setArama('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white cursor-pointer"
                aria-label="Aramayı temizle"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-1.5 flex-wrap">
              {(
                [
                  { id: 'tumu', etiket: `Tümü (${siparisler.length})` },
                  { id: 'teslim', etiket: `Teslim (${istatistik.teslimAdet})` },
                  { id: 'iptal', etiket: `İptal (${istatistik.iptalAdet})` },
                ] as const
              ).map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setDurumFiltre(sec.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer transition-all border ${
                    durumFiltre === sec.id
                      ? 'bg-[#6D237A] border-purple-500 text-white'
                      : 'bg-[#120516] border-purple-900/60 text-gray-400 hover:text-white'
                  }`}
                >
                  {sec.etiket}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 flex-wrap">
              <Calendar className="w-3.5 h-3.5 text-purple-400 mr-0.5" />
              {(
                [
                  { id: 'tumu', etiket: 'Tüm Zamanlar' },
                  { id: 'bugun', etiket: 'Bugün' },
                  { id: '7gun', etiket: '7 Gün' },
                  { id: '30gun', etiket: '30 Gün' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTarihFiltre(t.id)}
                  className={`px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-all border ${
                    tarihFiltre === t.id
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                      : 'bg-[#120516] border-purple-900/60 text-gray-400 hover:text-white'
                  }`}
                >
                  {t.etiket}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Sipariş Kartları */}
      {filtrelenmisSiparisler.length === 0 ? (
        <div className="py-12 text-center text-gray-400 text-xs bg-[#180A1F] rounded-2xl border border-purple-900/40">
          <CheckCircle className="w-8 h-8 mx-auto mb-2 text-emerald-400 opacity-50" />
          <p>
            {siparisler.length === 0
              ? 'Henüz tamamlanmış veya geçmiş sipariş bulunmuyor.'
              : 'Seçili arama ve filtreye uyan sipariş bulunamadı.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtrelenmisSiparisler.map((sip) => (
            <MutfakTekliSiparisKarti
              key={sip.id}
              siparis={sip}
              mutfakAdi={mutfakAdi}
              onYenile={onYenile}
              onIptalAc={() => {}}
            />
          ))}
        </div>
      )}
    </div>
  );
};
