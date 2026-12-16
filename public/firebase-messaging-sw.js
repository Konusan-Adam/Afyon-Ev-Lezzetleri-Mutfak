/* eslint-disable no-undef */
// Afyon Ev Lezzetleri - Yalnızca FCM Arka Plan Push Bildirim Service Worker'ı
// Veritabanı olarak Firebase kesinlikle kullanılmaz; yalnızca kapalı ekran push bildirimleri içindir.

const KENDI_ALAN_ADIMIZ_MI =
  typeof self !== 'undefined' &&
  self.location &&
  self.location.hostname !== 'appassets.androidplatform.net' &&
  (self.location.protocol === 'https:' ||
    self.location.hostname === 'localhost' ||
    self.location.hostname === '127.0.0.1');

if (KENDI_ALAN_ADIMIZ_MI) {
  importScripts('https://www.gstatic.com/firebasejs/13.3.0/firebase-app-compat.js');
  importScripts('https://www.gstatic.com/firebasejs/13.3.0/firebase-messaging-compat.js');

  firebase.initializeApp({
    apiKey: 'AIzaSyA51ZkBX48fqkZMVeFzojgDIOXkgdVZRW0',
    authDomain: 'afyon-ev-lezzetleri-54dfc.firebaseapp.com',
    projectId: 'afyon-ev-lezzetleri-54dfc',
    storageBucket: 'afyon-ev-lezzetleri-54dfc.firebasestorage.app',
    messagingSenderId: '110249498303',
    appId: '1:110249498303:web:5d3f8e5a99397d4daf980a',
  });

  const messaging = firebase.messaging();

  messaging.onBackgroundMessage(function (payload) {
    const bildirim = (payload && payload.notification) || {};
    const veri = (payload && payload.data) || {};

    const baslik = bildirim.title || veri.title || veri.baslik || '🚨 YENİ MUTFAK SİPARİŞİ!';
    const icerik =
      bildirim.body || veri.body || veri.detay || 'Yeni sipariş geldi — Hemen kontrol edin!';
    const ikon = bildirim.icon || '/assets/aistudio/image_48081a60_bc73ebae.jpg';

    const secenekler = {
      body: icerik,
      icon: ikon,
      badge: ikon,
      tag: veri.tag || 'afyon-mutfak-fcm-alarm',
      renotify: true,
      requireInteraction: true,
      silent: false,
      vibrate: [500, 200, 500, 200, 800],
      data: {
        ...veri,
        url: veri.url || '/',
      },
    };

    const gosterIsi = self.registration.showNotification(baslik, secenekler);

    const istemciSesUyarisi = self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then(function (istemciler) {
        istemciler.forEach(function (istemci) {
          istemci.postMessage({
            type: 'FCM_ARKA_PLAN_BILDIRIMI',
            payload: { title: baslik, body: icerik, data: veri },
          });
        });
      })
      .catch(function () {});

    return Promise.all([gosterIsi, istemciSesUyarisi]);
  });
}

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  const hedefUrl = (event.notification && event.notification.data && event.notification.data.url) || '/';

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then(function (istemciler) {
        for (let i = 0; i < istemciler.length; i++) {
          const istemci = istemciler[i];
          if ('focus' in istemci) {
            return istemci.focus();
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(hedefUrl);
        }
        return undefined;
      })
  );
});

self.addEventListener('message', function (event) {
  const veri = event && event.data;
  if (!veri) return;
  if (veri.type === 'BILDIRIM_GOSTER' && veri.baslik) {
    event.waitUntil(
      self.registration.showNotification(veri.baslik, {
        body: veri.detay || '',
        icon: veri.icon || '/assets/aistudio/image_48081a60_bc73ebae.jpg',
        badge: veri.icon || '/assets/aistudio/image_48081a60_bc73ebae.jpg',
        tag: veri.tag || 'afyon-bildirim',
        renotify: true,
        requireInteraction: true,
        silent: false,
        vibrate: [500, 200, 500, 200, 800],
      })
    );
  }
});
