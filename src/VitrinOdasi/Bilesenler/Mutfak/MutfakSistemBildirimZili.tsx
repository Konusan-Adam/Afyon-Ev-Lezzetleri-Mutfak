import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  Bell,
  X,
  CheckCheck,
  RefreshCw,
  ArrowRight,
  AlertTriangle,
  Info,
} from 'lucide-react';
import { SistemBildirimiGorunumu } from '@/src/MalzemeCekmeceleri/Mutfak/useSistemBildirimleri';

export interface MutfakSistemBildirimZiliProps {
  bildirimler: SistemBildirimiGorunumu[];
  okunmamisSayi: number;
  acilOkunmamisVarMi: boolean;
  yukleniyor: boolean;
  onYenile: () => void;
  onOkunduIsaretle: (bildirimId: string) => void;
  onTumunuOkunduIsaretle: () => void;
  onTopluIhalelereGit: () => void;
  onSiparislerGit: () => void;
}

function tarihBicimle(tarih?: string): string {
  if (!tarih) return '';
  try {
    const d = new Date(tarih);
    if (isNaN(d.getTime())) return tarih;
    return d.toLocaleString('tr-TR', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return tarih;
  }
}

function eylemEtiketiGetir(eylem?: string): string | null {
  if (eylem === 'toplu_ihale' || eylem === 'toplu_siparis') {
    return 'Toplu İhalelere Git';
  }
  if (eylem === 'mutfak_siparisleri' || eylem === 'siparislerim' || eylem === 'siparisler') {
    return 'Siparişlere Git';
  }
  return null;
}

export const MutfakSistemBildirimZili: React.FC<MutfakSistemBildirimZiliProps> = ({
  bildirimler,
  okunmamisSayi,
  acilOkunmamisVarMi,
  yukleniyor,
  onYenile,
  onOkunduIsaretle,
  onTumunuOkunduIsaretle,
  onTopluIhalelereGit,
  onSiparislerGit,
}) => {
  const [cekmeceAcik, setCekmeceAcik] = useState(false);

  // Çekmece açıkken arka plan kaydırmasını kilitle ve ESC tuşuyla kapat
  useEffect(() => {
    if (!cekmeceAcik) return;
    const eskiOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCekmeceAcik(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = eskiOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [cekmeceAcik]);

  const handleBildirimTikla = (bildirim: SistemBildirimiGorunumu) => {
    if (!bildirim.okunduMu) {
      onOkunduIsaretle(bildirim.id);
    }
    const eylem = bildirim.tiklama_eylemi;
    if (eylem === 'toplu_ihale' || eylem === 'toplu_siparis') {
      setCekmeceAcik(false);
      onTopluIhalelereGit();
      return;
    }
    if (eylem === 'mutfak_siparisleri' || eylem === 'siparislerim' || eylem === 'siparisler') {
      setCekmeceAcik(false);
      onSiparislerGit();
    }
  };

  const cekmeceIcerigi =
    cekmeceAcik && typeof document !== 'undefined'
      ? createPortal(
          <div
            className="fixed inset-0 z-[99999] flex justify-end bg-black/80 backdrop-blur-sm"
            onClick={() => setCekmeceAcik(false)}
          >
            <aside
              className="w-full sm:max-w-md h-full max-h-[100dvh] bg-[#14061C] border-l border-purple-800/80 shadow-2xl flex flex-col text-white relative z-10"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Çekmece Üst Başlık */}
              <div className="p-4 border-b border-purple-900/70 flex items-center justify-between gap-2 bg-[#1B0926] pt-[max(1rem,env(safe-area-inset-top))]">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0">
                    <Bell className="w-5 h-5 text-amber-300" />
                  </div>
                  <div>
                    <h2 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                      <span>Sistem Bildirimleri</span>
                      {okunmamisSayi > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-black">
                          {okunmamisSayi} Yeni
                        </span>
                      )}
                    </h2>
                    <p className="text-[11px] text-purple-300/80">
                      Merkezi mutfak duyuru ve uyarı akışı
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onYenile}
                    disabled={yukleniyor}
                    title="Yenile"
                    className="p-2 rounded-xl bg-purple-950 hover:bg-purple-900 active:bg-purple-800 border border-purple-800 text-amber-300 cursor-pointer transition-colors"
                  >
                    <RefreshCw className={`w-4 h-4 ${yukleniyor ? 'animate-spin' : ''}`} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCekmeceAcik(false)}
                    title="Kapat"
                    className="p-2 rounded-xl bg-white/10 hover:bg-white/20 active:bg-white/30 text-purple-200 cursor-pointer transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Tümünü Okundu İşaretle Barı */}
              {okunmamisSayi > 0 && (
                <div className="px-4 py-2.5 bg-purple-950/60 border-b border-purple-900/60 flex items-center justify-between">
                  <span className="text-[11px] text-purple-300/90 font-medium">
                    {okunmamisSayi} okunmamış bildirim var
                  </span>
                  <button
                    type="button"
                    onClick={onTumunuOkunduIsaretle}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold cursor-pointer transition-colors"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Tümünü Okundu İşaretle</span>
                  </button>
                </div>
              )}

              {/* Bildirim Listesi */}
              <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
                {bildirimler.length === 0 ? (
                  <div className="py-20 text-center space-y-3 text-purple-300/80 text-xs">
                    <div className="w-12 h-12 rounded-2xl bg-purple-950/80 border border-purple-800/60 flex items-center justify-center mx-auto text-purple-400">
                      <Bell className="w-6 h-6" />
                    </div>
                    <p className="font-bold text-white text-sm">Henüz aktif sistem bildiriminiz yok.</p>
                    <p className="max-w-xs mx-auto text-purple-300/70">
                      Yeni duyuru, sistem uyarısı veya acil yönlendirme geldiğinde burada listelenecektir.
                    </p>
                  </div>
                ) : (
                  bildirimler.map((b) => {
                    const acilMi = b.oncelik === 'acil' || b.oncelik === 'yuksek';
                    const eylemMetni = eylemEtiketiGetir(b.tiklama_eylemi);
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => handleBildirimTikla(b)}
                        className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer space-y-2 select-none ${
                          !b.okunduMu
                            ? acilMi
                              ? 'bg-amber-950/40 hover:bg-amber-950/60 border-amber-400/80 shadow-lg shadow-amber-950/40'
                              : 'bg-purple-950/75 hover:bg-purple-900/80 border-purple-500/70 shadow-md shadow-purple-950/50'
                            : 'bg-[#180A22]/90 hover:bg-[#1E0D2C] border-purple-900/50 opacity-75 hover:opacity-100'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {!b.okunduMu && (
                              <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0 animate-pulse" />
                            )}
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-black uppercase border ${
                                b.oncelik === 'acil'
                                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/50'
                                  : b.oncelik === 'yuksek'
                                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                                  : 'bg-purple-900/60 text-purple-200 border-purple-700/60'
                              }`}
                            >
                              {acilMi ? (
                                <AlertTriangle className="w-2.5 h-2.5" />
                              ) : (
                                <Info className="w-2.5 h-2.5" />
                              )}
                              {b.oncelik === 'acil'
                                ? 'Acil'
                                : b.oncelik === 'yuksek'
                                ? 'Yüksek'
                                : 'Bilgi'}
                            </span>
                          </div>
                          <span className="text-[10px] text-purple-300/70 shrink-0">
                            {tarihBicimle(b.olusturma_tarihi || b.guncellenme_zamani)}
                          </span>
                        </div>

                        <div className="space-y-1">
                          <h3 className="text-xs sm:text-sm font-black text-white leading-snug">
                            {b.baslik}
                          </h3>
                          {b.mesaj && (
                            <p className="text-xs text-purple-200/90 leading-relaxed">{b.mesaj}</p>
                          )}
                        </div>

                        {eylemMetni && (
                          <div className="pt-1 flex items-center justify-end text-[11px] font-black text-amber-300 gap-1">
                            <span>{eylemMetni}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </aside>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <button
        type="button"
        onClick={() => setCekmeceAcik(true)}
        title="Sistem Bildirimleri"
        aria-label="Sistem Bildirimleri"
        className={`relative p-2 sm:px-2.5 sm:py-2 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 ${
          acilOkunmamisVarMi
            ? 'bg-amber-500/20 border-amber-400 text-amber-200 shadow-md shadow-amber-950/50'
            : 'bg-purple-950/70 hover:bg-purple-900/80 border-purple-800/60 text-purple-200'
        }`}
      >
        <Bell className={`w-4 h-4 ${acilOkunmamisVarMi ? 'text-amber-300 animate-bounce' : 'text-amber-400'}`} />
        <span className="hidden xl:inline text-xs font-bold">Bildirimler</span>
        {okunmamisSayi > 0 && (
          <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center shadow">
            {okunmamisSayi > 99 ? '99+' : okunmamisSayi}
          </span>
        )}
      </button>

      {cekmeceIcerigi}
    </>
  );
};

