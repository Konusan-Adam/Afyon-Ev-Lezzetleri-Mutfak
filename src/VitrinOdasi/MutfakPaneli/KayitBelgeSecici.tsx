import React from 'react';
import { FileCheck2, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import {
  BelgeBeyanDurumu,
  UcZorunluBelgeGirdisi,
} from '@/src/MalzemeCekmeceleri/MutfakYonetimi/BelgelerVeIzinler';
import { BelgeGorselYuklemeKutusu } from './BelgeGorselYuklemeKutusu';

interface KayitBelgeSeciciProps {
  degerler: UcZorunluBelgeGirdisi;
  onDegistir: (guncel: UcZorunluBelgeGirdisi) => void;
  ticariMi: boolean;
  onHata?: (mesaj: string) => void;
}

interface TekBelgeKartProps {
  baslik: string;
  altBilgi: string;
  beyan: BelgeBeyanDurumu;
  numara: string;
  kurum: string;
  tarih: string;
  gorselUrl: string;
  numaraEtiketi: string;
  numaraPlaceholder: string;
  kurumEtiketi: string;
  kurumPlaceholder: string;
  gorselEtiketi: string;
  onBeyanSec: (beyan: BelgeBeyanDurumu) => void;
  onAlanDegistir: (alan: 'numara' | 'kurum' | 'tarih' | 'gorselUrl', deger: string) => void;
  onHata?: (mesaj: string) => void;
}

const TekKayitBelgeKarti: React.FC<TekBelgeKartProps> = ({
  baslik,
  altBilgi,
  beyan,
  numara,
  kurum,
  tarih,
  gorselUrl,
  numaraEtiketi,
  numaraPlaceholder,
  kurumEtiketi,
  kurumPlaceholder,
  gorselEtiketi,
  onBeyanSec,
  onAlanDegistir,
  onHata,
}) => {
  const bilgiGirildiMi = Boolean(numara.trim() || gorselUrl.trim());
  const bosVarHatasi = beyan === 'var' && !bilgiGirildiMi;

  return (
    <div
      className={`p-3 rounded-xl border space-y-2.5 transition-colors ${
        bosVarHatasi
          ? 'bg-rose-950/25 border-rose-500/60'
          : beyan === ''
          ? 'bg-[#15061B] border-amber-500/40'
          : 'bg-[#15061B] border-purple-800/60'
      }`}
    >
      <div className="flex items-start justify-between gap-2 flex-wrap">
        <div className="min-w-0">
          <div className="text-xs font-bold text-white flex items-center gap-1.5">
            <FileCheck2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>{baslik}</span>
            <span className="text-amber-400">*</span>
          </div>
          <p className="text-[10px] text-gray-400 mt-0.5">{altBilgi}</p>
        </div>

        {beyan === '' ? (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-950/80 text-amber-300 border border-amber-500/60 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />
            <span>Belge Girilmedi</span>
          </span>
        ) : beyan === 'alacagim' ? (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-950/70 text-amber-200 border border-amber-600/60 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            <span>Alacağım</span>
          </span>
        ) : bilgiGirildiMi ? (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-950/80 text-emerald-300 border border-emerald-700 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            <span>Hazır</span>
          </span>
        ) : (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-950/80 text-rose-300 border border-rose-600">
            No veya Görsel Gerekli
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onBeyanSec('var')}
          className={`py-2 px-2.5 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
            beyan === 'var'
              ? 'bg-emerald-900/55 border-emerald-500 text-emerald-100'
              : 'bg-[#100415] border-purple-900/60 text-gray-300 hover:border-purple-600'
          }`}
        >
          ✓ Evet, belgem var
        </button>
        <button
          type="button"
          onClick={() => onBeyanSec('alacagim')}
          className={`py-2 px-2.5 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
            beyan === 'alacagim'
              ? 'bg-amber-900/55 border-amber-500 text-amber-100'
              : 'bg-[#100415] border-purple-900/60 text-gray-300 hover:border-purple-600'
          }`}
        >
          ⏳ Hayır, yok (Alacağım)
        </button>
      </div>

      {beyan === 'var' && (
        <div className="space-y-2 pt-1 border-t border-purple-900/40">
          {bosVarHatasi && (
            <p className="text-[10px] text-rose-300 font-semibold">
              "Evet, belgem var" seçildiğinde belge numarası veya görseli girilmesi zorunludur.
            </p>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="block text-[10px] font-semibold text-purple-200 mb-1">
                {numaraEtiketi}
              </label>
              <input
                type="text"
                value={numara}
                onChange={(e) => onAlanDegistir('numara', e.target.value)}
                placeholder={numaraPlaceholder}
                className="w-full px-2.5 py-2 text-[11px] bg-[#100415] border border-purple-800/60 rounded-lg text-white font-mono placeholder-gray-500 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-purple-200 mb-1">
                {kurumEtiketi}
              </label>
              <input
                type="text"
                value={kurum}
                onChange={(e) => onAlanDegistir('kurum', e.target.value)}
                placeholder={kurumPlaceholder}
                className="w-full px-2.5 py-2 text-[11px] bg-[#100415] border border-purple-800/60 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-semibold text-purple-200 mb-1">
              Veriliş / Kayıt Tarihi
            </label>
            <input
              type="date"
              value={tarih}
              onChange={(e) => onAlanDegistir('tarih', e.target.value)}
              className="w-full px-2.5 py-2 text-[11px] bg-[#100415] border border-purple-800/60 rounded-lg text-white focus:outline-none focus:border-amber-400"
            />
          </div>

          <BelgeGorselYuklemeKutusu
            etiket={gorselEtiketi}
            gorselUrl={gorselUrl}
            onGorselDegistir={(url) => onAlanDegistir('gorselUrl', url)}
            onHata={onHata}
          />
        </div>
      )}
    </div>
  );
};

export const KayitBelgeSecici: React.FC<KayitBelgeSeciciProps> = ({
  degerler,
  onDegistir,
  ticariMi,
  onHata,
}) => {
  return (
    <div className="p-3 rounded-2xl bg-[#110417] border border-purple-800/60 space-y-2.5">
      <div>
        <div className="text-xs font-bold text-amber-300">
          Zorunlu Resmi Belgeler (3 Belge) <span className="text-amber-400">*</span>
        </div>
        <p className="text-[11px] text-gray-400 leading-snug mt-0.5">
          Her belge için durumunuzu seçiniz. "Evet, belgem var" seçerseniz belge numarası veya görseli girmeniz zorunludur.
        </p>
      </div>

      {/* 1. MEB Hijyen Eğitimi Sertifikası */}
      <TekKayitBelgeKarti
        baslik="1. MEB Hijyen Eğitimi Sertifikası"
        altBilgi="e-Devlet / Halk Eğitim barkodlu hijyen sertifikası"
        beyan={degerler.hijyenBeyan}
        numara={degerler.hijyenBarkodNo || ''}
        kurum={degerler.hijyenKurum || ''}
        tarih={degerler.hijyenVerilisTarihi || ''}
        gorselUrl={degerler.hijyenBelgeGorseliUrl || ''}
        numaraEtiketi="Hijyen Barkod No"
        numaraPlaceholder="Örn: MEB-2026-..."
        kurumEtiketi="Veren Kurum"
        kurumPlaceholder="Halk Eğitimi Merkezi"
        gorselEtiketi="Hijyen Belgesi Fotoğrafı"
        onBeyanSec={(beyan) =>
          onDegistir({
            ...degerler,
            hijyenBeyan: beyan,
            ...(beyan === 'alacagim'
              ? {
                  hijyenBarkodNo: '',
                  hijyenKurum: '',
                  hijyenVerilisTarihi: '',
                  hijyenBelgeGorseliUrl: '',
                }
              : {}),
          })
        }
        onAlanDegistir={(alan, deger) => {
          const anahtar =
            alan === 'numara'
              ? 'hijyenBarkodNo'
              : alan === 'kurum'
              ? 'hijyenKurum'
              : alan === 'tarih'
              ? 'hijyenVerilisTarihi'
              : 'hijyenBelgeGorseliUrl';
          onDegistir({
            ...degerler,
            [anahtar]: deger,
            ...(deger.trim() && (alan === 'numara' || alan === 'gorselUrl')
              ? { hijyenBeyan: 'var' }
              : {}),
          });
        }}
        onHata={onHata}
      />

      {/* 2. GVK 9/10 Esnaf Vergi Muafiyeti */}
      <TekKayitBelgeKarti
        baslik={
          ticariMi
            ? '2. Vergi Levhası / GVK 9/10 İşletme Belgesi'
            : '2. GVK 9/10 Esnaf Vergi Muafiyeti'
        }
        altBilgi={
          ticariMi
            ? 'Dijital Vergi Dairesi barkodlu vergi levhası'
            : 'e-Devlet / İnteraktif Vergi Dairesi esnaf muafiyet belgesi'
        }
        beyan={degerler.muafiyetBeyan}
        numara={degerler.vergiMuafiyetNo || ''}
        kurum={degerler.vergiDairesi || ''}
        tarih={degerler.muafiyetVerilisTarihi || ''}
        gorselUrl={degerler.muafiyetBelgeGorseliUrl || ''}
        numaraEtiketi={ticariMi ? 'Vergi Kimlik / Belge No' : 'Vergi Muafiyet No'}
        numaraPlaceholder={ticariMi ? 'Örn: 1234567890' : 'Örn: GVK-03-...'}
        kurumEtiketi="Vergi Dairesi"
        kurumPlaceholder="Afyonkarahisar Vergi Dairesi"
        gorselEtiketi={
          ticariMi ? 'Vergi Levhası Fotoğrafı' : 'Esnaf Muafiyeti Belgesi Fotoğrafı'
        }
        onBeyanSec={(beyan) =>
          onDegistir({
            ...degerler,
            muafiyetBeyan: beyan,
            ...(beyan === 'alacagim'
              ? {
                  vergiMuafiyetNo: '',
                  vergiDairesi: '',
                  muafiyetVerilisTarihi: '',
                  muafiyetBelgeGorseliUrl: '',
                }
              : {}),
          })
        }
        onAlanDegistir={(alan, deger) => {
          const anahtar =
            alan === 'numara'
              ? 'vergiMuafiyetNo'
              : alan === 'kurum'
              ? 'vergiDairesi'
              : alan === 'tarih'
              ? 'muafiyetVerilisTarihi'
              : 'muafiyetBelgeGorseliUrl';
          onDegistir({
            ...degerler,
            [anahtar]: deger,
            ...(deger.trim() && (alan === 'numara' || alan === 'gorselUrl')
              ? { muafiyetBeyan: 'var' }
              : {}),
          });
        }}
        onHata={onHata}
      />

      {/* 3. Gıda Kayıt / İşletme Belgesi (Tarım Md.) */}
      <TekKayitBelgeKarti
        baslik="3. Gıda Kayıt / İşletme Belgesi (Tarım Md.)"
        altBilgi="İl / İlçe Tarım ve Orman Müdürlüğü işletme kayıt belgesi"
        beyan={degerler.gidaKayitBeyan}
        numara={degerler.gidaKayitNo || ''}
        kurum={degerler.gidaKayitKurum || ''}
        tarih={degerler.gidaKayitTarihi || ''}
        gorselUrl={degerler.gidaKayitBelgeGorseliUrl || ''}
        numaraEtiketi="Gıda Kayıt / İşletme No"
        numaraPlaceholder="Örn: TR-03-K-001234"
        kurumEtiketi="Veren Tarım Müdürlüğü"
        kurumPlaceholder="Afyon İl Tarım ve Orman Md."
        gorselEtiketi="Gıda Kayıt Belgesi Fotoğrafı"
        onBeyanSec={(beyan) =>
          onDegistir({
            ...degerler,
            gidaKayitBeyan: beyan,
            ...(beyan === 'alacagim'
              ? {
                  gidaKayitNo: '',
                  gidaKayitKurum: '',
                  gidaKayitTarihi: '',
                  gidaKayitBelgeGorseliUrl: '',
                }
              : {}),
          })
        }
        onAlanDegistir={(alan, deger) => {
          const anahtar =
            alan === 'numara'
              ? 'gidaKayitNo'
              : alan === 'kurum'
              ? 'gidaKayitKurum'
              : alan === 'tarih'
              ? 'gidaKayitTarihi'
              : 'gidaKayitBelgeGorseliUrl';
          onDegistir({
            ...degerler,
            [anahtar]: deger,
            ...(deger.trim() && (alan === 'numara' || alan === 'gorselUrl')
              ? { gidaKayitBeyan: 'var' }
              : {}),
          });
        }}
        onHata={onHata}
      />
    </div>
  );
};
