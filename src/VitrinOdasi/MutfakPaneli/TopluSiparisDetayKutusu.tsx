import React from 'react';
import { FileText, ListChecks, StickyNote } from 'lucide-react';
import { TopluSiparisKalemTipi } from '@/src/veritabani/VeriTipleri';

interface TopluSiparisDetayKutusuProps {
  olcuBirimi: string;
  aciklama?: string;
  siparisNotu?: string;
  kalemler?: TopluSiparisKalemTipi[];
}

export const TopluSiparisDetayKutusu: React.FC<TopluSiparisDetayKutusuProps> = ({
  olcuBirimi,
  aciklama,
  siparisNotu,
  kalemler,
}) => {
  const gecerliKalemler = Array.isArray(kalemler) ? kalemler.filter((k) => k?.ad) : [];
  const temizAciklama = String(aciklama || '').trim();
  const temizNot = String(siparisNotu || '').trim();

  if (gecerliKalemler.length === 0 && !temizAciklama && !temizNot) {
    return null;
  }

  return (
    <div className="bg-purple-950/45 border border-purple-800/60 rounded-xl p-3.5 space-y-2.5 text-xs">
      {gecerliKalemler.length > 0 && (
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] font-black text-amber-300">
            <ListChecks className="w-3.5 h-3.5 shrink-0" />
            <span>Sipariş Kalemleri ve Çeşit Dağılımı</span>
          </div>
          <ul className="space-y-1">
            {gecerliKalemler.map((kalem, idx) => (
              <li
                key={`${kalem.ad}_${idx}`}
                className="flex items-start justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-[#160720]/80 border border-purple-900/60"
              >
                <div className="min-w-0">
                  <span className="font-bold text-white">{kalem.ad}</span>
                  {kalem.not && (
                    <span className="block text-[11px] text-purple-300 mt-0.5">{kalem.not}</span>
                  )}
                </div>
                <span className="font-black text-amber-300 tabular-nums shrink-0">
                  {kalem.miktar.toLocaleString('tr-TR')} {kalem.birim || olcuBirimi}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {temizAciklama && (
        <div className="flex items-start gap-2 text-purple-100">
          <FileText className="w-3.5 h-3.5 text-purple-300 shrink-0 mt-0.5" />
          <div className="min-w-0 space-y-0.5">
            <span className="text-[10px] font-black uppercase tracking-wide text-purple-300 block">
              Sipariş Detayı / Açıklama
            </span>
            <p className="leading-relaxed text-purple-100 break-words">{temizAciklama}</p>
          </div>
        </div>
      )}

      {temizNot && (
        <div className="flex items-start gap-2 px-2.5 py-2 rounded-lg bg-amber-500/10 border border-amber-500/35 text-amber-100">
          <StickyNote className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
          <div className="min-w-0 space-y-0.5">
            <span className="text-[10px] font-black uppercase tracking-wide text-amber-300 block">
              Mutfak Hazırlık Notu
            </span>
            <p className="leading-relaxed break-words">{temizNot}</p>
          </div>
        </div>
      )}
    </div>
  );
};
