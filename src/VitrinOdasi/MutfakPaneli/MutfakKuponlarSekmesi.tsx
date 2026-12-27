import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Plus, RefreshCw, Ticket } from 'lucide-react';
import {
  MutfakKuponKayitIstegi,
  MutfakKuponu,
  mutfakKuponlariniGetir,
  mutfakKuponuDurumGuncelle,
  mutfakKuponuKaydet,
  mutfakKuponuSil,
} from '@/src/MalzemeCekmeceleri/Mutfak/mutfakKuponServisi';
import { MutfakKuponFormu } from './MutfakKuponFormu';
import { MutfakKuponKarti } from './MutfakKuponKarti';

interface MutfakKuponlarSekmesiProps {
  mutfakId: string;
}

export const MutfakKuponlarSekmesi: React.FC<MutfakKuponlarSekmesiProps> = ({ mutfakId }) => {
  const [kuponlar, setKuponlar] = useState<MutfakKuponu[]>([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [yenileniyor, setYenileniyor] = useState(false);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [islemdekiId, setIslemdekiId] = useState<string | null>(null);
  const [formAcik, setFormAcik] = useState(false);
  const [duzenlenecekKupon, setDuzenlenecekKupon] = useState<MutfakKuponu | null>(null);
  const [bilgiMesaji, setBilgiMesaji] = useState<string | null>(null);
  const [hataMesaji, setHataMesaji] = useState<string | null>(null);

  const listeyiYenile = useCallback(
    async (sessiz = false) => {
      if (!mutfakId) {
        setYukleniyor(false);
        return;
      }
      if (!sessiz) setYenileniyor(true);
      const sonuc = await mutfakKuponlariniGetir(mutfakId);
      if (sonuc.basarili) {
        setKuponlar(sonuc.kuponlar);
        setHataMesaji(null);
      } else {
        setHataMesaji(sonuc.hata || 'Kuponlar alınamadı.');
      }
      setYukleniyor(false);
      setYenileniyor(false);
    },
    [mutfakId]
  );

  useEffect(() => {
    void listeyiYenile(true);
  }, [listeyiYenile]);

  const handleKaydet = async (istek: MutfakKuponKayitIstegi) => {
    setKaydediliyor(true);
    setBilgiMesaji(null);
    setHataMesaji(null);
    const sonuc = await mutfakKuponuKaydet(istek);
    setKaydediliyor(false);
    if (sonuc.basarili) {
      setBilgiMesaji(
        sonuc.mesaj || 'Kupon talebi Patron onayına gönderildi. Onaylanana kadar pasif kalacaktır.'
      );
      setFormAcik(false);
      setDuzenlenecekKupon(null);
      await listeyiYenile(true);
    }
    return sonuc;
  };

  const handleDurumDegistir = async (kupon: MutfakKuponu, aktif: boolean) => {
    setIslemdekiId(kupon.id);
    setBilgiMesaji(null);
    setHataMesaji(null);
    const sonuc = await mutfakKuponuDurumGuncelle({ kupon, aktif });
    setIslemdekiId(null);
    if (sonuc.basarili) {
      setBilgiMesaji(sonuc.mesaj || 'Kupon durumu güncellendi.');
      await listeyiYenile(true);
    } else {
      setHataMesaji(sonuc.mesaj || 'Kupon durumu güncellenemedi.');
    }
  };

  const handleSil = async (kupon: MutfakKuponu) => {
    setIslemdekiId(kupon.id);
    setBilgiMesaji(null);
    setHataMesaji(null);
    const sonuc = await mutfakKuponuSil({ id: kupon.id, mutfak_id: mutfakId });
    setIslemdekiId(null);
    if (sonuc.basarili) {
      setBilgiMesaji(sonuc.mesaj || 'Kupon silindi.');
      await listeyiYenile(true);
    } else {
      setHataMesaji(sonuc.mesaj || 'Kupon silinemedi.');
    }
  };

  return (
    <div className="space-y-3.5">
      {/* Üst Aksiyon Çubuğu */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <button
          type="button"
          onClick={() => {
            setDuzenlenecekKupon(null);
            setFormAcik(true);
            setBilgiMesaji(null);
            setHataMesaji(null);
          }}
          className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-purple-950 text-xs font-black flex items-center gap-1.5 cursor-pointer transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Yeni Kupon Talebi</span>
        </button>

        <button
          type="button"
          disabled={yenileniyor}
          onClick={() => void listeyiYenile(false)}
          className="px-3 py-2 rounded-xl bg-[#271033] hover:bg-[#351646] border border-purple-700/60 text-purple-100 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${yenileniyor ? 'animate-spin' : ''}`} />
          <span>Yenile</span>
        </button>
      </div>

      {bilgiMesaji && (
        <div className="p-2.5 rounded-xl bg-emerald-950/70 border border-emerald-500/50 text-emerald-200 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{bilgiMesaji}</span>
        </div>
      )}

      {hataMesaji && (
        <div className="p-2.5 rounded-xl bg-rose-950/70 border border-rose-500/50 text-rose-200 text-xs font-semibold">
          {hataMesaji}
        </div>
      )}

      {formAcik && (
        <MutfakKuponFormu
          key={duzenlenecekKupon?.id || 'yeni'}
          mutfakId={mutfakId}
          duzenlenecekKupon={duzenlenecekKupon}
          kaydediliyor={kaydediliyor}
          onKaydet={handleKaydet}
          onIptal={() => {
            setFormAcik(false);
            setDuzenlenecekKupon(null);
          }}
        />
      )}

      {yukleniyor ? (
        <div className="py-8 text-center text-purple-200 text-xs flex flex-col items-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-amber-400" />
          <span>Kuponlarınız yükleniyor...</span>
        </div>
      ) : kuponlar.length === 0 ? (
        <div className="py-8 px-4 text-center text-gray-400 text-xs bg-[#120518] rounded-2xl border border-purple-900/50">
          <Ticket className="w-7 h-7 mx-auto mb-2 text-amber-400 opacity-50" />
          <p>Henüz oluşturulmuş bir mutfak kupon talebiniz yok.</p>
          <p className="text-[11px] text-purple-300/70 mt-1">
            Müşterilerinize özel indirim kuponu tanımlamak için yukarıdan talep oluşturabilirsiniz.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {kuponlar.map((kupon) => (
            <MutfakKuponKarti
              key={kupon.id}
              kupon={kupon}
              islemYapiliyorMu={islemdekiId === kupon.id}
              onDuzenle={(k) => {
                setDuzenlenecekKupon(k);
                setFormAcik(true);
                setBilgiMesaji(null);
                setHataMesaji(null);
              }}
              onDurumDegistir={(k, aktif) => {
                void handleDurumDegistir(k, aktif);
              }}
              onSil={(k) => {
                void handleSil(k);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};
