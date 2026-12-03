import { HukukiSozlesme, HukukiOnayLogu, CerezTercihleri } from './tipler';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import {
  koleksiyonGetir,
  koleksiyonuCanliDinle,
  belgeKaydet,
  belgeSil,
} from '@/src/veritabani/FirebaseKoleksiyonServisi';
import {
  hukukiDelilDamgalaVeKaydet,
  yeniDelilKimligiUret,
} from './hukukiDelilServisi';

const YEREL_SOZLESMELER_ANAHTARI = 'afyon_hukuki_sozlesmeler_v4';
const YEREL_LOGLAR_ANAHTARI = 'afyon_hukuki_onay_loglari_v2';
const YEREL_CEREZ_ANAHTARI = 'afyon_cerez_tercihleri_v1';
const SILINEN_SOZLESMELER_ANAHTARI = 'afyon_silinen_sozlesmeler_v1';

export const VARSAYILAN_SOZLESMELER: Record<string, HukukiSozlesme> = {
  mutfak_kayit_sozlesmesi: {
    tur: 'mutfak_kayit_sozlesmesi',
    baslik: 'Mutfak Üyelik Sözleşmesi',
    kisaBaslik: 'Mutfak Üyelik Sözleşmesi',
    versiyon: '1.1.0',
    guncellenmeTarihi: '2026-12-03',
    zorunluMu: true,
    konum: 'asci_basvuru',
    silinebilirMi: false,
    icerik: `MADDE 1 - TARAFLAR VE AMAÇ
İşbu Sözleşme, Afyon Ev Lezzetleri Platformu ile platforma "Ev Mutfağı" veya "Ticari Mutfak / İşletme" olarak üye olan Mutfak İşletmesi ("Mutfak") arasında akdedilmiştir.

MADDE 2 - HİJYEN, GIDA GÜVENLİĞİ VE YASAL BELGELER
2.1. Mutfak, hazırladığı tüm ürünlerde gıda güvenliği, hijyen kuralları ve taze malzeme kullanımına tam riayet edeceğini kabul ve taahhüt eder.
2.2. Siparişlerin paketlenmesinde gıdaya uygun, sızdırmaz ve temiz ambalajlar kullanılacak; ürünler teslimata hazır şekilde kuryeye teslim edilecektir.
2.3. Mutfak, statüsüne uygun yasal belgeleri (Ev Mutfağı için MEB Hijyen Belgesi ve Esnaf Vergi Muafiyeti; Ticari Mutfak için Hijyen Belgesi, Vergi Levhası ve İşletme/Gıda Kayıt Belgesi) eksiksiz bulundurmayı, varsa sisteme yüklemeyi ve eksik belge olması halinde en kısa sürede tamamlamayı taahhüt eder.

MADDE 3 - SİPARİŞ KABULÜ VE HAZIRLANMA SÜRELERİ
3.1. Mutfak, panel üzerinden kabul ettiği siparişleri belirtilen sürede eksiksiz ve sıcak şekilde hazırlamakla yükümlüdür.
3.2. Gecikme veya ürün kusurlarından kaynaklanan müşteri şikayetleri ve iade süreçlerinden ilgili Mutfak sorumludur.

MADDE 4 - KOMİSYON, HAKEDİŞ VE ÖDEMELER
4.1. Platform komisyon oranları ve hizmet koşulları Mutfak Paneli üzerinden şeffaf olarak gösterilir.
4.2. Tamamlanan siparişlere ait net hakedişler, Mutfağın panelde tanımladığı IBAN hesabına çekim talebi doğrultusunda aktarılır.

MADDE 5 - FESİH VE YETKİLİ MAHKEME
Gıda güvenliğini veya platform kurallarını ihlal eden mutfakların hesabı askıya alınabilir. İhtilaflarda Afyonkarahisar Mahkemeleri ve İcra Daireleri yetkilidir.`,
  },
  kurye_kayit_sozlesmesi: {
    tur: 'kurye_kayit_sozlesmesi',
    baslik: 'Kurye Taşıma ve Bağımsız Hizmet Sözleşmesi',
    kisaBaslik: 'Kurye Taşıma Sözleşmesi',
    versiyon: '1.0.0',
    guncellenmeTarihi: '2026-10-19',
    zorunluMu: true,
    konum: 'kurye_basvuru',
    silinebilirMi: false,
    icerik: `MADDE 1 - TARAFLAR
İşbu Sözleşme, Afyon Ev Lezzetleri Platformu ile platform üzerinden paket sipariş dağıtım hizmeti sunan "Kurye" arasında akdedilmiştir.

MADDE 2 - HİZMETİN KAPSAMI VE KURALLARI
2.1. Kurye, mutfaktan teslim aldığı sıcak/taze ev yemeklerini termal çantada, dökülmeden ve belirlenen tahmini sürede müşteriye teslim etmekle yükümlüdür.
2.2. Kurye, teslimat esnasında trafik kurallarına ve nezaket standartlarına eksiksiz riayet edecektir.
2.3. Teslimat sırasında müşteriden PIN kodu veya onay alınarak sipariş başarıyla tamamlanır.

MADDE 3 - SEFER BAŞINA HAKEDİŞ VE ÖDEMELER
3.1. Kurye, tamamlanan her başarılı teslimat için km ve paket başı belirlenen hak edişi kazanır.
3.2. Biriken bakiye, Kurye Paneli üzerinden talep edildiğinde kayıtlı banka hesabına aktarılır.

MADDE 4 - GÜVENLİK VE SORUMLULUK
Kuryenin kendi aracının muayene, sigorta ve ehliyet geçerliliğinden bizzat kendisi sorumludur.`,
  },
  kullanici_sozlesmesi: {
    tur: 'kullanici_sozlesmesi',
    baslik: 'Kullanıcı ve Üyelik Sözleşmesi',
    kisaBaslik: 'Kullanıcı Sözleşmesi',
    versiyon: '1.0.0',
    guncellenmeTarihi: '2026-10-19',
    zorunluMu: true,
    konum: 'kayit',
    silinebilirMi: false,
    icerik: `1. GENEL ŞARTLAR
Afyon Ev Lezzetleri platformuna üye olan veya sipariş veren her kullanıcı bu sözleşmeyi kabul etmiş sayılır.

2. HESAP GÜVENLİĞİ
Kullanıcı, hesabına ait telefon numarası ve şifrenin güvenliğinden kendisi sorumludur. Gerçek dışı veya başkasına ait telefon numarasıyla işlem yapılması hukuki ve cezai sorumluluk doğurur.

3. KULLANIM KURALLARI
Platform üzerinde asılsız sipariş vermek, kuryeyi kasıtlı olarak bekletmek veya teslimatı keyfi reddetmek kullanıcının hesabının kalıcı olarak engellenmesine ve yasal işlem başlatılmasına yol açar.`,
  },
  kvkk_aydinlatma: {
    tur: 'kvkk_aydinlatma',
    baslik: 'KVKK Aydınlatma ve Açık Rıza Metni',
    kisaBaslik: 'KVKK Aydınlatma Metni',
    versiyon: '1.0.0',
    guncellenmeTarihi: '2026-10-19',
    zorunluMu: true,
    konum: 'genel',
    silinebilirMi: false,
    icerik: `6698 Sayılı Kişisel Verilerin Korunması Kanunu (KVKK) uyarınca:
Veri Sorumlusu sıfatıyla Afyon Ev Lezzetleri olarak;
1. İŞLENEN KİŞİSEL VERİLER: Ad, Soyad, Cep Telefon Numarası, Teslimat Adresi, Sipariş Geçmişi, Cihaz IP ve Tarayıcı Bilgileri.
2. VERİ İŞLEME AMAÇLARI: Siparişlerin doğru adrese ulaştırılması, kurye koordinasyonu, yasal faturalandırma ve müşteri memnuniyeti analizi.
3. VERİ AKTARIMI: Verileriniz yalnızca siparişi hazırlayan Mutfak ile siparişi getiren Kurye'ye teslimatın ifası amacıyla sınırlı olarak aktarılır. Üçüncü şahıslara ticari amaçla satılamaz.
4. HAKLARINIZ: KVKK Madde 11 uyarınca dilediğiniz zaman verilerinizin silinmesini veya düzeltilmesini talep edebilirsiniz.`,
  },
  mesafeli_satis: {
    tur: 'mesafeli_satis',
    baslik: 'Mesafeli Satış Sözleşmesi',
    kisaBaslik: 'Mesafeli Satış Sözleşmesi',
    versiyon: '1.0.0',
    guncellenmeTarihi: '2026-10-19',
    zorunluMu: true,
    konum: 'siparis',
    silinebilirMi: false,
    icerik: `MADDE 1 - TARAFLAR
1.1. SATICI: Afyon Ev Lezzetleri Aracılık Platformu.
1.2. ALICI: Siparişi veren ve ödeme yükümlülüğü altına giren müşteri.

MADDE 2 - SÖZLEŞMENİN KONUSU
ALICI'nın platform üzerinden siparişini verdiği ev yemeklerinin satışı ve teslimi ile ilgili hak ve yükümlülüklerin saptanmasıdır.

MADDE 3 - CAYMA HAKKI İSTİSNASI
6502 sayılı Kanun uyarınca; çabuk bozulabilen taze sıcak yemeklerde cayma hakkı bulunmamaktadır.`,
  },
  cerez_politikasi: {
    tur: 'cerez_politikasi',
    baslik: 'Çerez (Cookie) Politikası',
    kisaBaslik: 'Çerez Politikası',
    versiyon: '1.0.0',
    guncellenmeTarihi: '2026-10-19',
    zorunluMu: false,
    konum: 'genel',
    silinebilirMi: false,
    icerik: `Afyon Ev Lezzetleri olarak sitemizde güvenli bir alışveriş deneyimi sunmak amacıyla zorunlu ve analitik çerezler kullanmaktayız.`,
  },
};

function firestoreSozlesmeleriniHaritayaCevir(
  fbSozlesmeler: HukukiSozlesme[]
): Record<string, HukukiSozlesme> {
  // Tek gerçek kaynak Firestore `sozlesmeler` koleksiyonudur; eski varsayılan başlık varsa sadeleşmiş ortak başlığa çevrilir.
  const harita: Record<string, HukukiSozlesme> = {};
  fbSozlesmeler.forEach((s) => {
    const turKodu = (s.tur || s.id || '').trim();
    if (!turKodu) return;
    const eskiVarsayilanBaslikMi =
      turKodu === 'mutfak_kayit_sozlesmesi' &&
      typeof s.baslik === 'string' &&
      s.baslik.includes('Ev Mutfağı & Aşçı İş Ortaklığı');
    harita[turKodu] = {
      ...s,
      tur: turKodu,
      baslik: eskiVarsayilanBaslikMi
        ? VARSAYILAN_SOZLESMELER.mutfak_kayit_sozlesmesi.baslik
        : s.baslik,
      kisaBaslik: eskiVarsayilanBaslikMi
        ? VARSAYILAN_SOZLESMELER.mutfak_kayit_sozlesmesi.kisaBaslik
        : s.kisaBaslik || s.baslik || turKodu,
      icerik: eskiVarsayilanBaslikMi
        ? VARSAYILAN_SOZLESMELER.mutfak_kayit_sozlesmesi.icerik
        : s.icerik,
      versiyon: s.versiyon || '1.0.0',
      zorunluMu: s.zorunluMu !== false,
    };
  });
  return harita;
}

export function mutfakKayitSozlesmeleriniFiltrele(
  harita: Record<string, HukukiSozlesme>,
  mutfakTuru?: 'ev_mutfagi' | 'ticari_restoran'
): HukukiSozlesme[] {
  const mutfakKonumlari = new Set(['asci_basvuru', 'mutfak', 'tumu', 'her_ikisi']);
  const genelMutfakRolleri = new Set(['mutfak', 'asci_basvuru', 'tumu']);
  const seciliRoller = new Set(
    mutfakTuru
      ? [...genelMutfakRolleri, mutfakTuru]
      : [...genelMutfakRolleri, 'ev_mutfagi', 'ticari_restoran']
  );

  const uygunlar = Object.values(harita).filter((s) => {
    if (s.aktifMi === false) return false;
    if (s.tur === 'cerez_politikasi') return false;

    const roller = Array.isArray(s.hedefRoller) ? s.hedefRoller : [];
    const paneller = Array.isArray(s.hedefPaneller) ? s.hedefPaneller : [];
    if (roller.length > 0 || paneller.length > 0) {
      return (
        roller.some((r) => seciliRoller.has(String(r).toLowerCase())) ||
        paneller.some((p) => mutfakKonumlari.has(String(p).toLowerCase()))
      );
    }

    const konum = String(s.konum || 'genel').toLowerCase();
    if (mutfakKonumlari.has(konum)) return true;
    if (konum === 'genel') return true;
    return false;
  });

  const oncelik = (tur: string): number => {
    if (tur === 'mutfak_kayit_sozlesmesi') return 1;
    if (tur === 'kvkk_aydinlatma') return 2;
    return 10;
  };

  return uygunlar.sort((a, b) => {
    const oa = typeof a.sira === 'number' ? a.sira : oncelik(a.tur);
    const ob = typeof b.sira === 'number' ? b.sira : oncelik(b.tur);
    if (oa !== ob) return oa - ob;
    return (a.baslik || '').localeCompare(b.baslik || '', 'tr');
  });
}

export const hukukiSozlesmeleriGetir = (): Record<string, HukukiSozlesme> => {
  try {
    const kayitli = localStorage.getItem(YEREL_SOZLESMELER_ANAHTARI);
    if (kayitli) {
      const parsed = JSON.parse(kayitli);
      if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Sözleşmeler yüklenemedi, varsayılanlar devrede:', e);
  }
  return VARSAYILAN_SOZLESMELER;
};

// Canlı Firestore'dan sözleşmeleri tek gerçek kaynak olarak çekip senkronize et
export const hukukiSozlesmeleriCanliSenkronizeEt = async (): Promise<Record<string, HukukiSozlesme>> => {
  if (canliFirebaseAktifMi()) {
    try {
      const fbSozlesmeler = await koleksiyonGetir<HukukiSozlesme>('sozlesmeler');
      if (fbSozlesmeler && fbSozlesmeler.length > 0) {
        const sozlesmeHaritasi = firestoreSozlesmeleriniHaritayaCevir(fbSozlesmeler);
        localStorage.setItem(YEREL_SOZLESMELER_ANAHTARI, JSON.stringify(sozlesmeHaritasi));
        return sozlesmeHaritasi;
      } else {
        // İlk tohumlama
        for (const anahtar of Object.keys(VARSAYILAN_SOZLESMELER)) {
          await belgeKaydet('sozlesmeler', anahtar, VARSAYILAN_SOZLESMELER[anahtar]);
        }
        localStorage.setItem(YEREL_SOZLESMELER_ANAHTARI, JSON.stringify(VARSAYILAN_SOZLESMELER));
        return VARSAYILAN_SOZLESMELER;
      }
    } catch (hata) {
      console.warn('Firebase sözleşme senkronizasyon hatası:', hata);
    }
  }
  return hukukiSozlesmeleriGetir();
};

export const hukukiSozlesmeleriCanliDinle = (
  geriCagirim: (sozlesmeler: Record<string, HukukiSozlesme>) => void
): (() => void) => {
  if (!canliFirebaseAktifMi()) {
    geriCagirim(hukukiSozlesmeleriGetir());
    return () => {};
  }

  return koleksiyonuCanliDinle<HukukiSozlesme>('sozlesmeler', (fbSozlesmeler) => {
    if (!fbSozlesmeler || fbSozlesmeler.length === 0) return;
    const harita = firestoreSozlesmeleriniHaritayaCevir(fbSozlesmeler);
    try {
      localStorage.setItem(YEREL_SOZLESMELER_ANAHTARI, JSON.stringify(harita));
    } catch {}
    geriCagirim(harita);
  });
};

export const sozlesmeGuncelle = (sozlesme: HukukiSozlesme): boolean => {
  try {
    const mevcut = hukukiSozlesmeleriGetir();
    const guncelSozlesme = {
      ...sozlesme,
      guncellenmeTarihi: new Date().toISOString().split('T')[0],
    };
    mevcut[sozlesme.tur] = guncelSozlesme;
    localStorage.setItem(YEREL_SOZLESMELER_ANAHTARI, JSON.stringify(mevcut));

    if (canliFirebaseAktifMi()) {
      belgeKaydet('sozlesmeler', sozlesme.tur, guncelSozlesme).catch(() => {});
    }
    return true;
  } catch (e) {
    console.error('Sözleşme güncellenemedi:', e);
    return false;
  }
};

export const yeniSozlesmeEkle = (
  sozlesme: Omit<HukukiSozlesme, 'guncellenmeTarihi' | 'silinebilirMi'>
): boolean => {
  try {
    const mevcut = hukukiSozlesmeleriGetir();
    const kod = sozlesme.tur.trim().toLowerCase().replace(/\s+/g, '_');
    const yeni: HukukiSozlesme = {
      ...sozlesme,
      tur: kod,
      guncellenmeTarihi: new Date().toISOString().split('T')[0],
      silinebilirMi: true,
    };
    mevcut[kod] = yeni;
    localStorage.setItem(YEREL_SOZLESMELER_ANAHTARI, JSON.stringify(mevcut));

    try {
      const silinenler: string[] = JSON.parse(
        localStorage.getItem(SILINEN_SOZLESMELER_ANAHTARI) || '[]'
      );
      const guncelSilinenler = silinenler.filter((s) => s !== kod);
      localStorage.setItem(SILINEN_SOZLESMELER_ANAHTARI, JSON.stringify(guncelSilinenler));
    } catch {}

    if (canliFirebaseAktifMi()) {
      belgeKaydet('sozlesmeler', kod, yeni).catch(() => {});
    }
    return true;
  } catch (e) {
    console.error('Yeni sözleşme eklenemedi:', e);
    return false;
  }
};

export const sozlesmeSil = (tur: string): boolean => {
  try {
    const mevcut = hukukiSozlesmeleriGetir();
    if (mevcut[tur] && mevcut[tur].silinebilirMi !== false) {
      delete mevcut[tur];
      localStorage.setItem(YEREL_SOZLESMELER_ANAHTARI, JSON.stringify(mevcut));

      try {
        const silinenler: string[] = JSON.parse(
          localStorage.getItem(SILINEN_SOZLESMELER_ANAHTARI) || '[]'
        );
        if (!silinenler.includes(tur)) {
          silinenler.push(tur);
          localStorage.setItem(SILINEN_SOZLESMELER_ANAHTARI, JSON.stringify(silinenler));
        }
      } catch {}

      if (canliFirebaseAktifMi()) {
        belgeSil('sozlesmeler', tur).catch((err) => {
          console.warn('Firebase sözleşme silme uyarısı:', err);
        });
      }
      return true;
    }
    return false;
  } catch (e) {
    console.error('Sözleşme silinemedi:', e);
    return false;
  }
};

export const hukukiLoglariGetir = (): HukukiOnayLogu[] => {
  try {
    const kayitli = localStorage.getItem(YEREL_LOGLAR_ANAHTARI);
    if (kayitli) {
      return JSON.parse(kayitli);
    }
  } catch (e) {
    console.warn('Loglar yüklenemedi:', e);
  }
  return [];
};

export const hukukiLoglariCanliGetir = async (): Promise<HukukiOnayLogu[]> => {
  if (canliFirebaseAktifMi()) {
    try {
      const fbLoglar = await koleksiyonGetir<HukukiOnayLogu>('hukuki_onay_loglari');
      if (fbLoglar && fbLoglar.length > 0) {
        fbLoglar.sort((a, b) => (b.kimlik > a.kimlik ? 1 : -1));
        localStorage.setItem(YEREL_LOGLAR_ANAHTARI, JSON.stringify(fbLoglar));
        return fbLoglar;
      }
    } catch {}
  }
  return hukukiLoglariGetir();
};

export const hukukiLogKaydet = (
  logVerisi: Omit<HukukiOnayLogu, 'kimlik' | 'tarihSaat' | 'ipAdresi' | 'cihazBilgisi'> & {
    sozlesmeIcerigi?: string;
  }
): HukukiOnayLogu => {
  const kimlik = yeniDelilKimligiUret();
  const cihazBilgisi =
    typeof navigator !== 'undefined' && navigator.userAgent
      ? navigator.userAgent.substring(0, 120)
      : 'Bilinmeyen İstemci';

  const onizlemeLog: HukukiOnayLogu = {
    kimlik,
    tarihSaat: new Date().toLocaleString('tr-TR'),
    ipAdresi: 'bekleniyor',
    cihazBilgisi,
    ...logVerisi,
  };

  hukukiDelilDamgalaVeKaydet({
    kimlik,
    sozlesmeTuru: logVerisi.sozlesmeTuru,
    sozlesmeVersiyonu: logVerisi.sozlesmeVersiyonu,
    islemTuru: logVerisi.islemTuru,
    onaylandiMi: logVerisi.onaylandiMi,
    sozlesmeIcerigi: logVerisi.sozlesmeIcerigi,
    ilgiliKayitId: logVerisi.ilgiliKayitId,
    kullaniciKimlik: logVerisi.kullaniciKimlik,
    kullaniciTelefon: logVerisi.kullaniciTelefon,
    kullaniciAdSoyad: logVerisi.kullaniciAdSoyad,
    ekDetay: logVerisi.ekDetay,
  }).catch((e) => {
    console.warn('Hukuki zaman damgası kaydı tamamlanamadı:', e);
  });

  return onizlemeLog;
};

export const cerezTercihleriniGetir = (): CerezTercihleri | null => {
  try {
    const kayitli = localStorage.getItem(YEREL_CEREZ_ANAHTARI);
    if (kayitli) {
      return JSON.parse(kayitli);
    }
  } catch (e) {
    console.warn('Çerez tercihleri okunamadı:', e);
  }
  return null;
};

export const cerezTercihleriniKaydet = (tercihler: CerezTercihleri): void => {
  try {
    localStorage.setItem(YEREL_CEREZ_ANAHTARI, JSON.stringify(tercihler));
    hukukiLogKaydet({
      sozlesmeTuru: 'cerez_politikasi',
      sozlesmeVersiyonu: '1.0.0',
      islemTuru: 'cerez_onayi',
      onaylandiMi: tercihler.onaylandi,
    });
  } catch (e) {
    console.error('Çerez tercihleri kaydedilemedi:', e);
  }
};
