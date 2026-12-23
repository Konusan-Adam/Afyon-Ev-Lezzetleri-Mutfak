import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import {
  belgeKaydet,
  koleksiyonGetir,
  koleksiyonFiltreliGetir,
  belgeGetir,
} from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { yerelSiparisDurumGuncelle } from '@/src/MalzemeCekmeceleri/useMusteriSiparisleri';
import { patronBildirimiEkle } from '@/src/MalzemeCekmeceleri/PatronBildirimServisi';
import { hukukiDelilDamgalaVeKaydet } from '@/src/MalzemeCekmeceleri/HukukVeSozlesmeler/hukukiDelilServisi';
import {
  hakedisHareketiYazVeyaGuncelle,
  siparisHakedisHesapla,
} from '@/src/MalzemeCekmeceleri/HakedisServisi';
import { KomisyonAyarTipi } from '@/src/veritabani/VeriTipleri';

async function eslesenSiparisDokumanlariniBul(
  siparisId: string,
  siparisKodu?: string
): Promise<any[]> {
  const harita = new Map<string, any>();

  if (siparisId) {
    const dogrudan = await belgeGetir<any>('siparisler', siparisId);
    if (dogrudan?.id) harita.set(dogrudan.id, dogrudan);
  }
  if (siparisKodu && siparisKodu !== siparisId) {
    const kodIleDoc = await belgeGetir<any>('siparisler', siparisKodu);
    if (kodIleDoc?.id) harita.set(kodIleDoc.id, kodIleDoc);
  }

  const kodAdaylari = Array.from(new Set([siparisId, siparisKodu].filter(Boolean) as string[]));
  if (kodAdaylari.length > 0) {
    const kodEslesmeleri = await koleksiyonFiltreliGetir<any>(
      'siparisler',
      'siparis_kodu',
      'in',
      kodAdaylari,
      5
    );
    kodEslesmeleri.forEach((doc) => {
      if (doc?.id) harita.set(doc.id, doc);
    });
  }

  return Array.from(harita.values());
}

export interface MutfakKuryeTeslimBilgisi {
  kuryeId?: string;
  kuryeAdi?: string;
  kuryeTelefon?: string;
  kuryePlaka?: string;
}

export async function mutfakSiparisDurumuGuncelle(
  siparisId: string,
  yeniDurum:
    | 'beklemede'
    | 'hazirlaniyor'
    | 'paketlendi'
    | 'teslime_hazir'
    | 'kuryede'
    | 'yolda'
    | 'teslim_edildi',
  dakika: number,
  ozelAciklama?: string,
  siparisKodu?: string,
  kuryeId?: string,
  kuryeBilgisi?: MutfakKuryeTeslimBilgisi
) {
  const aktifKuryeAdi = kuryeBilgisi?.kuryeAdi;
  const varsayilanAciklama =
    yeniDurum === 'beklemede'
      ? 'Sipariş alındı, mutfağın onaylaması bekleniyor.'
      : yeniDurum === 'paketlendi' || yeniDurum === 'teslime_hazir'
      ? `Sipariş paketlendi, kurye çağrıldı. Tahmini ${dakika} dk içinde teslim edilecek.`
      : yeniDurum === 'yolda' || yeniDurum === 'kuryede'
      ? aktifKuryeAdi
        ? `Sipariş kurye ${aktifKuryeAdi}'ye teslim edildi, sıcak şekilde yola çıktı!`
        : 'Sipariş kuryeye teslim edildi, sıcak şekilde yola çıktı!'
      : yeniDurum === 'teslim_edildi'
      ? 'Sipariş başarıyla teslim edildi. Afiyet olsun!'
      : `Sipariş mutfakta özenle pişiriliyor. Tahmini pişme: ${dakika} dakika.`;

  const aciklama = (ozelAciklama && ozelAciklama.trim()) ? ozelAciklama.trim() : varsayilanAciklama;
  const yeniAsama =
    yeniDurum === 'beklemede'
      ? 'beklemede'
      : yeniDurum === 'hazirlaniyor'
      ? 'ocakta'
      : yeniDurum === 'paketlendi' || yeniDurum === 'teslime_hazir'
      ? yeniDurum
      : yeniDurum === 'yolda' || yeniDurum === 'kuryede'
      ? 'kuryede'
      : 'teslim_edildi';

  const nihaiKuryeId = kuryeId || kuryeBilgisi?.kuryeId;

  // 1. Yerel depoyu güncelle (dakika dahil)
  yerelSiparisDurumGuncelle(siparisId, yeniDurum, aciklama, dakika);
  if (siparisKodu && siparisKodu !== siparisId) {
    yerelSiparisDurumGuncelle(siparisKodu, yeniDurum, aciklama, dakika);
  }

  // 2. Canlı event fırlat
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('afyon_siparis_durum_degisti', {
        detail: {
          siparisKimligi: siparisId,
          siparisKodu,
          durum: yeniDurum,
          aciklama,
          asama: yeniAsama,
          hazirlanmaSuresiDakika: dakika,
          ...(nihaiKuryeId ? { kurye_id: nihaiKuryeId } : {}),
          ...(aktifKuryeAdi ? { kurye_adi: aktifKuryeAdi, teslim_alan_kurye: aktifKuryeAdi } : {}),
        },
      })
    );
  }

  // 3. MariaDB / PHP API (islem=belge_kaydet -> anlık sunucu FCM push tetikler)
  if (canliFirebaseAktifMi()) {
    try {
      const guncellenecekVeri: any = {
        durum: yeniDurum,
        asama: yeniAsama,
        durum_aciklamasi: aciklama,
        durumAciklamasi: aciklama,
        sonGuncelleme: new Date().toLocaleTimeString('tr-TR'),
        guncellenme_zamani: new Date().toISOString(),
        ...(nihaiKuryeId ? { kurye_id: nihaiKuryeId } : {}),
      };

      if (kuryeBilgisi?.kuryeAdi) {
        guncellenecekVeri.kurye_adi = kuryeBilgisi.kuryeAdi;
        guncellenecekVeri.teslim_alan_kurye = kuryeBilgisi.kuryeAdi;
      }
      if (kuryeBilgisi?.kuryeTelefon) {
        guncellenecekVeri.kurye_telefon = kuryeBilgisi.kuryeTelefon;
      }
      if (kuryeBilgisi?.kuryePlaka) {
        guncellenecekVeri.kurye_plaka = kuryeBilgisi.kuryePlaka;
      }

      if (yeniDurum === 'yolda' || yeniDurum === 'kuryede') {
        const teslimZamani = new Date().toISOString();
        guncellenecekVeri.kurye_alis_zamani = teslimZamani;
        guncellenecekVeri.kurye_teslim_alma_zamani = teslimZamani;
        guncellenecekVeri.kurye_teslim_aldi_mi = true;
      }

      if (yeniDurum === 'hazirlaniyor') {
        const gecerliSure = Math.max(1, Number(dakika) || 25);
        guncellenecekVeri.hazirlanmaSuresiDakika = gecerliSure;
        guncellenecekVeri.hazirlanma_suresi_dakika = gecerliSure;
        guncellenecekVeri.ocaga_alinma_zamani = new Date().toISOString();
      }

      const eslesenFbSiparisler = await eslesenSiparisDokumanlariniBul(siparisId, siparisKodu);
      const bulunanKayitVarMi = eslesenFbSiparisler.some((d) => Boolean(d?.id));

      if (!bulunanKayitVarMi && siparisId) {
        console.warn('Güncellenecek sipariş belgesi Firestore’da bulunamadı:', siparisId);
      }

      // 4. Sipariş Tamamlandıysa ÖNCE MariaDB Arşivine Yaz & Doğrula, Aktif Firestore Belgesini Silme
      if (yeniDurum === 'teslim_edildi') {
        const komisyonAyarlari = await koleksiyonGetir<KomisyonAyarTipi>('komisyon_ayarlari').catch(() => []);
        for (const fbDoc of eslesenFbSiparisler) {
          if (!fbDoc?.id) continue;
          const hedefId = fbDoc.id;
          const mutfakKaydi = fbDoc.mutfak_id
            ? await belgeGetir<any>('mutfaklar', fbDoc.mutfak_id).catch(() => null)
            : null;
          const hakedisKaydi = await hakedisHareketiYazVeyaGuncelle(
            fbDoc,
            komisyonAyarlari || [],
            mutfakKaydi
          );
          const hakedisHesap = hakedisKaydi
            ? {
                toplamTutar: hakedisKaydi.toplam_tutar,
                teslimatUcreti: hakedisKaydi.teslimat_ucreti,
                urunTutari: hakedisKaydi.urun_tutari,
                komisyonOrani: hakedisKaydi.komisyon_orani,
                komisyonTutari: hakedisKaydi.komisyon_tutari,
                platformBedeli: hakedisKaydi.platform_bedeli,
                netHakedis: hakedisKaydi.net_hakedis,
              }
            : siparisHakedisHesapla(fbDoc, komisyonAyarlari || [], mutfakKaydi);

          const tamamlanmaTarihi = new Date().toISOString();
          const tamamlananKayit = {
            ...fbDoc,
            ...guncellenecekVeri,
            id: hedefId,
            toplam_tutar: hakedisHesap.toplamTutar,
            teslimat_ucreti: hakedisHesap.teslimatUcreti,
            urun_tutari: hakedisHesap.urunTutari,
            komisyon_orani: hakedisHesap.komisyonOrani,
            komisyon_tutari: hakedisHesap.komisyonTutari,
            platform_bedeli: hakedisHesap.platformBedeli,
            net_hakedis: hakedisHesap.netHakedis,
            tamamlanma_tarihi: tamamlanmaTarihi,
            arsivlendi_mi: true,
            arsivlenme_zamani: tamamlanmaTarihi,
          };

          const arsivBasarili = await belgeKaydet('tamamlanan_siparisler', hedefId, tamamlananKayit);
          if (!arsivBasarili) {
            console.warn('Teslim edilen sipariş MariaDB tamamlanan_siparisler arşivine yazılamadı:', hedefId);
          }

          await belgeKaydet('siparisler', hedefId, {
            ...guncellenecekVeri,
            toplam_tutar: hakedisHesap.toplamTutar,
            teslimat_ucreti: hakedisHesap.teslimatUcreti,
            urun_tutari: hakedisHesap.urunTutari,
            komisyon_orani: hakedisHesap.komisyonOrani,
            komisyon_tutari: hakedisHesap.komisyonTutari,
            platform_bedeli: hakedisHesap.platformBedeli,
            net_hakedis: hakedisHesap.netHakedis,
            tamamlanma_tarihi: tamamlanmaTarihi,
            arsivlendi_mi: arsivBasarili,
            ...(arsivBasarili ? { arsivlenme_zamani: tamamlanmaTarihi } : {}),
          });
        }
      } else {
        for (const fbDoc of eslesenFbSiparisler) {
          if (fbDoc?.id) {
            await belgeKaydet('siparisler', fbDoc.id, guncellenecekVeri);
          }
        }
      }

      // 🔔 Bildirim tetikleyici
      if (yeniDurum === 'paketlendi') {
        patronBildirimiEkle(
          'siparis_durumu',
          'Kurye Çağrıldı! 🚴‍♂️',
          `#${siparisKodu || siparisId} nolu sipariş paketlendi, kurye bekleniyor.`,
          siparisId
        );
      } else if (yeniDurum === 'yolda') {
        const kuryeEtiketi = aktifKuryeAdi ? ` (${aktifKuryeAdi})` : '';
        patronBildirimiEkle(
          'siparis_durumu',
          'Paket Kuryeye Teslim Edildi! 🛵',
          `#${siparisKodu || siparisId} nolu sipariş kuryeye${kuryeEtiketi} teslim edildi ve yola çıktı.`,
          siparisId
        );
      }
    } catch (hata) {
      console.warn('Firebase mutfak durum güncelleme hatası:', hata);
    }
  }

  // 5. Hukuki Delil & Zaman Damgası (Sipariş Kabul / Hazırlama / Paketleme Onayı)
  if (yeniDurum === 'hazirlaniyor' || yeniDurum === 'paketlendi' || yeniDurum === 'yolda' || yeniDurum === 'teslim_edildi') {
    const sozlesmeTuru =
      yeniDurum === 'hazirlaniyor'
        ? 'mutfak_siparis_kabul_onayi'
        : yeniDurum === 'paketlendi'
        ? 'mutfak_paketleme_onayi'
        : 'mutfak_siparis_durum_onayi';
    hukukiDelilDamgalaVeKaydet({
      islemTuru: 'ozel_onay',
      sozlesmeTuru,
      sozlesmeVersiyonu: '1.0.0',
      sozlesmeIcerigi: aciklama,
      ilgiliKayitId: siparisKodu || siparisId,
      onaylandiMi: true,
      ekDetay: {
        siparisId,
        siparisKodu: siparisKodu || siparisId,
        yeniDurum,
        yeniAsama,
        hazirlanmaSuresiDakika: dakika,
      },
    }).catch((err) => {
      console.warn('Sipariş onay zaman damgası hatası:', err);
    });
  }
}

export async function mutfakSiparisEkSureEkle(
  siparisId: string,
  ekDakika: number = 10,
  siparisKodu?: string
) {
  const yeniAciklama = `Sipariş yoğunluğu nedeniyle +${ekDakika} dk ek süre eklendi. Titizlikle hazırlanıyor.`;

  // 1. Yerel depoyu güncelle
  yerelSiparisDurumGuncelle(siparisId, 'hazirlaniyor', yeniAciklama, undefined, ekDakika);
  if (siparisKodu && siparisKodu !== siparisId) {
    yerelSiparisDurumGuncelle(siparisKodu, 'hazirlaniyor', yeniAciklama, undefined, ekDakika);
  }

  // 2. Canlı event fırlat
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('afyon_siparis_durum_degisti', {
        detail: { siparisKimligi: siparisId, siparisKodu, durum: 'hazirlaniyor', aciklama: yeniAciklama, ekDakika }
      })
    );
  }

  // 3. Firebase Firestore
  if (canliFirebaseAktifMi()) {
    try {
      const eslesenFbSiparisler = await eslesenSiparisDokumanlariniBul(siparisId, siparisKodu);
      for (const fbDoc of eslesenFbSiparisler) {
        if (fbDoc?.id) {
          const toplamEkSure = (Number(fbDoc.ekSureDakika ?? fbDoc.ek_sure_dakika) || 0) + ekDakika;
          const guncelleme = {
            ekSureDakika: toplamEkSure,
            ek_sure_dakika: toplamEkSure,
            durum_aciklamasi: yeniAciklama,
            durumAciklamasi: yeniAciklama,
            sonGuncelleme: new Date().toLocaleTimeString('tr-TR'),
            guncellenme_zamani: new Date().toISOString()
          };
          await belgeKaydet('siparisler', fbDoc.id, guncelleme);
        }
      }

      patronBildirimiEkle(
        'siparis_durumu',
        'Ek Pişirme Süresi İstendi ⏱️',
        `#${siparisKodu || siparisId} nolu sipariş için mutfak +${ekDakika} dakika ek süre bildirdi.`,
        siparisId
      );
    } catch (err) {
      console.warn('Firebase ek süre kaydetme hatası:', err);
    }
  }
}
