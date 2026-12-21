import React, { useState } from 'react';
import { ShieldAlert, Check, Plus, ChevronDown, ChevronUp } from 'lucide-react';

export const TEMEL_ALERJEN_VE_DIYET_LISTESI = [
  {
    etiket: 'Gluten',
    kisaAd: 'Gluten',
    ikon: '🌾',
    renk: 'bg-amber-500/15 text-amber-300 border-amber-500/50',
    aciklama: 'Un, buğday, irmik, yufka, bulgur',
  },
  {
    etiket: 'Süt Ürünü',
    kisaAd: 'Süt Ürünü',
    ikon: '🥛',
    renk: 'bg-blue-500/15 text-blue-300 border-blue-500/50',
    aciklama: 'Süt, yoğurt, peynir, tereyağı, kaymak',
  },
  {
    etiket: 'Yumurta',
    kisaAd: 'Yumurta',
    ikon: '🥚',
    renk: 'bg-yellow-500/15 text-yellow-300 border-yellow-500/50',
    aciklama: 'Yumurta veya yumurta sarısı/akı',
  },
  {
    etiket: 'Kuruyemiş/Ceviz',
    kisaAd: 'Kuruyemiş/Ceviz',
    ikon: '🌰',
    renk: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/50',
    aciklama: 'Ceviz, fındık, fıstık, badem',
  },
  {
    etiket: 'Susam/Haşhaş',
    kisaAd: 'Susam/Haşhaş',
    ikon: '🥯',
    renk: 'bg-purple-500/15 text-purple-300 border-purple-500/50',
    aciklama: 'Haşhaş ezmesi, susam, tahin',
  },
  {
    etiket: 'Vejetaryen',
    kisaAd: 'Vejetaryen',
    ikon: '🥗',
    renk: 'bg-lime-500/15 text-lime-300 border-lime-500/50',
    aciklama: 'Et, tavuk veya balık içermez',
  },
];

export const EK_YASAL_ALERJENLER = [
  { etiket: 'Soya', ikon: '🌱' },
  { etiket: 'Kereviz', ikon: '🥬' },
  { etiket: 'Hardal', ikon: '🌭' },
  { etiket: 'Balık', ikon: '🐟' },
  { etiket: 'Yer Fıstığı', ikon: '🥜' },
  { etiket: 'Kabuklular/Deniz', ikon: '🦐' },
  { etiket: 'Sülfitler', ikon: '🍷' },
];

interface AlerjenDiyetSeciciProps {
  seciliAlerjenler: string[];
  onChange: (yeniListe: string[]) => void;
  baslik?: string;
  aciklama?: string;
}

export const AlerjenDiyetSecici: React.FC<AlerjenDiyetSeciciProps> = ({
  seciliAlerjenler,
  onChange,
  baslik = 'Alerjenler & Diyet Bilgisi (Google & Yapay Zeka SEO)',
  aciklama = 'Müşterilerin filtrelemesi ve arama motoru uyumluluğu için geçerli etiketleri seçin.',
}) => {
  const [digerleriAcik, setDigerleriAcik] = useState(false);
  const [ozelEtiket, setOzelEtiket] = useState('');

  const toggle = (etiket: string) => {
    const varMi = seciliAlerjenler.some(
      (a) => a.toLowerCase() === etiket.toLowerCase()
    );
    if (varMi) {
      onChange(
        seciliAlerjenler.filter((a) => a.toLowerCase() !== etiket.toLowerCase())
      );
    } else {
      onChange([...seciliAlerjenler, etiket]);
    }
  };

  const ozelEtiketEkle = () => {
    const temiz = ozelEtiket.trim();
    if (!temiz) return;
    if (!seciliAlerjenler.some((a) => a.toLowerCase() === temiz.toLowerCase())) {
      onChange([...seciliAlerjenler, temiz]);
    }
    setOzelEtiket('');
  };

  return (
    <div className="bg-[#180A1F] border border-purple-900/60 rounded-2xl p-3.5 space-y-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <label className="text-gray-300 font-semibold flex items-center gap-1.5 text-xs">
          <ShieldAlert className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>{baslik}</span>
        </label>
        <button
          type="button"
          onClick={() => setDigerleriAcik((v) => !v)}
          className="text-[11px] text-amber-300 hover:text-amber-200 flex items-center gap-1 font-bold cursor-pointer"
        >
          <span>{digerleriAcik ? 'Ek Alerjenleri Gizle' : 'Tüm Ek Alerjenleri Aç'}</span>
          {digerleriAcik ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>
      </div>

      <p className="text-[11px] text-purple-300/80 leading-relaxed">{aciklama}</p>

      {/* 6 Temel Alerjen ve Diyet Kutucukları */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-0.5">
        {TEMEL_ALERJEN_VE_DIYET_LISTESI.map((item) => {
          const seciliMi = seciliAlerjenler.some(
            (a) =>
              a.toLowerCase() === item.etiket.toLowerCase() ||
              a.toLowerCase() === item.kisaAd.toLowerCase() ||
              (item.etiket === 'Susam/Haşhaş' &&
                (a.toLowerCase().includes('haşhaş') || a.toLowerCase().includes('susam'))) ||
              (item.etiket === 'Kuruyemiş/Ceviz' &&
                (a.toLowerCase().includes('ceviz') || a.toLowerCase().includes('kuruyemiş'))) ||
              (item.etiket === 'Süt Ürünü' &&
                (a.toLowerCase().includes('süt') || a.toLowerCase().includes('laktoz')))
          );

          return (
            <button
              key={item.etiket}
              type="button"
              onClick={() => toggle(item.etiket)}
              className={`p-2 rounded-xl text-left border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                seciliMi
                  ? `${item.renk} ring-1 ring-amber-400/50 shadow-sm`
                  : 'bg-[#120516] text-gray-300 border-purple-900/50 hover:border-purple-700 hover:text-white'
              }`}
            >
              <div className="min-w-0">
                <span className="text-xs font-bold block truncate">
                  {item.ikon} {item.etiket}
                </span>
                <span className="text-[10px] text-gray-400 block truncate">{item.aciklama}</span>
              </div>
              <div
                className={`w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                  seciliMi
                    ? 'bg-amber-500 border-amber-400 text-purple-950 font-black'
                    : 'border-purple-800 bg-[#1A0822]'
                }`}
              >
                {seciliMi && <Check className="w-3 h-3 stroke-[3]" />}
              </div>
            </button>
          );
        })}
      </div>

      {/* Ek Yasal Alerjenler */}
      {digerleriAcik && (
        <div className="pt-2 border-t border-purple-900/40 space-y-1.5 animate-fadeIn">
          <span className="text-[11px] text-purple-300 font-semibold block">
            Diğer Yasal Alerjen Maddeleri:
          </span>
          <div className="flex flex-wrap gap-1.5">
            {EK_YASAL_ALERJENLER.map((ek) => {
              const seciliMi = seciliAlerjenler.some(
                (a) => a.toLowerCase() === ek.etiket.toLowerCase()
              );
              return (
                <button
                  key={ek.etiket}
                  type="button"
                  onClick={() => toggle(ek.etiket)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                    seciliMi
                      ? 'bg-amber-500/20 text-amber-200 border-amber-500/60'
                      : 'bg-[#120516] text-gray-400 border-purple-900/50 hover:text-gray-200'
                  }`}
                >
                  <span>{ek.ikon}</span>
                  <span>{ek.etiket}</span>
                  {seciliMi && <Check className="w-3 h-3 text-amber-400 stroke-[3]" />}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Özel Diyet / Alerjen Etiketi Ekleme */}
      <div className="flex items-center gap-2 pt-1 border-t border-purple-900/30">
        <input
          type="text"
          value={ozelEtiket}
          onChange={(e) => setOzelEtiket(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              ozelEtiketEkle();
            }
          }}
          placeholder="İsteğe bağlı ek etiket (Örn: Vegan, Glutensiz vb.)"
          className="flex-1 bg-[#130713] border border-purple-900/60 rounded-xl px-3 py-1.5 text-white placeholder-gray-500 focus:border-amber-400 outline-none text-xs"
        />
        <button
          type="button"
          onClick={ozelEtiketEkle}
          className="px-3 py-1.5 rounded-xl bg-purple-900/70 hover:bg-purple-800 border border-purple-700 text-purple-200 text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Ekle</span>
        </button>
      </div>

      {seciliAlerjenler.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[10px] text-gray-400">Kayıt Edilecek Alerjenler:</span>
          {seciliAlerjenler.map((a, i) => (
            <span
              key={`${a}_${i}`}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-950 border border-purple-700 text-amber-300 text-[11px] font-bold"
            >
              <span>{a}</span>
              <button
                type="button"
                onClick={() => onChange(seciliAlerjenler.filter((_, idx) => idx !== i))}
                className="text-purple-400 hover:text-white ml-0.5 cursor-pointer"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
