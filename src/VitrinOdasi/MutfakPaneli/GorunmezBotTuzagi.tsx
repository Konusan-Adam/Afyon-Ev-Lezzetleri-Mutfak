import React from 'react';

interface GorunmezBotTuzagiProps {
  deger: string;
  degistir: (yeniDeger: string) => void;
  alanAdi?: string;
}

export const GorunmezBotTuzagi: React.FC<GorunmezBotTuzagiProps> = ({
  deger,
  degistir,
  alanAdi = 'is_web_sayfasi_url',
}) => {
  return (
    <div
      aria-hidden="true"
      className="absolute -left-[9999px] top-auto w-px h-px overflow-hidden opacity-0 pointer-events-none select-none"
    >
      <label htmlFor={alanAdi}>Web Sayfası</label>
      <input
        id={alanAdi}
        name={alanAdi}
        type="text"
        value={deger}
        onChange={(e) => degistir(e.target.value)}
        tabIndex={-1}
        autoComplete="new-password"
      />
    </div>
  );
};
