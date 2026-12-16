import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
// Canlı mod: Veriler %100 MySQL PHP API üzerinden yönetilir; Firebase yalnızca FCM bildirimleri içindir.

import { geriTusuKorumasiniBaslat } from './MalzemeCekmeceleri/GeriTusuKorumasi';
import { arkaPlanCanliTutucuBaslat } from './MalzemeCekmeceleri/ArkaPlanCanliTutucu';
import { fcmServiceWorkerKaydet } from './MalzemeCekmeceleri/FcmBildirimServisi';

if (typeof window !== 'undefined') {
  geriTusuKorumasiniBaslat();
  arkaPlanCanliTutucuBaslat();

  window.addEventListener('load', () => {
    void fcmServiceWorkerKaydet();
  });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
