/**
 * Afyon Ev Lezzetleri — E-posta Doğrulama ve Standartlaştırma Modülü
 */

const EPOSTA_DESENI = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const epostaTemizle = (eposta?: string): string => {
  return String(eposta || '').trim().toLowerCase();
};

export const epostaGecerliMi = (
  eposta?: string
): { gecerli: boolean; hata?: string; temizEposta: string } => {
  const temizEposta = epostaTemizle(eposta);

  if (!temizEposta) {
    return {
      gecerli: false,
      hata: 'Lütfen e-posta adresinizi giriniz.',
      temizEposta: '',
    };
  }

  if (!EPOSTA_DESENI.test(temizEposta)) {
    return {
      gecerli: false,
      hata: 'Lütfen geçerli bir e-posta adresi giriniz (Örn: adiniz@ornek.com).',
      temizEposta,
    };
  }

  return {
    gecerli: true,
    temizEposta,
  };
};
