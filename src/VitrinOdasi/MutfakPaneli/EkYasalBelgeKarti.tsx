import React from 'react';
import { CheckCircle2, ExternalLink, FileCheck2, Info } from 'lucide-react';
import { BelgeGorselYuklemeKutusu } from './BelgeGorselYuklemeKutusu';

interface EkYasalBelgeKartiProps {
  baslik: string;
  kanun: string;
  nasilAlinir: string;
  eDevletLink: string;
  linkMetni: string;
  numaraEtiketi: string;
  numaraPlaceholder: string;
  gorselEtiketi: string;
  altNot: string;
  belgeNo: string;
  gorselUrl: string;
  onayDurumu?: string;
  redSebebi?: string;
  onBelgeNoDegistir: (deger: string) => void;
  onGorselDegistir: (url: string) => void;
  onHata: (mesaj: string) => void;
}

export const EkYasalBelgeKarti: React.FC<EkYasalBelgeKartiProps> = ({
  baslik,
  kanun,
  nasilAlinir,
  eDevletLink,
  linkMetni,
  numaraEtiketi,
  numaraPlaceholder,
  gorselEtiketi,
  altNot,
  belgeNo,
  gorselUrl,
  onayDurumu,
  redSebebi,
  onBelgeNoDegistir,
  onGorselDegistir,
  onHata,
}) => {
  const onayliMi = onayDurumu === 'onaylandi';
  const reddedildiMi = onayDurumu === 'reddedildi';
  const bilgiVarMi = Boolean(belgeNo.trim() || gorselUrl.trim());

  const rozetMetni = onayliMi
    ? '✓ Patron Onaylı'
    : reddedildiMi
    ? '✕ Reddedildi'
    : bilgiVarMi || onayDurumu === 'beklemede' || onayDurumu === 'onay_bekliyor'
    ? '⏳ Patron Onayı Bekleniyor'
    : 'Eksik Belge';

  const rozetSinifi = onayliMi
    ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700'
    : reddedildiMi
    ? 'bg-rose-950/80 text-rose-300 border-rose-700'
    : bilgiVarMi
    ? 'bg-sky-950/80 text-sky-300 border-sky-700'
    : 'bg-amber-950/80 text-amber-300 border-amber-700';

  return (
    <div className="p-5 rounded-2xl bg-[#180A1F] border border-[#3E1646] space-y-4 shadow-lg flex flex-col justify-between">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 border-b border-purple-950 pb-3 flex-wrap">
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-amber-400 shrink-0" />
            <h4 className="font-bold text-white text-xs sm:text-sm">{baslik}</h4>
          </div>
          <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${rozetSinifi}`}>
            {rozetMetni}
          </span>
        </div>

        {reddedildiMi && (
          <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-[11px] text-rose-200 flex items-start gap-2 leading-relaxed">
            <Info className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>
              {redSebebi
                ? `Belgeniz reddedildi: ${redSebebi}`
                : 'Belgeniz reddedildi. Lütfen güncel belge fotoğrafını yükleyiniz.'}
            </span>
          </div>
        )}

        <div className="text-[11px] text-gray-300 bg-purple-950/30 p-2.5 rounded-xl border border-purple-900/40 leading-relaxed">
          <p className="font-semibold text-[#DDAF53]">{kanun}</p>
          <p className="mt-1 text-gray-400">{nasilAlinir}</p>
          <a
            href={eDevletLink}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 text-amber-300 hover:text-white flex items-center gap-1 font-bold underline cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>{linkMetni}</span>
          </a>
        </div>

        <div className="space-y-2 pt-1">
          <div>
            <label className="block text-[11px] font-semibold text-gray-300 mb-1">
              {numaraEtiketi}
            </label>
            <input
              type="text"
              value={belgeNo}
              onChange={(e) => onBelgeNoDegistir(e.target.value)}
              placeholder={numaraPlaceholder}
              className="w-full bg-[#240C28] border border-purple-800/50 rounded-xl px-3 py-2 text-xs text-white font-mono focus:outline-none focus:border-amber-400"
            />
          </div>

          <BelgeGorselYuklemeKutusu
            etiket={gorselEtiketi}
            gorselUrl={gorselUrl}
            onGorselDegistir={onGorselDegistir}
            onHata={onHata}
          />
        </div>
      </div>

      <div className="pt-2 text-[10px] text-gray-400 flex items-center gap-1.5">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        <span>{altNot}</span>
      </div>
    </div>
  );
};
