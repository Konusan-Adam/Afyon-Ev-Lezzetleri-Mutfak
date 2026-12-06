import React from 'react';
import { KullaniciSaglayici } from './OrtakHavuz/KullaniciHafizasi';
import { MutfakPaneli } from './VitrinOdasi/MutfakPaneli/MutfakPaneli';

export default function App() {
  return (
    <KullaniciSaglayici>
      <main className="min-h-screen bg-stone-50">
        <MutfakPaneli />
      </main>
    </KullaniciSaglayici>
  );
}
