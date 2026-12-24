export interface TicariDogrulamaSonucu {
  gecerli: boolean;
  temizDeger: string;
  hata?: string;
}

export function vergiNoTemizle(deger?: string): string {
  return String(deger || '').replace(/\D/g, '').slice(0, 11);
}

export function vergiNoGecerliMi(deger?: string): TicariDogrulamaSonucu {
  const temizDeger = vergiNoTemizle(deger);
  if (!temizDeger) {
    return {
      gecerli: false,
      temizDeger: '',
      hata: 'Ticari mutfak kaydı için Vergi Kimlik No (10 hane) veya Şahıs T.C. Kimlik No (11 hane) zorunludur.',
    };
  }
  if (temizDeger.length !== 10 && temizDeger.length !== 11) {
    return {
      gecerli: false,
      temizDeger,
      hata: 'Vergi No 10 hane (şirket) veya 11 hane (şahıs işletmesi) olmalıdır.',
    };
  }
  if (/^(\d)\1+$/.test(temizDeger)) {
    return {
      gecerli: false,
      temizDeger,
      hata: 'Lütfen geçerli bir Vergi Kimlik No / T.C. Kimlik No giriniz.',
    };
  }
  return { gecerli: true, temizDeger };
}

export function vergiDairesiGecerliMi(deger?: string): TicariDogrulamaSonucu {
  const temizDeger = String(deger || '').trim();
  if (temizDeger.length < 3) {
    return {
      gecerli: false,
      temizDeger,
      hata: 'Ticari mutfak kaydı için bağlı olduğunuz Vergi Dairesi bilgisini giriniz.',
    };
  }
  return { gecerli: true, temizDeger };
}
