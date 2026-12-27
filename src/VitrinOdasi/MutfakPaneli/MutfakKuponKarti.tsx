import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Edit3,
  Loader2,
  PauseCircle,
  PlayCircle,
  Ticket,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  MutfakKuponu,
  kuponOnayliMi,
} from '@/src/MalzemeCekmeceleri/Mutfak/mutfakKuponServisi';

interface MutfakKuponKartiProps {
  kupon: MutfakKuponu;
  islemYapiliyorMu: boolean;
  onDuzenle: (kupon: MutfakKuponu) => void;
  onDurumDegistir: (kupon: MutfakKuponu, aktif: boolean) => void;
  onSil: (kupon: MutfakKuponu) => void;
}

export const MutfakKuponKarti: React.FC<MutfakKuponKartiProps> = ({
  kupon,
  islemYapiliyorMu,
  onDuzenle,
  onDurumDegistir,
  onSil,
}) => {
  const [silOnayiAcik, setSilOnayiAcik] = useState(false);
  const onayli = kuponOnayliMi(kupon);
  const reddedildi = kupon.onay_durumu === 'reddedildi';

  const indirimMetni =
    kupon.indirimTipi === 'yuzde'
      ? `%${kupon.indirimOrani}`
      : `${kupon.indirimOrani.toLocaleString('tr-TR')} ₺`;

  return (
    <div className="rounded-2xl bg-[#120518] border border-purple-900/70 p-3.5 space-y-3">
      <div className="flex items-start justify-between gap-2.5 flex-wrap">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-400/40 text-amber-300 font-mono text-xs font-black tracking-wider">
              <Ticket className="w-3.5 h-3.5" />
              {kupon.kod}
            </span>
            <span className="text-xs font-black text-white bg-[#6D237A]/80 px-2 py-0.5 rounded-lg">
              {indirimMetni} İndirim
            </span>
          </div>
          <h4 className="text-sm font-bold text-white leading-snug">{kupon.baslik}</h4>
        </div>

        {/* Onay / Aktiflik Rozeti */}
        {reddedildi ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-950 border border-rose-500/60 text-rose-200 text-[10px] font-black shrink-0">
            <XCircle className="w-3.5 h-3.5 text-rose-400" />
            Reddedildi
          </span>
        ) : !onayli ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-950 border border-amber-500/60 text-amber-200 text-[10px] font-black shrink-0">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            Admin Onayı Bekliyor
          </span>
        ) : kupon.aktif ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-950 border border-emerald-500/60 text-emerald-200 text-[10px] font-black shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            Yayında (Aktif)
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-950 border border-purple-500/60 text-purple-200 text-[10px] font-black shrink-0">
            <PauseCircle className="w-3.5 h-3.5 text-purple-300" />
            Onaylı • Durduruldu
          </span>
        )}
      </div>

      {/* Koşul Özeti */}
      <div className="flex items-center gap-2 flex-wrap text-[11px] text-purple-200/90">
        <span className="px-2 py-0.5 rounded-lg bg-[#1E0C27] border border-purple-800/60 tabular-nums">
          Min. Sepet: <strong>{kupon.minSepetTutari.toLocaleString('tr-TR')} ₺</strong>
        </span>
        {kupon.maksimumIndirim > 0 && (
          <span className="px-2 py-0.5 rounded-lg bg-[#1E0C27] border border-purple-800/60 tabular-nums">
            Maks. İndirim: <strong>{kupon.maksimumIndirim.toLocaleString('tr-TR')} ₺</strong>
          </span>
        )}
        <span className="px-2 py-0.5 rounded-lg bg-[#1E0C27] border border-purple-800/60">
          {kupon.tekKullanimlikMi ? 'Tek Kullanımlık' : 'Çoklu Kullanım'}
        </span>
        {kupon.kullanim_sayisi !== undefined && (
          <span className="px-2 py-0.5 rounded-lg bg-[#1E0C27] border border-purple-800/60 tabular-nums">
            Kullanım: <strong>{kupon.kullanim_sayisi}</strong>
          </span>
        )}
      </div>

      {kupon.admin_notu && (
        <div
          className={`p-2.5 rounded-xl text-[11px] border ${
            reddedildi
              ? 'bg-rose-950/50 border-rose-500/40 text-rose-200'
              : 'bg-purple-950/50 border-purple-700/40 text-purple-100'
          }`}
        >
          <strong>Patron Notu:</strong> {kupon.admin_notu}
        </div>
      )}

      {/* Aksiyonlar */}
      {!silOnayiAcik ? (
        <div className="flex items-center justify-between gap-2 flex-wrap pt-1 border-t border-purple-900/40">
          <div className="flex items-center gap-2 flex-wrap">
            {onayli ? (
              <button
                type="button"
                disabled={islemYapiliyorMu}
                onClick={() => onDurumDegistir(kupon, !kupon.aktif)}
                className={`px-3 py-2 rounded-xl text-[11px] font-black flex items-center gap-1.5 cursor-pointer transition-all disabled:opacity-50 ${
                  kupon.aktif
                    ? 'bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/50 text-amber-200'
                    : 'bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-200'
                }`}
              >
                {islemYapiliyorMu ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : kupon.aktif ? (
                  <PauseCircle className="w-3.5 h-3.5" />
                ) : (
                  <PlayCircle className="w-3.5 h-3.5" />
                )}
                <span>{kupon.aktif ? 'Durdur' : 'Başlat'}</span>
              </button>
            ) : (
              <span className="text-[10.5px] font-semibold text-purple-300/75 px-2 py-1 rounded-lg bg-[#1E0C27] border border-purple-800/40">
                Onaylanmadan başlatılamaz
              </span>
            )}

            <button
              type="button"
              disabled={islemYapiliyorMu}
              onClick={() => onDuzenle(kupon)}
              className="px-3 py-2 rounded-xl bg-[#1E0C27] hover:bg-[#2C1239] border border-purple-700/60 text-purple-100 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Edit3 className="w-3.5 h-3.5 text-amber-400" />
              <span>Düzenle</span>
            </button>
          </div>

          <button
            type="button"
            disabled={islemYapiliyorMu}
            onClick={() => setSilOnayiAcik(true)}
            className="px-3 py-2 rounded-xl bg-rose-950/50 hover:bg-rose-950/80 border border-rose-700/50 text-rose-300 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Sil</span>
          </button>
        </div>
      ) : (
        <div className="p-2.5 rounded-xl bg-rose-950/60 border border-rose-500/50 flex items-center justify-between gap-2 flex-wrap">
          <span className="text-[11px] font-bold text-rose-100">
            <strong>{kupon.kod}</strong> kuponu silinsin mi?
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSilOnayiAcik(false)}
              className="px-2.5 py-1.5 rounded-lg bg-[#180A1F] border border-purple-700/60 text-purple-200 text-[11px] font-bold cursor-pointer"
            >
              Vazgeç
            </button>
            <button
              type="button"
              disabled={islemYapiliyorMu}
              onClick={() => {
                setSilOnayiAcik(false);
                onSil(kupon);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-black cursor-pointer disabled:opacity-50"
            >
              Evet, Sil
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
