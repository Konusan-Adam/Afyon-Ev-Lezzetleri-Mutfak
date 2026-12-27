import React, { useState } from 'react';
import { Info, Loader2, Save, X } from 'lucide-react';
import {
  KuponIndirimTipi,
  MutfakKuponKayitIstegi,
  MutfakKuponu,
} from '@/src/MalzemeCekmeceleri/Mutfak/mutfakKuponServisi';

interface MutfakKuponFormuProps {
  mutfakId: string;
  duzenlenecekKupon?: MutfakKuponu | null;
  kaydediliyor: boolean;
  onKaydet: (istek: MutfakKuponKayitIstegi) => Promise<{ basarili: boolean; mesaj?: string }>;
  onIptal: () => void;
}

export const MutfakKuponFormu: React.FC<MutfakKuponFormuProps> = ({
  mutfakId,
  duzenlenecekKupon,
  kaydediliyor,
  onKaydet,
  onIptal,
}) => {
  const [kod, setKod] = useState(duzenlenecekKupon?.kod || '');
  const [baslik, setBaslik] = useState(duzenlenecekKupon?.baslik || '');
  const [indirimTipi, setIndirimTipi] = useState<KuponIndirimTipi>(
    duzenlenecekKupon?.indirimTipi || 'yuzde'
  );
  const [indirimOrani, setIndirimOrani] = useState(
    duzenlenecekKupon ? String(duzenlenecekKupon.indirimOrani) : '15'
  );
  const [minSepetTutari, setMinSepetTutari] = useState(
    duzenlenecekKupon ? String(duzenlenecekKupon.minSepetTutari) : '250'
  );
  const [maksimumIndirim, setMaksimumIndirim] = useState(
    duzenlenecekKupon ? String(duzenlenecekKupon.maksimumIndirim) : '100'
  );
  const [tekKullanimlikMi, setTekKullanimlikMi] = useState(
    duzenlenecekKupon?.tekKullanimlikMi ?? true
  );
  const [formHatasi, setFormHatasi] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormHatasi(null);

    const temizKod = kod.trim().toUpperCase().replace(/\s+/g, '');
    const sayiOran = Number(indirimOrani);
    const sayiMinSepet = Number(minSepetTutari || 0);
    const sayiMaxIndirim = Number(maksimumIndirim || 0);

    if (temizKod.length < 3) {
      setFormHatasi('Kupon kodu en az 3 karakter olmalıdır (boşluksuz).');
      return;
    }
    if (!baslik.trim()) {
      setFormHatasi('Lütfen kupon başlığını giriniz.');
      return;
    }
    if (!Number.isFinite(sayiOran) || sayiOran <= 0) {
      setFormHatasi('İndirim değeri 0’dan büyük olmalıdır.');
      return;
    }
    if (indirimTipi === 'yuzde' && sayiOran > 75) {
      setFormHatasi('Yüzde indirim oranı en fazla %75 olabilir.');
      return;
    }
    if (Number.isNaN(sayiMinSepet) || sayiMinSepet < 0) {
      setFormHatasi('Minimum sepet tutarı negatif olamaz.');
      return;
    }
    if (Number.isNaN(sayiMaxIndirim) || sayiMaxIndirim < 0) {
      setFormHatasi('Maksimum indirim tutarı negatif olamaz.');
      return;
    }

    const sonuc = await onKaydet({
      id: duzenlenecekKupon?.id,
      mutfak_id: mutfakId,
      kod: temizKod,
      baslik: baslik.trim(),
      indirimTipi,
      indirimOrani: sayiOran,
      minSepetTutari: sayiMinSepet,
      maksimumIndirim: sayiMaxIndirim,
      tekKullanimlikMi,
    });

    if (!sonuc.basarili) {
      setFormHatasi(sonuc.mesaj || 'Kupon kaydedilemedi.');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl bg-[#120518] border border-amber-500/40 p-4 space-y-3.5"
    >
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-xs font-black text-amber-300 uppercase tracking-wide">
          {duzenlenecekKupon ? 'Kupon Talebini Düzenle' : 'Yeni Kupon Talebi Oluştur'}
        </h4>
        <button
          type="button"
          onClick={onIptal}
          aria-label="Formu kapat"
          className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-purple-900/50 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-2 text-[11px] text-amber-100 leading-relaxed">
        <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <span>
          Kayıt veya düzenleme sonrası kupon otomatik olarak <strong>Onay Bekliyor</strong> ve{' '}
          <strong>pasif</strong> durumunda Patron onayına gönderilir.
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="block space-y-1">
          <span className="text-[11px] font-bold text-purple-200">Kupon Kodu</span>
          <input
            type="text"
            value={kod}
            onChange={(e) => setKod(e.target.value.toUpperCase().replace(/\s+/g, ''))}
            placeholder="Örn: MANTI20"
            maxLength={32}
            className="w-full px-3 py-2.5 rounded-xl bg-[#1E0C27] border border-purple-700/60 text-white text-xs font-mono font-bold tracking-wider placeholder:text-purple-400/50 focus:outline-none focus:border-amber-400"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-[11px] font-bold text-purple-200">Kupon Başlığı</span>
          <input
            type="text"
            value={baslik}
            onChange={(e) => setBaslik(e.target.value)}
            placeholder="Örn: İlk Siparişe Özel İndirim"
            maxLength={80}
            className="w-full px-3 py-2.5 rounded-xl bg-[#1E0C27] border border-purple-700/60 text-white text-xs placeholder:text-purple-400/50 focus:outline-none focus:border-amber-400"
          />
        </label>
      </div>

      <div className="space-y-1.5">
        <span className="text-[11px] font-bold text-purple-200 block">İndirim Tipi</span>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              setIndirimTipi('yuzde');
              if (Number(indirimOrani) > 75) setIndirimOrani('75');
            }}
            className={`py-2 px-3 rounded-xl text-xs font-extrabold border cursor-pointer transition-all ${
              indirimTipi === 'yuzde'
                ? 'bg-[#6D237A] border-amber-400 text-white'
                : 'bg-[#1E0C27] border-purple-800/60 text-purple-200 hover:text-white'
            }`}
          >
            Yüzde (%) — Maks. %75
          </button>
          <button
            type="button"
            onClick={() => setIndirimTipi('tutar')}
            className={`py-2 px-3 rounded-xl text-xs font-extrabold border cursor-pointer transition-all ${
              indirimTipi === 'tutar'
                ? 'bg-[#6D237A] border-amber-400 text-white'
                : 'bg-[#1E0C27] border-purple-800/60 text-purple-200 hover:text-white'
            }`}
          >
            Sabit Tutar (₺)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <label className="block space-y-1">
          <span className="text-[11px] font-bold text-purple-200">
            {indirimTipi === 'yuzde' ? 'İndirim Oranı (%)' : 'İndirim Tutarı (₺)'}
          </span>
          <input
            type="number"
            min="1"
            max={indirimTipi === 'yuzde' ? '75' : undefined}
            step="any"
            value={indirimOrani}
            onChange={(e) => setIndirimOrani(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#1E0C27] border border-purple-700/60 text-white text-xs font-bold tabular-nums focus:outline-none focus:border-amber-400"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-[11px] font-bold text-purple-200">Min. Sepet Tutarı (₺)</span>
          <input
            type="number"
            min="0"
            step="any"
            value={minSepetTutari}
            onChange={(e) => setMinSepetTutari(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#1E0C27] border border-purple-700/60 text-white text-xs font-bold tabular-nums focus:outline-none focus:border-amber-400"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-[11px] font-bold text-purple-200">Maks. İndirim (₺)</span>
          <input
            type="number"
            min="0"
            step="any"
            value={maksimumIndirim}
            onChange={(e) => setMaksimumIndirim(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-[#1E0C27] border border-purple-700/60 text-white text-xs font-bold tabular-nums focus:outline-none focus:border-amber-400"
          />
        </label>
      </div>

      <label className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#1E0C27] border border-purple-800/60 cursor-pointer">
        <input
          type="checkbox"
          checked={tekKullanimlikMi}
          onChange={(e) => setTekKullanimlikMi(e.target.checked)}
          className="w-4 h-4 accent-amber-400 rounded cursor-pointer"
        />
        <span className="text-xs font-bold text-purple-100">
          Müşteri başına tek kullanımlık olsun
        </span>
      </label>

      {formHatasi && (
        <div className="p-2.5 rounded-xl bg-rose-950/70 border border-rose-500/50 text-rose-200 text-xs font-semibold">
          {formHatasi}
        </div>
      )}

      <div className="flex items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onIptal}
          disabled={kaydediliyor}
          className="px-4 py-2.5 rounded-xl bg-[#1E0C27] border border-purple-700/60 text-purple-200 text-xs font-bold cursor-pointer disabled:opacity-50"
        >
          Vazgeç
        </button>
        <button
          type="submit"
          disabled={kaydediliyor}
          className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-purple-950 text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all disabled:opacity-60"
        >
          {kaydediliyor ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          <span>{duzenlenecekKupon ? 'Güncelle ve Onaya Gönder' : 'Patron Onayına Gönder'}</span>
        </button>
      </div>
    </form>
  );
};
