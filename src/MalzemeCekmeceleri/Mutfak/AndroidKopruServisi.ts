export interface AfyonMutfakAndroidArayuzu {
  mutfakOturumAyarla?: (
    mutfakId: string,
    mutfakAdi: string,
    acikMi: boolean,
    ekKimliklerJson: string,
    tumMutfaklar: boolean
  ) => void;
  oturumKapat?: () => void;
  zilSustur?: () => void;
  zilSusturSiparis?: (siparisId: string) => void;
  siparisSusturulduBildir?: (siparisId: string) => void;
  siparisSusturulduMu?: (siparisId: string) => boolean;
  zilCal?: (baslik: string, detay: string, kesintisiz: boolean, sureSn: number) => void;
  zilCalKimlikle?: (
    baslik: string,
    detay: string,
    kesintisiz: boolean,
    sureSn: number,
    kimlik: string
  ) => void;
  zilCalSiparis?: (
    baslik: string,
    detay: string,
    kesintisiz: boolean,
    sureSn: number,
    kimlik: string,
    siparisId: string
  ) => void;
  zilAyarla?: (seciliKimlik: string, sesSeviyesi: number, ozelSesVeriUrl: string) => void;
  pilOptimizasyonuIste?: () => void;
  tamEkranIzniVarMi?: () => boolean;
  tamEkranIzniIste?: () => void;
  uygulamaSurumu?: () => string;
  apkGuncelleIndirVeKur?: (indirmeUrl: string) => void;
}

declare global {
  interface Window {
    AfyonMutfakAndroid?: AfyonMutfakAndroidArayuzu;
  }
}

export function androidKopruMevcutMu(): boolean {
  return typeof window !== 'undefined' && Boolean(window.AfyonMutfakAndroid);
}

export function androidUygulamaSurumu(): string {
  if (typeof window === 'undefined') return '1.0.0';
  try {
    return window.AfyonMutfakAndroid?.uygulamaSurumu?.() || '1.0.0';
  } catch {
    return '1.0.0';
  }
}

export function androidApkGuncelle(indirmeUrl: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.AfyonMutfakAndroid?.apkGuncelleIndirVeKur) {
      window.AfyonMutfakAndroid.apkGuncelleIndirVeKur(indirmeUrl);
      return true;
    }
  } catch {}
  return false;
}

export function androidMutfakOturumBildir(parametreler: {
  mutfakId: string;
  mutfakAdi: string;
  acikMi: boolean;
  ekKimlikler?: string[];
  tumMutfaklar?: boolean;
}) {
  if (typeof window === 'undefined') return;
  try {
    window.AfyonMutfakAndroid?.mutfakOturumAyarla?.(
      parametreler.mutfakId,
      parametreler.mutfakAdi,
      parametreler.acikMi,
      JSON.stringify(parametreler.ekKimlikler || []),
      Boolean(parametreler.tumMutfaklar)
    );
  } catch {
    // Web tarayıcısında sessizce geç
  }
}

export function androidOturumKapatBildir() {
  if (typeof window === 'undefined') return;
  try {
    window.AfyonMutfakAndroid?.oturumKapat?.();
  } catch {}
}

export function androidZilSustur(siparisId?: string) {
  if (typeof window === 'undefined') return;
  try {
    const temizId = (siparisId || '').trim();
    if (window.AfyonMutfakAndroid?.zilSusturSiparis) {
      window.AfyonMutfakAndroid.zilSusturSiparis(temizId);
      return;
    }
    window.AfyonMutfakAndroid?.zilSustur?.();
  } catch {}
}

export function androidSiparisSusturulduBildir(siparisId: string) {
  if (typeof window === 'undefined') return;
  const temizId = (siparisId || '').trim();
  if (!temizId) return;
  try {
    window.AfyonMutfakAndroid?.siparisSusturulduBildir?.(temizId);
  } catch {}
}

export function androidSiparisSusturulduMu(siparisId: string): boolean {
  if (typeof window === 'undefined') return false;
  const temizId = (siparisId || '').trim();
  if (!temizId) return false;
  try {
    return Boolean(window.AfyonMutfakAndroid?.siparisSusturulduMu?.(temizId));
  } catch {
    return false;
  }
}

export function androidZilCal(
  baslik: string,
  detay: string,
  kesintisiz = true,
  sureSn = 5,
  ozelKimlik?: string,
  siparisId?: string
) {
  if (typeof window === 'undefined') return;
  try {
    const temizBaslik = baslik || '🚨 YENİ MUTFAK SİPARİŞİ!';
    const temizDetay = detay || 'Yeni sipariş geldi — Hemen onaylayın!';
    const guvenliSure = Math.max(2, Math.round(sureSn));
    const temizId = (siparisId || '').trim();
    if (window.AfyonMutfakAndroid?.zilCalSiparis) {
      window.AfyonMutfakAndroid.zilCalSiparis(
        temizBaslik,
        temizDetay,
        kesintisiz,
        guvenliSure,
        ozelKimlik || '',
        temizId
      );
      return;
    }
    if (ozelKimlik && window.AfyonMutfakAndroid?.zilCalKimlikle) {
      window.AfyonMutfakAndroid.zilCalKimlikle(
        temizBaslik,
        temizDetay,
        kesintisiz,
        guvenliSure,
        ozelKimlik
      );
      return;
    }
    window.AfyonMutfakAndroid?.zilCal?.(
      temizBaslik,
      temizDetay,
      kesintisiz,
      guvenliSure
    );
  } catch {}
}

export function androidZilAyarla(
  seciliKimlik: string,
  sesSeviyesi: number,
  ozelSesVeriUrl = ''
) {
  if (typeof window === 'undefined') return;
  try {
    window.AfyonMutfakAndroid?.zilAyarla?.(
      seciliKimlik || 'enerjik_siparis',
      Math.max(0.2, Math.min(1, Number(sesSeviyesi) || 0.9)),
      ozelSesVeriUrl || ''
    );
  } catch {}
}

export function androidTamEkranIzniVarMi(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    if (window.AfyonMutfakAndroid?.tamEkranIzniVarMi) {
      return Boolean(window.AfyonMutfakAndroid.tamEkranIzniVarMi());
    }
  } catch {}
  return true;
}

export function androidTamEkranIzniIste(): void {
  if (typeof window === 'undefined') return;
  try {
    window.AfyonMutfakAndroid?.tamEkranIzniIste?.();
  } catch {}
}
