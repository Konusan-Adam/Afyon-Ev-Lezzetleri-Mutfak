import React, { useState, useEffect, useMemo } from 'react';
import { Star, MessageSquare, Send, Utensils, Bike, Sparkles } from 'lucide-react';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import {
  koleksiyonFiltreliCanliDinle,
  belgeKaydet,
} from '@/src/veritabani/FirebaseKoleksiyonServisi';

const M1_ESLESEN_KIMLIKLER = ['m1', 'asci_fatma_01', 'mutfak-fatma-teyze', 'mutfak-1'];

const HAZIR_TESEKKUR_CEVAPLARI = [
  'Afiyet olsun! Güzel yorumunuz için çok teşekkür ederiz, yine bekleriz.',
  'Memnuniyetiniz bizi çok mutlu etti, ellerimize sağlık dileğiniz için teşekkürler!',
  'Değerli geri bildiriminiz için teşekkür ederiz, her zaman taze ve özenle hazırlıyoruz.',
];

function yorumBuMutfagaAitMi(
  kayitMutfakId: string | undefined,
  tumKimlikler: string[]
): boolean {
  if (!kayitMutfakId) return false;
  return tumKimlikler.includes(kayitMutfakId);
}

function gecerliPuanOku(deger: unknown): number | null {
  const sayi = Number(deger);
  if (!Number.isFinite(sayi) || sayi <= 0) return null;
  return Math.min(5, Math.max(1, Math.round(sayi * 10) / 10));
}

function yorumPuaniniCoz(yorum: any): {
  genelPuan: number;
  lezzetPuani: number | null;
  kuryePuani: number | null;
} {
  const lezzetPuani = gecerliPuanOku(yorum.lezzet_puani ?? yorum.lezzetPuani);
  const kuryePuani = gecerliPuanOku(yorum.kurye_puani ?? yorum.kuryePuani);
  const temelPuan = gecerliPuanOku(yorum.puan ?? yorum.yildiz);
  const genelPuan = lezzetPuani ?? temelPuan ?? 5;
  return { genelPuan, lezzetPuani, kuryePuani };
}

interface MutfakYorumlarSekmesiProps {
  mutfakId: string;
  mutfakAdi: string;
  ekMutfakKimlikleri?: string[];
}

export const MutfakYorumlarSekmesi: React.FC<MutfakYorumlarSekmesiProps> = ({
  mutfakId,
  mutfakAdi,
  ekMutfakKimlikleri,
}) => {
  const [yorumlar, setYorumlar] = useState<any[]>([]);
  const [cevapMetinleri, setCevapMetinleri] = useState<{ [id: string]: string }>({});
  const [kaydediliyorId, setKaydediliyorId] = useState<string | null>(null);

  const ekKimlikAnahtari = (ekMutfakKimlikleri || []).filter(Boolean).join('|');
  const tumKimlikler = useMemo(() => {
    const set = new Set<string>(
      [mutfakId, ...(ekKimlikAnahtari ? ekKimlikAnahtari.split('|') : [])].filter(Boolean)
    );
    if (Array.from(set).some((id) => M1_ESLESEN_KIMLIKLER.includes(id))) {
      M1_ESLESEN_KIMLIKLER.forEach((id) => set.add(id));
    }
    return Array.from(set);
  }, [mutfakId, ekKimlikAnahtari]);

  useEffect(() => {
    if (!canliFirebaseAktifMi() || !mutfakId) return;

    const durdur = koleksiyonFiltreliCanliDinle<any>(
      'degerlendirmeler',
      'mutfak_id',
      'in',
      tumKimlikler,
      (tum) => {
        const buMutfak = (tum || [])
          .filter((y) => {
            if (!yorumBuMutfagaAitMi(y.mutfak_id || y.mutfakId, tumKimlikler)) return false;
            if (y.onayli_mi === false || y.onayli_mi === 0) return false;
            if (y.onay_durumu === 'reddedildi') return false;
            return true;
          })
          .sort((a, b) =>
            String(b.tarih || b.olusturma_tarihi || '').localeCompare(
              String(a.tarih || a.olusturma_tarihi || '')
            )
          );
        setYorumlar(buMutfak);
      },
      200
    );

    return () => durdur();
  }, [mutfakId, tumKimlikler]);

  const cevapKaydet = async (yorumId: string, hazirMetin?: string) => {
    const cevap = (hazirMetin ?? cevapMetinleri[yorumId])?.trim();
    if (!cevap) return;

    setKaydediliyorId(yorumId);
    try {
      if (canliFirebaseAktifMi()) {
        await belgeKaydet('degerlendirmeler', yorumId, {
          mutfak_cevabi: cevap,
          cevap_tarihi: new Date().toISOString(),
        });
      }
      setYorumlar((prev) =>
        prev.map((y) => (y.id === yorumId ? { ...y, mutfak_cevabi: cevap } : y))
      );
      setCevapMetinleri((prev) => ({ ...prev, [yorumId]: '' }));
    } finally {
      setKaydediliyorId(null);
    }
  };

  const ozet = useMemo(() => {
    if (yorumlar.length === 0) {
      return { lezzetOrtalama: '5.0', kuryeOrtalama: null as string | null };
    }
    let lezzetToplam = 0;
    let kuryeToplam = 0;
    let kuryeSayisi = 0;

    yorumlar.forEach((y) => {
      const { genelPuan, kuryePuani } = yorumPuaniniCoz(y);
      lezzetToplam += genelPuan;
      if (kuryePuani !== null) {
        kuryeToplam += kuryePuani;
        kuryeSayisi++;
      }
    });

    return {
      lezzetOrtalama: (lezzetToplam / yorumlar.length).toFixed(1),
      kuryeOrtalama: kuryeSayisi > 0 ? (kuryeToplam / kuryeSayisi).toFixed(1) : null,
    };
  }, [yorumlar]);

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Üst Özet Kartı */}
      <div className="bg-[#180A1F] border border-purple-900/60 rounded-2xl p-4 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center shrink-0">
            <Star className="w-6 h-6 fill-amber-400" />
          </div>
          <div>
            <h3 className="text-sm font-black text-white">Müşteri Yorumları &amp; Değerlendirmeler</h3>
            <p className="text-xs text-purple-300 mt-0.5">
              {mutfakAdi} için yapılan lezzet, kurye puanları ve müşteri notları.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-2 bg-[#120516] px-3.5 py-2 rounded-xl border border-amber-500/30">
            <span className="text-amber-400 font-black text-base tabular-nums">
              ★ {ozet.lezzetOrtalama}
            </span>
            <span className="text-xs text-gray-400 tabular-nums">({yorumlar.length} Yorum)</span>
          </div>
          {ozet.kuryeOrtalama && (
            <div className="flex items-center gap-1.5 bg-[#120516] px-3 py-2 rounded-xl border border-cyan-500/30 text-xs">
              <Bike className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-cyan-300 font-black tabular-nums">{ozet.kuryeOrtalama}</span>
            </div>
          )}
        </div>
      </div>

      {/* Yorumlar Listesi */}
      {yorumlar.length === 0 ? (
        <div className="py-12 text-center text-gray-400 text-xs bg-[#180A1F] rounded-2xl border border-purple-900/40">
          <MessageSquare className="w-8 h-8 mx-auto mb-2 text-amber-400 opacity-50" />
          <p>Henüz müşterilerinizden gelen onaylı bir değerlendirme bulunmuyor.</p>
          <p className="text-[11px] text-purple-300/60 mt-1">
            Siparişler teslim edilip değerlendirildikçe yorumlar buraya düşecektir.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {yorumlar.map((yorum) => {
            const { genelPuan, lezzetPuani, kuryePuani } = yorumPuaniniCoz(yorum);
            const musteriAdi = yorum.musteri_adi || yorum.musteriAdi || 'Değerli Müşteri';
            const metin =
              yorum.yorum_metni ||
              yorum.yorumMetni ||
              yorum.yorum ||
              yorum.mesaj ||
              yorum.icerik ||
              '';
            const tarih = yorum.tarih || yorum.olusturma_tarihi;
            const cevap = yorum.mutfak_cevabi || yorum.mutfakCevabi;

            return (
              <div
                key={yorum.id}
                className="p-4 rounded-2xl bg-[#180A1F] border border-purple-900/60 space-y-3"
              >
                <div className="flex items-start justify-between gap-2 flex-wrap">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-xs font-bold text-white">{musteriAdi}</h4>
                      {yorum.siparis_kodu && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-purple-950 text-purple-300 font-mono">
                          #{yorum.siparis_kodu}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1 mt-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < Math.round(genelPuan)
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-gray-600'
                          }`}
                        />
                      ))}
                      <span className="text-[11px] text-gray-400 ml-1">
                        {tarih ? new Date(tarih).toLocaleDateString('tr-TR') : ''}
                      </span>
                    </div>
                  </div>

                  {(lezzetPuani !== null || kuryePuani !== null) && (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {lezzetPuani !== null && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-500/15 border border-amber-400/35 text-amber-300 text-[10px] font-bold tabular-nums">
                          <Utensils className="w-3 h-3" />
                          <span>Lezzet: {lezzetPuani}</span>
                        </span>
                      )}
                      {kuryePuani !== null && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 text-[10px] font-bold tabular-nums">
                          <Bike className="w-3 h-3" />
                          <span>Kurye: {kuryePuani}</span>
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {metin && (
                  <p className="text-xs text-gray-200 leading-relaxed bg-[#130617] p-3 rounded-xl border border-purple-950">
                    &ldquo;{metin}&rdquo;
                  </p>
                )}

                {/* Mutfak Cevabı Varsa veya Cevap Yazma Alanı */}
                {cevap ? (
                  <div className="p-3 rounded-xl bg-purple-950/40 border border-purple-800/50 space-y-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 block">
                      Mutfağınızın Cevabı:
                    </span>
                    <p className="text-xs text-purple-200">{cevap}</p>
                  </div>
                ) : (
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[10px] text-purple-300/75 flex items-center gap-1 mr-1">
                        <Sparkles className="w-3 h-3 text-amber-400" />
                        <span>Hızlı Cevap:</span>
                      </span>
                      {HAZIR_TESEKKUR_CEVAPLARI.map((ornek, idx) => (
                        <button
                          key={idx}
                          type="button"
                          disabled={kaydediliyorId === yorum.id}
                          onClick={() => cevapKaydet(yorum.id, ornek)}
                          className="px-2.5 py-1 rounded-lg bg-purple-950/80 hover:bg-amber-500/20 border border-purple-700/60 hover:border-amber-400/60 text-[10px] text-purple-200 hover:text-amber-200 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          {idx === 0 ? 'Afiyet olsun' : idx === 1 ? 'Teşekkürler' : 'Özenle hazırlıyoruz'}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={cevapMetinleri[yorum.id] || ''}
                        onChange={(e) =>
                          setCevapMetinleri((prev) => ({ ...prev, [yorum.id]: e.target.value }))
                        }
                        placeholder="Müşteri yorumuna teşekkür cevabı yazın..."
                        className="flex-1 bg-[#130617] border border-purple-900/60 rounded-xl px-3 py-2 text-xs text-white placeholder-gray-500 focus:border-amber-400 outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => cevapKaydet(yorum.id)}
                        disabled={kaydediliyorId === yorum.id}
                        className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-purple-950 font-black text-xs flex items-center gap-1 cursor-pointer shrink-0 transition-all disabled:opacity-50"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>Gönder</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
