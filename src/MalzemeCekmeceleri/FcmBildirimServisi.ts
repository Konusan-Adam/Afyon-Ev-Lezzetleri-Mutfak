import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getMessaging, getToken, onMessage, isSupported, Messaging } from 'firebase/messaging';
import { Kullanici } from '@/src/veritabani/VeriTipleri';
import { FcmHedefTablo, mariadbFcmTokenKaydet } from '@/src/veritabani/MariaDBApiServisi';
import { androidKopruMevcutMu } from './Mutfak/AndroidKopruServisi';
import { mutfakZiliCal } from './Mutfak/MutfakZilServisi';

const FCM_FIREBASE_AYARLARI = {
  apiKey: 'AIzaSyA51ZkBX48fqkZMVeFzojgDIOXkgdVZRW0',
  authDomain: 'afyon-ev-lezzetleri-54dfc.firebaseapp.com',
  projectId: 'afyon-ev-lezzetleri-54dfc',
  storageBucket: 'afyon-ev-lezzetleri-54dfc.firebasestorage.app',
  messagingSenderId: '110249498303',
  appId: '1:110249498303:web:5d3f8e5a99397d4daf980a',
};

const FCM_VAPID_KEY =
  'BBqRZpgpMude63aOxOUOBOIQX0HDpmEau4vmGeirFT7pHjZ9GQmXWKAZ8uFpM1sRuAL2CfU1keXV8lu6hKjuNiU';

const FCM_APP_ADI = 'afyon-fcm-bildirim';

let fcmUygulamasi: FirebaseApp | null = null;
let fcmMessaging: Messaging | null = null;
let swKaydiOnbellek: ServiceWorkerRegistration | null = null;
let onMesajDinleyiciBaglandi = false;
let swMesajDinleyiciBaglandi = false;
let sonKayitImzasi = '';

function kendiAlanAdimizMi(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  if (androidKopruMevcutMu()) return false;
  const host = window.location.hostname;
  if (!host || host === 'appassets.androidplatform.net') return false;
  const guvenliProtokol =
    window.location.protocol === 'https:' || host === 'localhost' || host === '127.0.0.1';
  if (!guvenliProtokol) return false;
  const swUrl = new URL('/firebase-messaging-sw.js', window.location.origin);
  return swUrl.origin === window.location.origin;
}

export async function fcmServiceWorkerKaydet(): Promise<ServiceWorkerRegistration | null> {
  if (!kendiAlanAdimizMi() || !('serviceWorker' in navigator)) return null;
  if (swKaydiOnbellek) return swKaydiOnbellek;

  try {
    const kayit = await navigator.serviceWorker.register('/firebase-messaging-sw.js', {
      scope: '/',
    });
    swKaydiOnbellek = kayit;
    return kayit;
  } catch (hata) {
    console.warn('FCM Service Worker kayıt uyarısı:', hata);
    return null;
  }
}

function fcmUygulamasiGetir(): FirebaseApp {
  if (fcmUygulamasi) return fcmUygulamasi;
  const mevcut = getApps().find((app) => app.name === FCM_APP_ADI);
  fcmUygulamasi = mevcut || initializeApp(FCM_FIREBASE_AYARLARI, FCM_APP_ADI);
  return fcmUygulamasi;
}

export function fcmHedefTabloBelirle(rol?: string): FcmHedefTablo {
  const temizRol = String(rol || '').toLowerCase();
  if (
    temizRol === 'ev_mutfagi' ||
    temizRol === 'ticari_restoran' ||
    temizRol === 'mutfak' ||
    temizRol === 'restoran'
  ) {
    return 'mutfaklar';
  }
  if (temizRol === 'sube' || temizRol === 'gel_al_subesi' || temizRol === 'gel_al') {
    return 'gel_al_subeleri';
  }
  return 'kullanicilar';
}

function gelenFcmBildiriminiTetikle(payload: any): void {
  if (androidKopruMevcutMu()) {
    return;
  }
  const bildirim = payload?.notification || {};
  const veri = payload?.data || {};
  const baslik = bildirim.title || veri.title || veri.baslik || '🚨 YENİ SİPARİŞ BİLDİRİMİ!';
  const detay =
    bildirim.body || veri.body || veri.detay || 'Yeni sipariş düştü — Hemen kontrol edin!';

  mutfakZiliCal(baslik, detay, { kesintisiz: true });

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('afyon_fcm_bildirim_geldi', { detail: payload }));
  }
}

function fcmDinleyicileriniBagla(messaging: Messaging): void {
  if (!onMesajDinleyiciBaglandi) {
    onMesajDinleyiciBaglandi = true;
    onMessage(messaging, (payload) => {
      gelenFcmBildiriminiTetikle(payload);
    });
  }

  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator && !swMesajDinleyiciBaglandi) {
    swMesajDinleyiciBaglandi = true;
    navigator.serviceWorker.addEventListener('message', (event) => {
      if (event?.data?.type === 'FCM_ARKA_PLAN_BILDIRIMI') {
        gelenFcmBildiriminiTetikle(event.data.payload);
      }
    });
  }
}

export async function fcmBildirimleriniBaslatVeTokenKaydet(parametreler: {
  kullanici: Kullanici | null;
  hedefKayitId?: string;
}): Promise<string | null> {
  const { kullanici, hedefKayitId } = parametreler;
  if (!kullanici || !kendiAlanAdimizMi()) return null;

  const rol = String(kullanici.rol || '').toLowerCase();
  const uygunRol =
    rol === 'ev_mutfagi' ||
    rol === 'ticari_restoran' ||
    rol === 'mutfak' ||
    rol === 'restoran' ||
    rol === 'sube' ||
    rol === 'gel_al_subesi' ||
    rol === 'gel_al' ||
    rol === 'kurye' ||
    rol === 'yonetici' ||
    rol === 'admin' ||
    rol === 'patron';
  if (!uygunRol) return null;

  try {
    const destekliMi = await isSupported().catch(() => false);
    if (!destekliMi || typeof Notification === 'undefined') return null;

    let izin = Notification.permission;
    if (izin === 'default') {
      try {
        izin = await Notification.requestPermission();
      } catch {
        return null;
      }
    }
    if (izin !== 'granted') return null;

    const swKaydi = await fcmServiceWorkerKaydet();
    if (!swKaydi) return null;

    const app = fcmUygulamasiGetir();
    if (!fcmMessaging) {
      fcmMessaging = getMessaging(app);
    }
    fcmDinleyicileriniBagla(fcmMessaging);

    const token = await getToken(fcmMessaging, {
      vapidKey: FCM_VAPID_KEY,
      serviceWorkerRegistration: swKaydi,
    });
    if (!token) return null;

    const hedefTablo = fcmHedefTabloBelirle(kullanici.rol);
    let cozulmusHedefId = '';
    if (hedefTablo === 'mutfaklar') {
      cozulmusHedefId = String(
        hedefKayitId || kullanici.mutfak_id || kullanici.kimlik || kullanici.id || ''
      ).trim();
    } else if (hedefTablo === 'gel_al_subeleri') {
      cozulmusHedefId = String(
        hedefKayitId || kullanici.sube_id || kullanici.kimlik || kullanici.id || ''
      ).trim();
    } else {
      cozulmusHedefId = String(hedefKayitId || kullanici.id || kullanici.kimlik || '').trim();
    }
    const hedefId = cozulmusHedefId;
    if (!hedefId) return token;

    const imza = `${hedefTablo}:${hedefId}:${token}`;
    if (sonKayitImzasi === imza) return token;

    const kaydedildi = await mariadbFcmTokenKaydet({
      koleksiyon: hedefTablo,
      hedef_tablo: hedefTablo,
      hedef_id: hedefId,
      fcm_token: token,
      rol: kullanici.rol,
      platform: 'web',
    });

    if (kaydedildi) {
      sonKayitImzasi = imza;
    }

    return token;
  } catch (hata) {
    console.warn('FCM bildirim kurulumu / token alma uyarısı:', hata);
    return null;
  }
}
