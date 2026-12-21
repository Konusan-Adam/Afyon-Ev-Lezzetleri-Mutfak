export interface MutfakTipi {
  id: string;
  ad: string;
  mutfak_adi?: string;
  aciklama?: string;
  adres?: string;
  ilce?: string;
  mahalle?: string;
  min_siparis_tutari?: number;
  teslimat_ucreti?: number;
  puan: number;
  degerlendirme_sayisi?: number;
  gorsel_url?: string;
  kapak_konum_x?: number;
  kapak_konum_y?: number;
  kapak_yakinlastirma?: number;
  hijyen_onayli_mi?: boolean;
  esnaf_muafiyet_onayli_mi?: boolean;
  gida_kayit_onayli_mi?: boolean;
  onayli_mi?: boolean;
  onay_durumu?: string;
  acik_mi?: boolean;
  calisma_saatleri?: string;
  hazirlanma_suresi?: string;
  belgeler?: any;
  tip?: string;
  calisma_modeli?: 'sube_tedarikcisi' | 'sadece_site_uygulama' | 'her_ikisi' | string;
  askida_mi?: boolean;
  komisyon_orani?: number;
  komisyonOrani?: number;
  platform_sabit_ucret?: number;
  platformSabitUcret?: number;
  giris_ucreti?: number;
  girisUcreti?: number;
  girisUcretiDurumu?: 'hakedisten_kesilecek' | 'odendi' | 'muaf';
  giris_ucreti_durumu?: 'hakedisten_kesilecek' | 'odendi' | 'muaf';
}

export interface YemekTipi {
  id: string;
  mutfak_id: string;
  baslik: string;
  aciklama: string;
  fiyat: number;
  birim?: string; // Porsiyon, Adet, Kg, Gram, Litre, Dilim, Tepsi, Kavanoz, Tabak, Paket
  gunluk_stok?: number;
  kalan_stok?: number;
  sinirsiz_stok?: boolean;
  kategori: string;
  alt_kategori?: string;
  gorsel_url: string;
  populer?: boolean;
  puan: number;
  hazirlanma_suresi?: string;
  stokta_var_mi?: boolean;
  secenek_gruplari?: any[];
  tukendi_mi?: boolean;
  onay_durumu?: string;
  onayli_mi?: boolean;
  tarif?: string;
  malzemeler?: string[];
  alerjenler?: string[];
  kalori_bilgisi?: {
    kalori: number;
    protein?: number;
    karbonhidrat?: number;
    yag?: number;
    porsiyon_bilgisi?: string;
  };
  otomatik_besin_onaylandi?: boolean;
}

export interface CokluMenuKalemiTipi {
  id: string;
  sira: number;
  ad: string;
  aciklama: string;
  fiyat: number;
  gorsel_url: string;
  not_izinli_mi?: boolean;
  varsayilan_secili?: boolean;
  zorunlu_mu?: boolean;
  tarif?: string;
  malzemeler?: string[];
  alerjenler?: string[];
  kalori_bilgisi?: {
    kalori: number;
    protein?: number;
    karbonhidrat?: number;
    yag?: number;
    porsiyon_bilgisi?: string;
  };
}

export interface CokluMenuTipi {
  id: string;
  mutfak_id: string;
  mutfak_adi?: string;
  baslik: string;
  aciklama?: string;
  fiyat_tipi: 'paket' | 'kalem_toplam';
  fiyat: number;
  birim?: string;
  malzemeler?: string[];
  alerjenler?: string[];
  kategori?: string;
  hazirlanma_suresi?: string;
  kapak_gorselleri: string[];
  kalemler: CokluMenuKalemiTipi[];
  stokta_var_mi?: boolean;
  tukendi_mi?: boolean;
  onay_durumu?: string;
  onayli_mi?: boolean;
  olusturma_tarihi?: string;
  guncellenme_tarihi?: string;
}

export interface KategoriTipi {
  id: string;
  ad: string;
  slug: string;
  ikon: string;
  aciklama?: string;
  sira?: number;
}

export interface KampanyaTipi {
  id: string;
  baslik: string;
  aciklama: string;
  gorsel_url: string;
  gorselTipi?: 'arka_plan' | 'sag_taraf';
  link: string;
  aktif_mi: boolean;
}

export interface SepetElemaniTipi {
  id: string;
  yemek: YemekTipi;
  adet: number;
  birim_fiyat: number;
}

export type Yemek = YemekTipi;
export type Mutfak = MutfakTipi;

export interface OrtakSepet {
  kimlik: string;
  sepet_kodu: string;
  olusturan_musteri_kimligi: string;
  durum: 'aktif' | 'siparis_verildi' | 'iptal';
  olusturulma_tarihi?: string;
}

export interface OrtakSepetKatilimci {
  kimlik: string;
  ortak_sepet_kimligi: string;
  katilimci_adi: string;
  katilma_tarihi?: string;
}

export interface OrtakSepetElemani {
  kimlik: string;
  ortak_sepet_kimligi: string;
  ekleyen_katilimci_adi?: string;
  katilimci_adi?: string;
  katilimci_kimligi?: string;
  yemek_kimligi: string;
  yemek_basligi?: string;
  adet: number;
  birim_fiyat?: number;
  fiyat: number;
  yemek?: YemekTipi;
}

export interface MusteriAdresi {
  id?: string;
  kimlik?: string;
  musteri_kimligi?: string;
  baslik?: string;
  adres_basligi?: string;
  adres_tarifi?: string;
  acik_adres_tarifi?: string;
  mahalle?: string;
  cadde_sokak?: string;
  ilce?: string;
  il?: string;
  bina_no?: string;
  kat?: string;
  daire_no?: string;
  telefon?: string;
  varsayilan_mi?: boolean;
  olusturma_tarihi?: string;
  enlem?: number;
  boylam?: number;
}

export interface GelAlSubesi {
  id?: string;
  kimlik?: string;
  ad: string;
  adres: string;
  ilce?: string;
  mahalle?: string;
  telefon?: string;
  acik_mi?: boolean;
  calisma_saatleri?: string;
  hazirlanma_suresi?: string;
  enlem?: number;
  boylam?: number;
}

export interface Kullanici {
  id?: string;
  kimlik?: string;
  mutfak_id?: string;
  sube_id?: string;
  ad_soyad: string;
  telefon: string;
  eposta?: string;
  rol: string;
  isletme_adi?: string;
  arac_tipi?: string;
  plaka?: string;
  ilce?: string;
  adres?: string;
  calisma_modeli?: 'sube_tedarikcisi' | 'sadece_site_uygulama' | 'her_ikisi' | string;
  hijyen_belgesi_durumu?: 'var' | 'alacagim' | 'evet' | 'hayir_alacagim' | string;
  esnaf_muafiyet_durumu?: 'var' | 'alacagim' | 'evet' | 'hayir_alacagim' | string;
  gida_kayit_durumu?: 'var' | 'alacagim' | string;
  hijyen_onayli_mi?: boolean;
  esnaf_muafiyet_onayli_mi?: boolean;
  gida_kayit_onayli_mi?: boolean;
  onayli_mi?: boolean;
  guvenlik_sorusu?: string;
  guvenlik_cevabi?: string;
  olusturma_tarihi?: string;
}

export type KullaniciRolu = 'musteri' | 'asci' | 'kurye' | 'yonetici' | 'ev_mutfagi' | 'ticari_restoran' | string;

export interface SepetElemani {
  id: string;
  musteri_id?: string;
  yemek_id?: string;
  yemek?: YemekTipi;
  adet: number;
  birim_fiyat: number;
  secilen_ekstralar?: any[];
  mutfak_id?: string;
  mutfak?: MutfakTipi;
  eklenme_tarihi?: string;
}

export interface FiltreKriterleri {
  aramaMetni?: string;
  kategori?: string;
  altKategori?: string;
  minPuan?: number;
  minFiyat?: number;
  maxFiyat?: number;
  maksFiyat?: number;
  sadecePopuler?: boolean;
  siralama?: 'varsayilan' | 'fiyat_artan' | 'fiyat_azalan' | 'puan_azalan';
}

export interface KuryeCanliKonumVerisi {
  kimlik?: string;
  siparis_id: string;
  kurye_id?: string;
  enlem: number;
  boylam: number;
  kurye_adi: string;
  kurye_telefon: string;
  arac_tipi?: string;
  plaka?: string;
  tahmini_dakika?: number;
  kalan_dakika?: number;
  kalan_metre?: number;
  anlik_hiz_kmh?: number;
  tamamlandi_mi?: boolean;
  guncellenme_zamani?: string;
  guncellenme_tarihi?: string;
}
export interface KuryeAyarlari {
  id: string; // 'genel_ayarlar' ID'si olacak
  taban_ucret: number;
  km_basi_ucret: number;
  elektrikli_bonusu: number;
  yagmurlu_hava_carpani: number;
  gece_vardiyasi_primi: number;
  ucretsiz_teslimat_aktif?: boolean;
  ucretsiz_teslimat_esigi?: number;
}

export interface KomisyonAyarTipi {
  id: string; // 'genel_komisyon' veya mutfakId bazlı
  tip: 'genel' | 'mutfak' | 'kategori' | 'urun';
  hedefId?: string; // Mutfak ID, Kategori ID veya Yemek ID
  oran: number; // Yüzde oranı (örneğin 15 için %15)
  platformSabitUcret?: number; // Ek hizmet bedeli
  girisUcreti?: number;
  giris_ucreti?: number;
  girisUcretiDurumu?: 'hakedisten_kesilecek' | 'odendi' | 'muaf';
  giris_ucreti_durumu?: 'hakedisten_kesilecek' | 'odendi' | 'muaf';
  aktif_mi: boolean;
  olusturma_tarihi?: string;
  guncellenme_tarihi?: string;
}

export interface KacirilanSiparisKalemiTipi {
  id?: string;
  ad: string;
  adet: number;
  birim_fiyat?: number;
  toplam_fiyat?: number;
  birim?: string;
  gorsel_url?: string;
}

export interface KacirilanSiparisTipi {
  id: string;
  mutfak_id: string;
  mutfak_adi?: string;
  sepet_tutari: number;
  toplam_tutar?: number;
  musteri_adi_maskeli: string;
  musteri_telefon_maskeli: string;
  teslimat_mahalle: string;
  kalemler: KacirilanSiparisKalemiTipi[];
  sebep?: string;
  olusturma_tarihi: string;
}

export type TopluSiparisDurumu = 'acik' | 'kismi_alindi' | 'tamamlandi' | 'kapali' | 'iptal';

export interface TopluSiparisKalemTipi {
  ad: string;
  miktar: number;
  birim?: string;
  birim_fiyat?: number;
  not?: string;
}

export interface TopluSiparisTalebiTipi {
  id: string;
  urun_adi: string;
  kategori?: string;
  olcu_birimi: string;
  min_gramaj: number;
  standart_aciklama: string;
  aciklama?: string;
  siparis_notu?: string;
  kalemler?: TopluSiparisKalemTipi[];
  toplam_miktar: number;
  kalan_miktar: number;
  birim_fiyat: number;
  teslim_tarihi: string;
  teslim_saati?: string;
  mahalle: string;
  durum: TopluSiparisDurumu | string;
  odeme_durumu?: string;
  olusturma_tarihi?: string;
}

export type TopluSiparisPayDurumu =
  | 'ustlenildi'
  | 'hazirlaniyor'
  | 'teslime_hazir'
  | 'teslim_edildi';

export interface TopluSiparisPayiTipi {
  id: string;
  talep_id: string;
  mutfak_id: string;
  mutfak_adi?: string;
  urun_adi: string;
  kategori?: string;
  olcu_birimi: string;
  min_gramaj?: number;
  standart_aciklama?: string;
  aciklama?: string;
  siparis_notu?: string;
  kalemler?: TopluSiparisKalemTipi[];
  toplam_miktar?: number;
  alinan_miktar: number;
  ustlenilen_miktar?: number;
  miktar?: number;
  birim_fiyat: number;
  toplam_tutar: number;
  toplam_hakedis?: number;
  brut_hakedis?: number;
  hakedis_tutari: number;
  teslim_tarihi: string;
  teslim_saati?: string;
  mahalle: string;
  durum: TopluSiparisPayDurumu;
  odeme_durumu?: string;
  standart_onaylandi_mi: boolean;
  olusturma_tarihi?: string;
  guncellenme_zamani?: string;
}

export type SistemBildirimOnceligi = 'dusuk' | 'normal' | 'yuksek' | 'acil' | string;

export interface SistemBildirimiTipi {
  id: string;
  baslik: string;
  mesaj: string;
  hedef_rol: string;
  hedef_id?: string;
  aktif: boolean;
  oncelik: SistemBildirimOnceligi;
  tiklama_eylemi?: string;
  baslangic_tarihi?: string;
  bitis_tarihi?: string;
  olusturma_tarihi?: string;
  guncellenme_zamani?: string;
}

export interface SistemBildirimOkumaTipi {
  id: string;
  bildirim_id: string;
  mutfak_id: string;
  okundu_mu?: number | boolean;
  okunma_tarihi?: string;
}
