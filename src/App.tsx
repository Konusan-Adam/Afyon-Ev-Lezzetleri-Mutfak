import React from 'react';
import { KullaniciSaglayici } from './OrtakHavuz/KullaniciHafizasi';
import { MutfakPaneli } from './VitrinOdasi/MutfakPaneli/MutfakPaneli';
import { HataSiniri } from './VitrinOdasi/Bilesenler/Sistem/HataSiniri';
import { BakimModuBekcisi } from './VitrinOdasi/Bilesenler/Sistem/BakimModuBekcisi';

export default function App() {
  return (
    <HataSiniri>
      <BakimModuBekcisi>
        <KullaniciSaglayici>
          <main className="min-h-screen bg-stone-50">
            <MutfakPaneli />
          </main>
        </KullaniciSaglayici>
      </BakimModuBekcisi>
    </HataSiniri>
  );
}
