import React, { useState } from 'react';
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

      {cekmeceAcik && (
        <div
          className="fixed inset-0 z-[9995] flex justify-end bg-black/75 backdrop-blur-xs"
          onClick={() => setCekmeceAcik(false)}
        >
          <aside
            className="w-full max-w-md h-full bg-[#14061C] border-l border-purple-800/70 shadow-2xl flex flex-col text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-purple-900/70 flex items-center justify-between gap-2 bg-[#1B0926]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center">
                  <Bell className="w-4 h-4 text-amber-300" />
                </div>
                <div>
                  <h2 className="text-sm font-black text-white flex items-center gap-2">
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
                  className="p-2 rounded-xl bg-purple-950 hover:bg-purple-900 border border-purple-800 text-amber-300 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${yukleniyor ? 'animate-spin' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => setCekmeceAcik(false)}
                  title="Kapat"
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-purple-200 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {okunmamisSayi > 0 && (
              <div className="px-4 py-2.5 bg-purple-950/50 border-b border-purple-900/60 flex justify-end">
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

            <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5">
              {bildirimler.length === 0 ? (
                <div className="py-16 text-center space-y-2 text-purple-300/80 text-xs">
                  <Bell className="w-8 h-8 mx-auto text-purple-500/60" />
                  <p className="font-bold text-white">Henüz aktif sistem bildiriminiz yok.</p>
                  <p>Yeni duyuru veya yönlendirme geldiğinde burada listelenecektir.</p>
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
                      className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer space-y-2 ${
                        !b.okunduMu
                          ? acilMi
                            ? 'bg-amber-950/35 border-amber-400/70 shadow-md'
                            : 'bg-purple-950/65 border-purple-500/60 shadow-sm'
                          : 'bg-[#1A0B24] border-purple-900/50 opacity-80 hover:opacity-100'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {!b.okunduMu && (
                            <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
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
        </div>
      )}
    </>
  );
};
