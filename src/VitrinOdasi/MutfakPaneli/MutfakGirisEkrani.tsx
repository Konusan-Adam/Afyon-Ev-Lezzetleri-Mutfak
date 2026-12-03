import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Phone,
  Lock,
  Loader2,
  ShieldCheck,
  HelpCircle,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';
import { kullaniciHafizasiKullan } from '@/src/OrtakHavuz/KullaniciHafizasi';
import { GUVENLIK_SORULARI } from '@/src/MalzemeCekmeceleri/GuvenlikSorusuServisi';
import {
  hukukiSozlesmeleriCanliDinle,
  hukukiSozlesmeleriCanliSenkronizeEt,
  hukukiSozlesmeleriGetir,
  mutfakKayitSozlesmeleriniFiltrele,
} from '@/src/MalzemeCekmeceleri/HukukVeSozlesmeler/hukukDeposu';
import { HukukiSozlesme } from '@/src/MalzemeCekmeceleri/HukukVeSozlesmeler/tipler';
import {
  denemeKaydiEkle,
  denemeKaydiniSifirla,
  formGuvenlikKontrolu,
  useFormKilitSayaci,
} from '@/src/MalzemeCekmeceleri/Dogrulama/botVeHizKorumasi';
import { ApkGuncellemeUyarisi } from './ApkGuncellemeUyarisi';
import { MutfakSifreKurtarmaPenceresi } from './MutfakSifreKurtarmaPenceresi';
import {
  BelgeDurumSecimi,
  MutfakTuruSecimi,
} from './MutfakCalismaVeBelgeSecimi';
import { MutfakSozlesmeOkumaModali } from './MutfakSozlesmeOkumaModali';
import { MutfakKayitFormu } from './MutfakKayitFormu';
import { GorunmezBotTuzagi } from './GorunmezBotTuzagi';

export const MutfakGirisEkrani: React.FC = () => {
  const { girisYapDetayli, kayitOl, yukleniyor } = kullaniciHafizasiKullan();
  const [mod, setMod] = useState<'giris' | 'kayit'>('giris');
  const [mutfakTuru, setMutfakTuru] = useState<MutfakTuruSecimi>('ev_mutfagi');

  const [telefon, setTelefon] = useState('');
  const [sifre, setSifre] = useState('');
  const [adSoyad, setAdSoyad] = useState('');
  const [isletmeAdi, setIsletmeAdi] = useState('');
  const [ilce, setIlce] = useState('Merkez');
  const [adres, setAdres] = useState('');
  const [hijyenBelgesi, setHijyenBelgesi] = useState<BelgeDurumSecimi>('');
  const [hijyenGorselUrl, setHijyenGorselUrl] = useState('');
  const [esnafMuafiyet, setEsnafMuafiyet] = useState<BelgeDurumSecimi>('');
  const [ikinciBelgeGorselUrl, setIkinciBelgeGorselUrl] = useState('');
  const [guvenlikSorusu, setGuvenlikSorusu] = useState<string>(GUVENLIK_SORULARI[0]);
  const [guvenlikCevabi, setGuvenlikCevabi] = useState('');

  // Bot tuzağı (Honeypot) ve aşırı hızlı gönderim zamanlayıcıları
  const [girisBotTuzagi, setGirisBotTuzagi] = useState('');
  const [kayitBotTuzagi, setKayitBotTuzagi] = useState('');
  const girisAcilisZamaniRef = useRef<number>(Date.now());
  const girisSonGonderimRef = useRef<number>(0);
  const kayitAcilisZamaniRef = useRef<number>(Date.now());
  const kayitSonGonderimRef = useRef<number>(0);

  const girisKilidi = useFormKilitSayaci('mutfak_giris');
  const kayitKilidi = useFormKilitSayaci('mutfak_kayit');

  const [sozlesmeler, setSozlesmeler] = useState<Record<string, HukukiSozlesme>>(() =>
    hukukiSozlesmeleriGetir()
  );
  const [okunanTurler, setOkunanTurler] = useState<Record<string, boolean>>({});
  const [onayliTurler, setOnayliTurler] = useState<Record<string, boolean>>({});
  const [acikSozlesmeTuru, setAcikSozlesmeTuru] = useState<string | null>(null);

  const kayitSozlesmeleri = useMemo(
    () => mutfakKayitSozlesmeleriniFiltrele(sozlesmeler, mutfakTuru),
    [sozlesmeler, mutfakTuru]
  );

  const zorunluSozlesmeler = useMemo(
    () => kayitSozlesmeleri.filter((s) => s.zorunluMu !== false),
    [kayitSozlesmeleri]
  );

  const onaylananSayisi = useMemo(
    () => kayitSozlesmeleri.filter((s) => okunanTurler[s.tur] && onayliTurler[s.tur]).length,
    [kayitSozlesmeleri, okunanTurler, onayliTurler]
  );

  const sozlesmelerTamam = useMemo(
    () =>
      zorunluSozlesmeler.length === 0 ||
      zorunluSozlesmeler.every((s) => Boolean(okunanTurler[s.tur] && onayliTurler[s.tur])),
    [zorunluSozlesmeler, okunanTurler, onayliTurler]
  );

  const [hataMesaji, setHataMesaji] = useState<string | null>(null);
  const [basariMesaji, setBasariMesaji] = useState<string | null>(null);
  const [sifreKurtarmaAcik, setSifreKurtarmaAcik] = useState(false);

  useEffect(() => {
    hukukiSozlesmeleriCanliSenkronizeEt()
      .then((guncel) => setSozlesmeler(guncel))
      .catch(() => {});

    const abonelikDurdur = hukukiSozlesmeleriCanliDinle((guncel) => {
      setSozlesmeler(guncel);
    });
    return () => abonelikDurdur();
  }, []);

  const modDegistir = (yeniMod: 'giris' | 'kayit') => {
    setMod(yeniMod);
    setHataMesaji(null);
    if (yeniMod === 'giris') {
      girisAcilisZamaniRef.current = Date.now();
    } else {
      setBasariMesaji(null);
      kayitAcilisZamaniRef.current = Date.now();
    }
  };

  const handleGiris = async (e: React.FormEvent) => {
    e.preventDefault();
    setHataMesaji(null);
    setBasariMesaji(null);

    const koruma = formGuvenlikKontrolu({
      anahtar: 'mutfak_giris',
      tuzakDegeri: girisBotTuzagi,
      formAcilisZamani: girisAcilisZamaniRef.current,
      sonGonderimZamani: girisSonGonderimRef.current,
    });
    girisSonGonderimRef.current = Date.now();

    if (!koruma.izinVerildi) {
      girisKilidi.durumuYenile();
      setHataMesaji(koruma.mesaj || 'Güvenlik doğrulaması başarısız oldu.');
      return;
    }

    if (!telefon.trim() || !sifre.trim()) {
      setHataMesaji('Lütfen telefon numaranızı ve şifrenizi giriniz.');
      return;
    }

    const sonuc = await girisYapDetayli(telefon.trim(), sifre.trim());
    if (!sonuc.basarili) {
      const yeniKilit = denemeKaydiEkle('mutfak_giris');
      girisKilidi.durumuYenile();
      const temelHata =
        sonuc.hataMesaji ||
        'Giriş başarısız! Telefon numarası veya şifre hatalı, lütfen kontrol edin.';
      setHataMesaji(
        yeniKilit.kilitliMi
          ? `${temelHata} Çok fazla hatalı deneme nedeniyle ${yeniKilit.kalanSaniye} saniye kilitlendi.`
          : temelHata
      );
      return;
    }

    denemeKaydiniSifirla('mutfak_giris');
    girisKilidi.durumuYenile();
  };

  const handleKayit = async (e: React.FormEvent) => {
    e.preventDefault();
    setHataMesaji(null);
    setBasariMesaji(null);

    const koruma = formGuvenlikKontrolu({
      anahtar: 'mutfak_kayit',
      tuzakDegeri: kayitBotTuzagi,
      formAcilisZamani: kayitAcilisZamaniRef.current,
      sonGonderimZamani: kayitSonGonderimRef.current,
    });
    kayitSonGonderimRef.current = Date.now();

    if (!koruma.izinVerildi) {
      kayitKilidi.durumuYenile();
      setHataMesaji(koruma.mesaj || 'Güvenlik doğrulaması başarısız oldu.');
      return;
    }

    if (!adSoyad.trim() || !isletmeAdi.trim() || !telefon.trim() || !sifre.trim()) {
      setHataMesaji('Lütfen ad soyad, işletme adı, telefon ve şifre alanlarını doldurunuz.');
      return;
    }
    if (sifre.trim().length < 4) {
      setHataMesaji('Şifreniz en az 4 karakter olmalıdır.');
      return;
    }
    if (!adres.trim()) {
      setHataMesaji('Lütfen mutfağınızın açık adresini giriniz.');
      return;
    }
    if (!guvenlikSorusu.trim() || !guvenlikCevabi.trim()) {
      setHataMesaji('Lütfen şifre kurtarma için güvenlik sorusu ve cevabını giriniz.');
      return;
    }
    if (!hijyenBelgesi || !esnafMuafiyet) {
      setHataMesaji(
        mutfakTuru === 'ticari_restoran'
          ? 'Lütfen hijyen belgesi ve vergi levhası / işletme belgesi durumunuzu seçiniz.'
          : 'Lütfen hijyen belgesi ve esnaf muafiyet durumunuzu seçiniz.'
      );
      return;
    }
    if (hijyenBelgesi === 'evet' && !hijyenGorselUrl.trim()) {
      setHataMesaji(
        'Hijyen belgeniz varsa fotoğrafını yükleyiniz; şu an elinizde yoksa "Yok / Alacağım" seçeneğini seçiniz.'
      );
      return;
    }
    if (esnafMuafiyet === 'evet' && !ikinciBelgeGorselUrl.trim()) {
      setHataMesaji(
        mutfakTuru === 'ticari_restoran'
          ? 'Vergi levhası / işletme belgeniz varsa fotoğrafını yükleyiniz; yoksa "Eksik / Sonra" seçeneğini seçiniz.'
          : 'Esnaf muafiyet belgeniz varsa fotoğrafını yükleyiniz; yoksa "Yok / Alacağım" seçeneğini seçiniz.'
      );
      return;
    }
    if (!sozlesmelerTamam) {
      setHataMesaji(
        'Başvuruyu tamamlamak için zorunlu yasal sözleşmeleri okuyup onaylamanız gerekmektedir.'
      );
      return;
    }

    const onaylananSozlesmeListesi = kayitSozlesmeleri.filter(
      (s) => Boolean(okunanTurler[s.tur] && onayliTurler[s.tur])
    );

    const basarili = await kayitOl({
      ad_soyad: adSoyad.trim(),
      isletme_adi: isletmeAdi.trim(),
      telefon: telefon.trim(),
      sifre: sifre.trim(),
      ilce: ilce.trim() || 'Merkez',
      adres: adres.trim(),
      hijyen_belgesi_durumu: hijyenBelgesi,
      hijyen_belge_gorsel_url: hijyenBelgesi === 'evet' ? hijyenGorselUrl.trim() : '',
      esnaf_muafiyet_durumu: esnafMuafiyet,
      ikinci_belge_gorsel_url: esnafMuafiyet === 'evet' ? ikinciBelgeGorselUrl.trim() : '',
      guvenlik_sorusu: guvenlikSorusu.trim(),
      guvenlik_cevabi: guvenlikCevabi.trim(),
      sozlesme_onayli: Boolean(onayliTurler.mutfak_kayit_sozlesmesi ?? true),
      kvkk_onayli: Boolean(onayliTurler.kvkk_aydinlatma ?? true),
      onaylanan_sozlesmeler: onaylananSozlesmeListesi,
      rol: mutfakTuru,
    });

    const yeniKayitKilidi = denemeKaydiEkle('mutfak_kayit');
    kayitKilidi.durumuYenile();

    if (!basarili) {
      const hata = 'Kayıt oluşturulamadı! Telefon numarası geçersiz veya sistemde zaten kayıtlı olabilir.';
      setHataMesaji(
        yeniKayitKilidi.kilitliMi
          ? `${hata} Çok fazla tekrarlı deneme nedeniyle ${yeniKayitKilidi.kalanSaniye} saniye bekleyiniz.`
          : hata
      );
      return;
    }

    setSifre('');
    setAdSoyad('');
    setIsletmeAdi('');
    setAdres('');
    setMutfakTuru('ev_mutfagi');
    setHijyenBelgesi('');
    setHijyenGorselUrl('');
    setEsnafMuafiyet('');
    setIkinciBelgeGorselUrl('');
    setGuvenlikCevabi('');
    setOkunanTurler({});
    setOnayliTurler({});
    setMod('giris');
    girisAcilisZamaniRef.current = Date.now();
    setBasariMesaji(
      'Mutfak başvurunuz başarıyla alındı! Hesabınız Süper Admin onayı bekliyor; bu sürede telefon ve şifrenizle giriş yaparak Belgelerim ekranından eksik evrak yükleyebilirsiniz.'
    );
  };

  const aktifKilit = mod === 'giris' ? girisKilidi : kayitKilidi;
  const okunanSozlesme = acikSozlesmeTuru ? sozlesmeler[acikSozlesmeTuru] || null : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#0A020D]/95 backdrop-blur-md select-none overflow-hidden">
      <div
        className={`w-full ${
          mod === 'kayit' ? 'max-w-xl' : 'max-w-md'
        } max-h-[calc(100dvh-1rem)] sm:max-h-[calc(100dvh-2rem)] flex flex-col gap-2 transition-[max-width] duration-200`}
      >
        <div className="w-full shrink-0">
          <ApkGuncellemeUyarisi />
        </div>

        <div className="relative w-full flex-1 min-h-0 bg-[#16071D] border border-purple-900/60 rounded-2xl sm:rounded-3xl text-gray-200 shadow-2xl shadow-purple-950/55 flex flex-col overflow-hidden">
          {/* Üst Başlık ve Mod Sekmeleri (Her zaman ekranda sabit kalır) */}
          <div className="shrink-0 px-4 sm:px-6 pt-4 pb-3 border-b border-purple-900/40">
            {mod === 'giris' ? (
              <div className="text-center mb-3.5">
                <img
                  src="/assets/aistudio/image_48081a60_bc73ebae.jpg"
                  alt="Afyon Ev Lezzetleri Logosu"
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-full mx-auto border-2 border-amber-400/60 p-0.5 bg-white/10 shadow-xl mb-2.5 object-cover"
                />
                <h2 className="text-lg sm:text-xl font-black text-white tracking-wide">
                  Afyon Ev Lezzetleri
                </h2>
                <p className="text-xs text-amber-300 font-semibold mt-0.5">
                  Ev Mutfak & Aşçı Paneli Giriş Kapısı
                </p>
              </div>
            ) : (
              <div className="flex items-center gap-3 mb-3">
                <img
                  src="/assets/aistudio/image_48081a60_bc73ebae.jpg"
                  alt="Afyon Ev Lezzetleri Logosu"
                  className="w-10 h-10 rounded-full border border-amber-400/60 p-0.5 bg-white/10 shrink-0 object-cover"
                />
                <div className="min-w-0">
                  <h2 className="text-base font-black text-white tracking-wide truncate">
                    Afyon Ev Lezzetleri
                  </h2>
                  <p className="text-[11px] text-amber-300 font-semibold truncate">
                    Yeni Mutfak Başvurusu · Süper Admin Onaylı
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-[#100415] border border-purple-900/50">
              <button
                type="button"
                onClick={() => modDegistir('giris')}
                className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  mod === 'giris'
                    ? 'bg-[#6D237A] text-white shadow'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Mutfak Girişi
              </button>
              <button
                type="button"
                onClick={() => modDegistir('kayit')}
                className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  mod === 'kayit'
                    ? 'bg-[#6D237A] text-white shadow'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Yeni Mutfak Başvurusu
              </button>
            </div>
          </div>

          {/* Uyarı / Bilgi / Güvenlik Kilidi Mesajları */}
          {(aktifKilit.kilitliMi || hataMesaji || basariMesaji) && (
            <div className="shrink-0 px-4 sm:px-6 pt-3 space-y-2">
              {aktifKilit.kilitliMi && (
                <div className="p-2.5 rounded-xl bg-amber-950/70 border border-amber-500/50 text-amber-200 text-xs flex items-center gap-2 font-semibold">
                  <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>
                    Güvenlik kilidi aktif: Lütfen{' '}
                    <strong className="tabular-nums text-white">{aktifKilit.kalanSaniye} sn</strong>{' '}
                    bekleyiniz.
                  </span>
                </div>
              )}

              {hataMesaji && !aktifKilit.kilitliMi && (
                <div className="p-2.5 rounded-xl bg-red-950/80 border border-red-800 text-red-200 text-xs text-center font-medium">
                  {hataMesaji}
                </div>
              )}

              {basariMesaji && (
                <div className="p-3 rounded-xl bg-emerald-950/80 border border-emerald-700 text-emerald-100 text-xs flex items-start gap-2 font-medium leading-relaxed">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{basariMesaji}</span>
                </div>
              )}
            </div>
          )}

          {/* Form Alanı */}
          {mod === 'giris' ? (
            <form onSubmit={handleGiris} className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-4 space-y-3.5">
              <GorunmezBotTuzagi
                deger={girisBotTuzagi}
                degistir={setGirisBotTuzagi}
                alanAdi="giris_web_sayfasi_url"
              />

              <div>
                <label className="block text-xs font-semibold text-purple-300 mb-1.5">
                  Telefon Numarası
                </label>
                <div className="relative flex items-center">
                  <Phone className="absolute left-3.5 w-4 h-4 text-purple-400" />
                  <input
                    type="tel"
                    value={telefon}
                    onChange={(e) => setTelefon(e.target.value)}
                    placeholder="05XX XXX XX XX"
                    className="w-full pl-10 pr-4 py-3 text-xs bg-[#120518] border border-purple-900/60 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-amber-400 transition-colors"
                    required
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-purple-300">Şifre</label>
                  <button
                    type="button"
                    onClick={() => setSifreKurtarmaAcik(true)}
                    className="text-[11px] font-semibold text-amber-300/95 hover:text-amber-200 flex items-center gap-1 cursor-pointer"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Şifremi Unuttum?</span>
                  </button>
                </div>
                <div className="relative flex items-center">
                  <Lock className="absolute left-3.5 w-4 h-4 text-purple-400" />
                  <input
                    type="password"
                    value={sifre}
                    onChange={(e) => setSifre(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-10 pr-4 py-3 text-xs bg-[#120518] border border-purple-900/60 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-amber-400 transition-colors"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={yukleniyor || girisKilidi.kilitliMi}
                className="w-full mt-1 py-3.5 rounded-xl bg-gradient-to-r from-[#6D237A] to-[#852C94] hover:from-[#7d288d] hover:to-[#9632a7] text-white text-xs font-bold transition-all shadow-lg shadow-purple-900/40 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {yukleniyor ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                    <span>Giriş Yapılıyor...</span>
                  </>
                ) : girisKilidi.kilitliMi ? (
                  <span>Güvenlik Kilidi ({girisKilidi.kalanSaniye} sn)</span>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4 text-amber-300" />
                    <span>Mutfak Paneline Giriş Yap</span>
                  </>
                )}
              </button>

              <p className="pt-2 border-t border-purple-900/30 text-center text-[11px] text-gray-400">
                Yalnızca Süper Admin tarafından onaylanmış ve aktif mutfak hesapları panele giriş yapabilir.
              </p>
            </form>
          ) : (
            <MutfakKayitFormu
              mutfakTuru={mutfakTuru}
              mutfakTuruDegistir={setMutfakTuru}
              adSoyad={adSoyad}
              adSoyadDegistir={setAdSoyad}
              isletmeAdi={isletmeAdi}
              isletmeAdiDegistir={setIsletmeAdi}
              telefon={telefon}
              telefonDegistir={setTelefon}
              sifre={sifre}
              sifreDegistir={setSifre}
              ilce={ilce}
              ilceDegistir={setIlce}
              adres={adres}
              adresDegistir={setAdres}
              guvenlikSorusu={guvenlikSorusu}
              guvenlikSorusuDegistir={setGuvenlikSorusu}
              guvenlikCevabi={guvenlikCevabi}
              guvenlikCevabiDegistir={setGuvenlikCevabi}
              hijyenBelgesi={hijyenBelgesi}
              hijyenBelgesiDegistir={setHijyenBelgesi}
              hijyenGorselUrl={hijyenGorselUrl}
              hijyenGorselUrlDegistir={setHijyenGorselUrl}
              esnafMuafiyet={esnafMuafiyet}
              esnafMuafiyetDegistir={setEsnafMuafiyet}
              ikinciBelgeGorselUrl={ikinciBelgeGorselUrl}
              ikinciBelgeGorselUrlDegistir={setIkinciBelgeGorselUrl}
              onBelgeHata={(mesaj) => setHataMesaji(mesaj)}
              kayitSozlesmeleri={kayitSozlesmeleri}
              zorunluSozlesmeSayisi={zorunluSozlesmeler.length}
              onaylananSayisi={onaylananSayisi}
              sozlesmelerTamam={sozlesmelerTamam}
              okunanTurler={okunanTurler}
              onayliTurler={onayliTurler}
              sozlesmeOnayDegistir={(tur, onayli) =>
                setOnayliTurler((onceki) => ({ ...onceki, [tur]: onayli }))
              }
              sozlesmeOkuAc={(tur) => setAcikSozlesmeTuru(tur)}
              botTuzagi={kayitBotTuzagi}
              botTuzagiDegistir={setKayitBotTuzagi}
              yukleniyor={yukleniyor}
              kilitliMi={kayitKilidi.kilitliMi}
              kalanSaniye={kayitKilidi.kalanSaniye}
              onGonder={handleKayit}
            />
          )}
        </div>
      </div>

      <MutfakSifreKurtarmaPenceresi
        acik={sifreKurtarmaAcik}
        baslangicTelefon={telefon}
        kapat={() => setSifreKurtarmaAcik(false)}
      />

      <MutfakSozlesmeOkumaModali
        sozlesme={okunanSozlesme}
        kapat={() => setAcikSozlesmeTuru(null)}
        onaylaVeKapat={() => {
          if (acikSozlesmeTuru) {
            setOkunanTurler((onceki) => ({ ...onceki, [acikSozlesmeTuru]: true }));
            setOnayliTurler((onceki) => ({ ...onceki, [acikSozlesmeTuru]: true }));
          }
          setAcikSozlesmeTuru(null);
        }}
      />
    </div>
  );
};
