import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import { belgeGetir, belgeKaydet } from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { Kullanici } from '@/src/veritabani/VeriTipleri';
import { mutfakRoluMu } from '@/src/MalzemeCekmeceleri/Mutfak/mutfakKullaniciSorgusu';
import { epostaGecerliMi, epostaTemizle } from '@/src/MalzemeCekmeceleri/Dogrulama/epostaDogrulayici';

export function mutfakEpostaCozumle(mutfakKaydi?: any, aktifKullanici?: Kullanici | null): string {
  const adaylar = [
    mutfakKaydi?.eposta,
    mutfakKaydi?.banka_bilgileri?.eposta,
    aktifKullanici?.eposta,
  ];
  for (const aday of adaylar) {
    const temiz = epostaTemizle(aday);
    if (temiz) return temiz;
  }
  return '';
}

export async function mutfakEpostaGuncelle(parametreler: {
  mutfakId: string;
  mutfakKaydi?: any;
  aktifKullanici?: Kullanici | null;
  yeniEposta: string;
  aktifKullaniciBilgisiGuncelle?: (guncel: Partial<Kullanici>) => void;
}): Promise<{ basarili: boolean; eposta?: string; mesaj: string }> {
  const kontrol = epostaGecerliMi(parametreler.yeniEposta);
  if (!kontrol.gecerli) {
    return {
      basarili: false,
      mesaj: kontrol.hata || 'Lütfen geçerli bir e-posta adresi giriniz.',
    };
  }

  const temizEposta = kontrol.temizEposta;

  if (!canliFirebaseAktifMi()) {
    parametreler.aktifKullaniciBilgisiGuncelle?.({ eposta: temizEposta });
    return {
      basarili: true,
      eposta: temizEposta,
      mesaj: 'E-posta adresiniz yerel oturumda güncellendi.',
    };
  }

  try {
    const hamHedefId =
      parametreler.mutfakKaydi?.id ||
      parametreler.mutfakKaydi?.kimlik ||
      parametreler.mutfakId;

    if (!hamHedefId || hamHedefId === 'yonetici_patron_01') {
      return {
        basarili: false,
        mesaj: 'Mutfak kaydı bulunamadı. Lütfen sayfayı yenileyip tekrar deneyin.',
      };
    }

    const mevcutMutfak =
      parametreler.mutfakKaydi || (await belgeGetir<any>('mutfaklar', hamHedefId));
    const hedefMutfakId = mevcutMutfak?.id || mevcutMutfak?.kimlik || hamHedefId;

    const mutfakGuncelleme: Record<string, any> = {
      eposta: temizEposta,
    };
    if (mevcutMutfak?.banka_bilgileri && typeof mevcutMutfak.banka_bilgileri === 'object') {
      mutfakGuncelleme.banka_bilgileri = {
        ...mevcutMutfak.banka_bilgileri,
        eposta: temizEposta,
        guncellenme_tarihi: new Date().toISOString(),
      };
    }

    const mutfakKaydedildi = await belgeKaydet('mutfaklar', hedefMutfakId, mutfakGuncelleme);
    if (!mutfakKaydedildi) {
      return {
        basarili: false,
        mesaj: 'E-posta adresi sunucuya kaydedilemedi. Lütfen bağlantınızı kontrol edin.',
      };
    }

    const kullaniciHedefId =
      mevcutMutfak?.sahip_id ||
      parametreler.aktifKullanici?.kimlik ||
      parametreler.aktifKullanici?.id ||
      hedefMutfakId;

    if (kullaniciHedefId && mutfakRoluMu(parametreler.aktifKullanici?.rol)) {
      const mevcutKullanici = await belgeGetir<any>('kullanicilar', kullaniciHedefId);
      if (mevcutKullanici && mutfakRoluMu(mevcutKullanici.rol)) {
        await belgeKaydet('kullanicilar', kullaniciHedefId, {
          eposta: temizEposta,
        });
      }
    }

    if (
      parametreler.aktifKullanici &&
      (parametreler.aktifKullanici.kimlik === parametreler.mutfakId ||
        parametreler.aktifKullanici.id === parametreler.mutfakId ||
        mevcutMutfak?.sahip_id === parametreler.aktifKullanici.kimlik)
    ) {
      parametreler.aktifKullaniciBilgisiGuncelle?.({ eposta: temizEposta });
    }

    return {
      basarili: true,
      eposta: temizEposta,
      mesaj: 'Fatura, hakediş ve bildirim e-postanız kaydedildi.',
    };
  } catch (hata) {
    console.warn('Mutfak e-posta güncelleme hatası:', hata);
    return {
      basarili: false,
      mesaj: 'E-posta kaydedilirken beklenmeyen bir hata oluştu.',
    };
  }
}
