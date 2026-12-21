import React, { useState } from 'react';
import { KaloriBesinDegeri, YasalAlerjenKodu } from '@/src/MalzemeCekmeceleri/TarifVeBesin/tipler';
import { tarifVeBesinAnalizEt } from '@/src/MalzemeCekmeceleri/TarifVeBesin/tarifBesinOrkestratoru';
import { AlerjenSecimKutusu } from './AlerjenSecimKutusu';
import { KaloriGostergeKutusu } from './KaloriGostergeKutusu';
import { Sparkles, Utensils, BookOpen, CheckCircle } from 'lucide-react';

interface TarifVeBesinFormBolumuProps {
  tarif: string;
  onTarifDegisti: (yeniTarif: string) => void;
  malzemeler: string;
  onMalzemelerDegisti: (yeniMalzemeler: string) => void;
  alerjenler: Array<YasalAlerjenKodu | string>;
  onAlerjenlerDegisti: (yeniAlerjenler: any[]) => void;
  kaloriBilgisi: KaloriBesinDegeri;
  onKaloriBilgisiDegisti: (yeniKalori: KaloriBesinDegeri) => void;
}

export const TarifVeBesinFormBolumu: React.FC<TarifVeBesinFormBolumuProps> = ({
  tarif,
  onTarifDegisti,
  malzemeler,
  onMalzemelerDegisti,
  alerjenler,
  onAlerjenlerDegisti,
  kaloriBilgisi,
  onKaloriBilgisiDegisti,
}) => {
  const [porsiyonSayisi, setPorsiyonSayisi] = useState<number>(4);
  const [sonOtomatikBildirim, setSonOtomatikBildirim] = useState<string | null>(null);

  const otomatikHesapla = () => {
    if (!malzemeler.trim() && !tarif.trim()) {
      setSonOtomatikBildirim('Lütfen önce malzeme listesini veya tarif metnini yazınız.');
      return;
    }

    const sonuc = tarifVeBesinAnalizEt(tarif, malzemeler, porsiyonSayisi);
    onAlerjenlerDegisti(sonuc.tespitEdilenAlerjenler);
    onKaloriBilgisiDegisti(sonuc.kaloriBilgisi);

    setSonOtomatikBildirim(
      `✓ ${sonuc.tespitEdilenAlerjenler.length} Alerjen ve ${sonuc.kaloriBilgisi.kalori} kcal otomatik hesaplandı!`
    );
    setTimeout(() => setSonOtomatikBildirim(null), 4500);
  };

  return (
    <div className="bg-[#180A1F] border border-purple-900/60 rounded-2xl p-4 space-y-4">
      {/* Başlık ve Sihirli Buton */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <Utensils className="w-4 h-4 text-amber-400" />
            <span>Tarif, Malzemeler &amp; Yasal Alerjen / Kalori Tablosu</span>
          </h3>
          <p className="text-[11px] text-purple-300">
            Malzemelerinizi girin; sistem alerjen ve kalori hesabını anında çıkarsın.
          </p>
        </div>
        <button
          type="button"
          onClick={otomatikHesapla}
          className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-black text-xs flex items-center gap-1.5 shadow-md shadow-amber-950/40 cursor-pointer transition-all shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5 fill-stone-950" />
          <span>Otomatik Alerjen &amp; Kalori Çıkar</span>
        </button>
      </div>

      {sonOtomatikBildirim && (
        <div className="text-xs font-bold text-amber-300 bg-amber-950/40 border border-amber-500/50 rounded-xl px-3 py-2 flex items-center gap-2 animate-fadeIn">
          <CheckCircle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>{sonOtomatikBildirim}</span>
        </div>
      )}

      {/* Malzemeler ve Porsiyon */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-gray-300 font-semibold text-xs">
            Malzeme Listesi (Virgül veya Alt Alta Yazınız)
          </label>
          <div className="flex items-center gap-1 text-[11px] text-purple-300">
            <span>Tarif Kaç Kişilik:</span>
            <input
              type="number"
              min="1"
              max="50"
              value={porsiyonSayisi}
              onChange={(e) => setPorsiyonSayisi(Math.max(1, parseInt(e.target.value, 10) || 1))}
              className="w-12 bg-[#130713] border border-purple-800 text-center rounded-lg text-white font-bold py-0.5 outline-none focus:border-amber-400"
            />
          </div>
        </div>
        <textarea
          rows={3}
          value={malzemeler}
          onChange={(e) => onMalzemelerDegisti(e.target.value)}
          placeholder="Örn: Köy unu, yerli haşhaş, yeşil mercimek, tereyağı"
          className="w-full bg-[#130713] border border-purple-900/60 rounded-xl p-2.5 text-white placeholder-gray-500 focus:border-amber-400 outline-none text-xs"
        />
      </div>

      {/* Anne Usulü Hazırlanış Tarifi */}
      <div className="space-y-1.5">
        <label className="text-gray-300 font-semibold text-xs flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5 text-purple-400" />
          <span>Ev Usulü Pişirme &amp; Hazırlanış Tarifi (Müşteriye Gösterilir)</span>
        </label>
        <textarea
          rows={2}
          value={tarif}
          onChange={(e) => onTarifDegisti(e.target.value)}
          placeholder="Örn: Hakiki köy tereyağında kavrulan un, süt ile kısık ateşte kıvam alana kadar pişirilir..."
          className="w-full bg-[#130713] border border-purple-900/60 rounded-xl p-2.5 text-white placeholder-gray-500 focus:border-amber-400 outline-none text-xs"
        />
      </div>

      {/* Alerjen Seçim Rozetleri */}
      <AlerjenSecimKutusu
        seciliAlerjenler={alerjenler as YasalAlerjenKodu[]}
        onAlerjenDegisti={onAlerjenlerDegisti}
      />

      {/* Kalori & Makro Tablosu */}
      <KaloriGostergeKutusu
        degerler={kaloriBilgisi}
        onDegerDegisti={onKaloriBilgisiDegisti}
      />
    </div>
  );
};
