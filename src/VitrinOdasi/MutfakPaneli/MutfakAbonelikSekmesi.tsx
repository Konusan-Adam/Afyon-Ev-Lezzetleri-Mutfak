import React, { useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  CreditCard,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { AbonelikYonetimiSonucu } from '@/src/MalzemeCekmeceleri/Mutfak/useMutfakAbonelikleri';
import { AbonelikProgramKarti } from './AbonelikProgramKarti';
import { AbonelikUretimTakvimi } from './AbonelikUretimTakvimi';

type AbonelikAltSekme = 'onay_bekleyenler' | 'odeme_bekleyenler' | 'aktif_takvim';

interface MutfakAbonelikSekmesiProps {
  yonetim: AbonelikYonetimiSonucu;
}

export const MutfakAbonelikSekmesi: React.FC<MutfakAbonelikSekmesiProps> = ({ yonetim }) => {
  const {
    modulAktifMi,
    modulKapatmaMesaji,
    onayBekleyenler,
    odemeBekleyenler,
    aktifProgramlar,
    uretimTakvimi,
    yukleniyor,
    yenileniyor,
    islemdekiProgramId,
    hataMesaji,
    listeyiYenile,
    programOnayla,
    programReddet,
  } = yonetim;

  const [altSekme, setAltSekme] = useState<AbonelikAltSekme>('onay_bekleyenler');
  const [aksiyonMesaji, setAksiyonMesaji] = useState<string | null>(null);

  const handleOnayla = async (programId: string, mutfakNotu?: string) => {
    setAksiyonMesaji(null);
    const sonuc = await programOnayla(programId, mutfakNotu);
    if (sonuc.basarili) {
      setAksiyonMesaji('Abonelik programı onaylandı ve müşterinin PayTR ödemesine açıldı.');
      setAltSekme('odeme_bekleyenler');
    }
    return sonuc;
  };

  const handleReddet = async (programId: string, redGerekcesi: string) => {
    setAksiyonMesaji(null);
    const sonuc = await programReddet(programId, redGerekcesi);
    if (sonuc.basarili) {
      setAksiyonMesaji('Abonelik talebi gerekçesiyle birlikte reddedildi.');
    }
    return sonuc;
  };

  return (
    <section className="space-y-4">
      {/* Modül Yönetim Tarafından Kapatıldıysa Uyarı Şeridi (Aktif Takvim Görünmeye Devam Eder) */}
      {!modulAktifMi && (
        <div
          role="alert"
          className="p-4 rounded-2xl bg-rose-950/70 border border-rose-500/60 flex items-start gap-3 text-rose-100 shadow-md"
        >
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-0.5 text-xs">
            <p className="font-black text-white">
              {modulKapatmaMesaji ||
                'Yemek Aboneliği modülü yönetim tarafından geçici olarak kapatıldı'}
            </p>
            <p className="text-rose-200/85">
              Yeni abonelik alımları duraklatılmış olsa da mevcut aktif programlarınızın günlük
              üretim takvimini aşağıdan takip edebilirsiniz.
            </p>
          </div>
        </div>
      )}

      {/* Üst Başlık ve Yenileme Çubuğu */}
      <div className="bg-[#180A1F] border border-amber-500/30 rounded-2xl p-4 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-400/40 text-amber-300 flex items-center justify-center shrink-0">
            <CalendarClock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-black text-white">
              Gelen Yemek Abonelikleri &amp; Günlük Öğün Takvimi
            </h2>
            <p className="text-[11px] text-purple-300/80">
              Düzenli haftalık/aylık yemek programlarını onaylayın ve günlük üretim planınızı görün.
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={yenileniyor}
          onClick={() => void listeyiYenile()}
          className="px-3.5 py-2 rounded-xl bg-[#271033] hover:bg-[#351646] border border-purple-700/60 text-purple-100 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${yenileniyor ? 'animate-spin' : ''}`} />
          <span>Yenile</span>
        </button>
      </div>

      {/* 3 Görünümlü Alt Sekme Çubuğu */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1.5 rounded-2xl bg-[#180A1F] border border-purple-900/60">
        <button
          type="button"
          onClick={() => setAltSekme('onay_bekleyenler')}
          className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
            altSekme === 'onay_bekleyenler'
              ? 'bg-[#6D237A] text-white shadow'
              : 'text-gray-300 hover:text-white'
          }`}
        >
          <Clock className="w-4 h-4 text-amber-400" />
          <span>Onay Bekleyenler ({onayBekleyenler.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setAltSekme('odeme_bekleyenler')}
          className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
            altSekme === 'odeme_bekleyenler'
              ? 'bg-[#6D237A] text-white shadow'
              : 'text-gray-300 hover:text-white'
          }`}
        >
          <CreditCard className="w-4 h-4 text-indigo-300" />
          <span>Ödeme Bekleyenler ({odemeBekleyenler.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setAltSekme('aktif_takvim')}
          className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
            altSekme === 'aktif_takvim'
              ? 'bg-[#6D237A] text-white shadow'
              : 'text-gray-300 hover:text-white'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>Aktif &amp; Üretim Takvimi ({aktifProgramlar.length})</span>
        </button>
      </div>

      {aksiyonMesaji && (
        <div className="p-3 rounded-xl bg-emerald-950/70 border border-emerald-500/50 text-emerald-200 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{aksiyonMesaji}</span>
        </div>
      )}

      {hataMesaji && (
        <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/50 text-rose-200 text-xs font-semibold">
          {hataMesaji}
        </div>
      )}

      {yukleniyor ? (
        <div className="py-12 text-center text-purple-200 text-xs bg-[#180A1F] rounded-2xl border border-purple-900/40 flex flex-col items-center gap-2">
          <Loader2 className="w-6 h-6 animate-spin text-amber-400" />
          <span>Abonelik programları yükleniyor...</span>
        </div>
      ) : altSekme === 'onay_bekleyenler' ? (
        onayBekleyenler.length === 0 ? (
          <div className="py-12 text-center text-gray-400 text-xs bg-[#180A1F] rounded-2xl border border-purple-900/40">
            <Clock className="w-8 h-8 mx-auto mb-2 text-amber-400 opacity-50" />
            <p>Şu an mutfak onayı bekleyen yeni yemek aboneliği yok.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {onayBekleyenler.map((program) => (
              <AbonelikProgramKarti
                key={program.id}
                program={program}
                islemYapiliyorMu={islemdekiProgramId === program.id}
                onOnayla={handleOnayla}
                onReddet={handleReddet}
              />
            ))}
          </div>
        )
      ) : altSekme === 'odeme_bekleyenler' ? (
        odemeBekleyenler.length === 0 ? (
          <div className="py-12 text-center text-gray-400 text-xs bg-[#180A1F] rounded-2xl border border-purple-900/40">
            <CreditCard className="w-8 h-8 mx-auto mb-2 text-indigo-400 opacity-50" />
            <p>Şu an müşteri ödemesi bekleyen abonelik programı bulunmuyor.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {odemeBekleyenler.map((program) => (
              <AbonelikProgramKarti
                key={program.id}
                program={program}
                islemYapiliyorMu={false}
              />
            ))}
          </div>
        )
      ) : (
        <div className="space-y-5">
          <div className="space-y-2">
            <h3 className="text-xs font-black text-amber-300 uppercase tracking-wider px-1">
              Saat Sırasıyla Günlük Üretim Takvimi
            </h3>
            <AbonelikUretimTakvimi gunler={uretimTakvimi} />
          </div>

          {aktifProgramlar.length > 0 && (
            <div className="space-y-3 pt-2 border-t border-purple-900/50">
              <h3 className="text-xs font-black text-purple-200 uppercase tracking-wider px-1">
                Aktif Abonelik Programları ({aktifProgramlar.length})
              </h3>
              {aktifProgramlar.map((program) => (
                <AbonelikProgramKarti
                  key={program.id}
                  program={program}
                  islemYapiliyorMu={false}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
