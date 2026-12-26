import { MARIADB_API_URL, phpApiBasliklariOlustur } from '@/src/veritabani/MariaDBApiServisi';

export type AbonelikProgramDurumu =
  | 'mutfak_onayi_bekliyor'
  | 'odeme_bekliyor'
  | 'aktif'
  | 'reddedildi'
  | 'iptal_edildi'
  | 'tamamlandi'
  | 'donduruldu'
  | string;

export interface YemekAboneligiAyarlari {
  id?: string;
  aktif_mi?: boolean | number | string;
  mesaj?: string;
  guncellenme_tarihi?: string;
}

export interface AbonelikYemekKalemi {
  yemek_id?: string;
  ad: string;
  adet: number;
  porsiyon_notu?: string;
}

export interface AbonelikGunKaydi {
  id?: string;
  tarih: string;
  gun_adi?: string;
  ogun_saati: string;
  ogun_adi?: string;
  durum: string;
  donduruldu_mu: boolean;
  teslimat_tipi?: string;
  yemekler: AbonelikYemekKalemi[];
}

export interface YemekAbonelikProgrami {
  id: string;
  program_kodu?: string;
  mutfak_id: string;
  musteri_id?: string;
  musteri_adi: string;
  musteri_telefon?: string;
  baslik: string;
  durum: AbonelikProgramDurumu;
  baslangic_tarihi?: string;
  bitis_tarihi?: string;
  teslimat_tipi: string;
  teslimat_adresi?: string;
  ogun_saatleri: string[];
  secili_gunler: string[];
  toplam_tutar: number;
  net_tutar: number;
  musteri_notu?: string;
  mutfak_notu?: string;
  olusturma_tarihi?: string;
  gunler: AbonelikGunKaydi[];
  hamVeri?: any;
}

export interface GunlukUretimSatiri {
  anahtar: string;
  program_id: string;
  program_baslik: string;
  musteri_adi: string;
  tarih: string;
  ogun_saati: string;
  teslimat_tipi: string;
  donduruldu_mu: boolean;
  yemekler: AbonelikYemekKalemi[];
}

export interface GunlukUretimGunu {
  tarih: string;
  tarihEtiketi: string;
  bugunMu: boolean;
  satirlar: GunlukUretimSatiri[];
  toplamAktifPorsiyon: number;
  dondurulanOgunSayisi: number;
  yemekOzetleri: Array<{ ad: string; toplamAdet: number }>;
}

function yemekKalemleriniCoz(kaynak: any): AbonelikYemekKalemi[] {
  const hamListe =
    kaynak?.yemekler ||
    kaynak?.kalemler ||
    kaynak?.elemanlar ||
    kaynak?.urunler ||
    kaynak?.ogeler ||
    [];
  if (!Array.isArray(hamListe)) return [];
  return hamListe
    .map((k: any) => ({
      yemek_id: k?.yemek_id || k?.urun_id || k?.id,
      ad: String(k?.ad || k?.yemek_adi || k?.isim || k?.baslik || 'Ev Yemeği').trim(),
      adet: Math.max(1, Number(k?.adet ?? k?.porsiyon ?? k?.miktar ?? 1) || 1),
      porsiyon_notu: k?.not || k?.porsiyon_notu || undefined,
    }))
    .filter((k) => Boolean(k.ad));
}

function gunKaydiniCoz(hamGun: any, varsayilanTeslimat: string): AbonelikGunKaydi {
  const hamDurum = String(hamGun?.durum || hamGun?.gun_durumu || 'planlandi')
    .toLowerCase()
    .trim();
  const dondurulduMu =
    hamDurum === 'donduruldu' ||
    hamGun?.donduruldu_mu === true ||
    hamGun?.donduruldu === true ||
    hamGun?.donduruldu === 1;

  const tarih = String(
    hamGun?.tarih || hamGun?.teslimat_tarihi || hamGun?.gun_tarihi || ''
  ).slice(0, 10);
  const ogunSaati = String(
    hamGun?.ogun_saati || hamGun?.saat || hamGun?.teslimat_saati || '12:30'
  ).trim();

  return {
    id: hamGun?.id ? String(hamGun.id) : undefined,
    tarih,
    gun_adi: hamGun?.gun_adi || hamGun?.gun || undefined,
    ogun_saati: ogunSaati,
    ogun_adi: hamGun?.ogun_adi || hamGun?.ogun || undefined,
    durum: dondurulduMu ? 'donduruldu' : hamDurum || 'planlandi',
    donduruldu_mu: dondurulduMu,
    teslimat_tipi: String(hamGun?.teslimat_tipi || varsayilanTeslimat || 'adrese_teslimat'),
    yemekler: yemekKalemleriniCoz(hamGun),
  };
}

export function abonelikProgramiNormalizeEt(ham: any): YemekAbonelikProgrami {
  const id = String(ham?.id || ham?.program_id || ham?.kimlik || '');
  const teslimatTipi = String(ham?.teslimat_tipi || ham?.teslimatTipi || 'adrese_teslimat');

  const hamGunListesi =
    ham?.gunler ||
    ham?.takvim ||
    ham?.program_gunleri ||
    ham?.ogunler ||
    ham?.plan ||
    [];
  const gunler: AbonelikGunKaydi[] = Array.isArray(hamGunListesi)
    ? hamGunListesi.map((g) => gunKaydiniCoz(g, teslimatTipi))
    : [];

  const programYemekleri = yemekKalemleriniCoz(ham);
  if (gunler.length > 0 && programYemekleri.length > 0) {
    gunler.forEach((g) => {
      if (g.yemekler.length === 0) {
        g.yemekler = programYemekleri;
      }
    });
  }

  const ogunSaatleriSet = new Set<string>();
  if (Array.isArray(ham?.ogun_saatleri)) {
    ham.ogun_saatleri.forEach((s: any) => {
      if (typeof s === 'string' && s.trim()) ogunSaatleriSet.add(s.trim());
    });
  } else if (typeof ham?.ogun_saati === 'string' && ham.ogun_saati.trim()) {
    ogunSaatleriSet.add(ham.ogun_saati.trim());
  }
  gunler.forEach((g) => {
    if (g.ogun_saati) ogunSaatleriSet.add(g.ogun_saati);
  });

  const seciliGunlerSet = new Set<string>();
  if (Array.isArray(ham?.secili_gunler)) {
    ham.secili_gunler.forEach((g: any) => {
      if (typeof g === 'string' && g.trim()) seciliGunlerSet.add(g.trim());
    });
  } else {
    gunler.forEach((g) => {
      if (g.gun_adi) seciliGunlerSet.add(g.gun_adi);
      else if (g.tarih) seciliGunlerSet.add(g.tarih);
    });
  }

  const toplamTutar = Math.max(0, Number(ham?.toplam_tutar ?? ham?.tutar ?? 0) || 0);
  const netTutar = Math.max(
    0,
    Number(ham?.net_tutar ?? ham?.mutfak_net_tutar ?? ham?.hakedis_tutari ?? toplamTutar) || 0
  );

  return {
    id,
    program_kodu: ham?.program_kodu || ham?.kod || (id ? id.slice(0, 8).toUpperCase() : undefined),
    mutfak_id: String(ham?.mutfak_id || ham?.mutfakId || ''),
    musteri_id: ham?.musteri_id || ham?.musteriId,
    musteri_adi: String(ham?.musteri_adi || ham?.musteriAdi || 'Değerli Müşteri'),
    musteri_telefon: ham?.musteri_telefon || ham?.telefon,
    baslik: String(ham?.baslik || ham?.program_adi || 'Yemek Aboneliği Programı'),
    durum: String(ham?.durum || 'mutfak_onayi_bekliyor').toLowerCase().trim(),
    baslangic_tarihi: ham?.baslangic_tarihi,
    bitis_tarihi: ham?.bitis_tarihi,
    teslimat_tipi: teslimatTipi,
    teslimat_adresi: ham?.teslimat_adresi || ham?.adres,
    ogun_saatleri: Array.from(ogunSaatleriSet),
    secili_gunler: Array.from(seciliGunlerSet),
    toplam_tutar: toplamTutar,
    net_tutar: netTutar,
    musteri_notu: ham?.musteri_notu || ham?.not,
    mutfak_notu: ham?.mutfak_notu,
    olusturma_tarihi: ham?.olusturma_tarihi || ham?.tarih,
    gunler,
    hamVeri: ham,
  };
}

export async function abonelikProgramlariniGetir(mutfakId: string): Promise<{
  basarili: boolean;
  programlar: YemekAbonelikProgrami[];
  hata?: string;
}> {
  if (!mutfakId) {
    return { basarili: false, programlar: [], hata: 'Mutfak kimliği bulunamadı.' };
  }

  try {
    const yanit = await fetch(`${MARIADB_API_URL}?islem=abonelik_programlari_getir`, {
      method: 'POST',
      headers: phpApiBasliklariOlustur(true, 'mutfak'),
      body: JSON.stringify({ mutfak_id: mutfakId }),
    });

    const metin = await yanit.text();
    let json: any = null;
    try {
      json = metin ? JSON.parse(metin) : null;
    } catch {
      return {
        basarili: false,
        programlar: [],
        hata: `Sunucu yanıtı okunamadı (HTTP ${yanit.status}).`,
      };
    }

    if (!yanit.ok || json?.durum === 'hata') {
      return {
        basarili: false,
        programlar: [],
        hata: json?.mesaj || `Abonelikler alınamadı (HTTP ${yanit.status}).`,
      };
    }

    const hamListe =
      json?.programlar ||
      json?.veriler ||
      json?.data ||
      (Array.isArray(json?.veri) ? json.veri : []);

    const programlar = Array.isArray(hamListe)
      ? hamListe.map((item) => abonelikProgramiNormalizeEt(item))
      : [];

    return { basarili: true, programlar };
  } catch (hata: any) {
    return {
      basarili: false,
      programlar: [],
      hata: hata?.message || 'Sunucuya bağlanılamadı.',
    };
  }
}

export async function abonelikDurumGuncelle(parametreler: {
  program_id: string;
  durum: 'odeme_bekliyor' | 'reddedildi';
  mutfak_notu?: string;
}): Promise<{ basarili: boolean; mesaj?: string }> {
  try {
    const govde: Record<string, string> = {
      program_id: parametreler.program_id,
      durum: parametreler.durum,
    };
    if (parametreler.mutfak_notu !== undefined) {
      govde.mutfak_notu = parametreler.mutfak_notu.trim();
    }

    const yanit = await fetch(`${MARIADB_API_URL}?islem=abonelik_durum_guncelle`, {
      method: 'POST',
      headers: phpApiBasliklariOlustur(true, 'mutfak'),
      body: JSON.stringify(govde),
    });

    const json = await yanit.json().catch(() => null);
    if (!yanit.ok || json?.durum === 'hata') {
      return {
        basarili: false,
        mesaj: json?.mesaj || `Durum güncellenemedi (HTTP ${yanit.status}).`,
      };
    }

    return {
      basarili: true,
      mesaj: json?.mesaj || 'Abonelik durumu güncellendi.',
    };
  } catch (hata: any) {
    return {
      basarili: false,
      mesaj: hata?.message || 'Durum güncelleme bağlantısı kurulamadı.',
    };
  }
}

function istanbulBugunTarihKodu(): string {
  try {
    const parcalar = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Istanbul',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());
    const yil = parcalar.find((p) => p.type === 'year')?.value;
    const ay = parcalar.find((p) => p.type === 'month')?.value;
    const gun = parcalar.find((p) => p.type === 'day')?.value;
    if (yil && ay && gun) return `${yil}-${ay}-${gun}`;
  } catch {}
  return new Date().toISOString().slice(0, 10);
}

function tarihEtiketiOlustur(tarihKodu: string, bugunKodu: string): string {
  if (!tarihKodu) return 'Tarih Belirtilmedi';
  const parsed = new Date(`${tarihKodu}T12:00:00`);
  const formatli = Number.isNaN(parsed.getTime())
    ? tarihKodu
    : parsed.toLocaleDateString('tr-TR', {
        day: 'numeric',
        month: 'long',
        weekday: 'long',
      });
  if (tarihKodu === bugunKodu) return `Bugün • ${formatli}`;
  return formatli;
}

export function gunlukUretimTakvimiOlustur(
  aktifProgramlar: YemekAbonelikProgrami[]
): GunlukUretimGunu[] {
  const bugun = istanbulBugunTarihKodu();
  const gunHaritasi = new Map<string, GunlukUretimSatiri[]>();

  aktifProgramlar.forEach((program) => {
    program.gunler.forEach((gun, idx) => {
      const tarih = gun.tarih || program.baslangic_tarihi || bugun;
      if (tarih < bugun) return;

      const satir: GunlukUretimSatiri = {
        anahtar: `${program.id}_${tarih}_${gun.ogun_saati}_${idx}`,
        program_id: program.id,
        program_baslik: program.baslik,
        musteri_adi: program.musteri_adi,
        tarih,
        ogun_saati: gun.ogun_saati || '12:30',
        teslimat_tipi: gun.teslimat_tipi || program.teslimat_tipi,
        donduruldu_mu: gun.donduruldu_mu || gun.durum === 'donduruldu',
        yemekler: gun.yemekler,
      };

      const liste = gunHaritasi.get(tarih) || [];
      liste.push(satir);
      gunHaritasi.set(tarih, liste);
    });
  });

  return Array.from(gunHaritasi.entries())
    .sort(([t1], [t2]) => t1.localeCompare(t2))
    .map(([tarih, satirlar]) => {
      const siraliSatirlar = [...satirlar].sort((a, b) =>
        a.ogun_saati.localeCompare(b.ogun_saati)
      );

      let toplamAktifPorsiyon = 0;
      let dondurulanOgunSayisi = 0;
      const yemekSayaci = new Map<string, number>();

      siraliSatirlar.forEach((s) => {
        if (s.donduruldu_mu) {
          dondurulanOgunSayisi += 1;
          return;
        }
        s.yemekler.forEach((y) => {
          toplamAktifPorsiyon += y.adet;
          yemekSayaci.set(y.ad, (yemekSayaci.get(y.ad) || 0) + y.adet);
        });
      });

      const yemekOzetleri = Array.from(yemekSayaci.entries())
        .map(([ad, toplamAdet]) => ({ ad, toplamAdet }))
        .sort((a, b) => b.toplamAdet - a.toplamAdet);

      return {
        tarih,
        tarihEtiketi: tarihEtiketiOlustur(tarih, bugun),
        bugunMu: tarih === bugun,
        satirlar: siraliSatirlar,
        toplamAktifPorsiyon,
        dondurulanOgunSayisi,
        yemekOzetleri,
      };
    });
}
