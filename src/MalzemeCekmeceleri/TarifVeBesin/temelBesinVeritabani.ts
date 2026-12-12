export interface TemelGidaBesini {
  ad: string;
  anahtarlar: string[];
  kalori100g: number;
  protein100g: number;
  karb100g: number;
  yag100g: number;
}

export const TEMEL_GIDA_BESINLERI: TemelGidaBesini[] = [
  { ad: 'Buğday Unu', anahtarlar: ['un', 'bugday unu'], kalori100g: 364, protein100g: 10, karb100g: 76, yag100g: 1 },
  { ad: 'Makarna', anahtarlar: ['makarna', 'eriste', 'sehriye'], kalori100g: 370, protein100g: 13, karb100g: 74, yag100g: 1.5 },
  { ad: 'Yufka', anahtarlar: ['yufka', 'baklavalik yufka'], kalori100g: 310, protein100g: 8, karb100g: 62, yag100g: 2 },
  { ad: 'Pirinç', anahtarlar: ['pirinc', 'baldo'], kalori100g: 360, protein100g: 7, karb100g: 79, yag100g: 0.7 },
  { ad: 'Bulgur', anahtarlar: ['bulgur', 'pilavlik bulgur', 'koftelik bulgur'], kalori100g: 342, protein100g: 12, karb100g: 76, yag100g: 1.3 },
  { ad: 'Dana Kıyma (Orta Yağlı)', anahtarlar: ['kiyma', 'dana kiyma'], kalori100g: 250, protein100g: 20, karb100g: 0, yag100g: 19 },
  { ad: 'Dana Kuşbaşı / Et', anahtarlar: ['kusbasi', 'dana eti', 'et', 'biftek'], kalori100g: 217, protein100g: 26, karb100g: 0, yag100g: 12 },
  { ad: 'Tavuk Göğsü', anahtarlar: ['tavuk', 'tavuk gogsu', 'tavuk eti'], kalori100g: 165, protein100g: 31, karb100g: 0, yag100g: 3.6 },
  { ad: 'Tereyağı', anahtarlar: ['tereyag', 'tereyagi'], kalori100g: 717, protein100g: 0.8, karb100g: 0.1, yag100g: 81 },
  { ad: 'Zeytinyağı / Sıvı Yağ', anahtarlar: ['zeytinyagi', 'sivi yag', 'aycicek yagi', 'yag'], kalori100g: 884, protein100g: 0, karb100g: 0, yag100g: 100 },
  { ad: 'Süt', anahtarlar: ['sut'], kalori100g: 61, protein100g: 3.2, karb100g: 4.8, yag100g: 3.3 },
  { ad: 'Yoğurt', anahtarlar: ['yogurt', 'suzme yogurt'], kalori100g: 61, protein100g: 3.5, karb100g: 4.7, yag100g: 3.3 },
  { ad: 'Kaşar Peyniri', anahtarlar: ['kasar', 'kasar peyniri'], kalori100g: 350, protein100g: 25, karb100g: 1.5, yag100g: 27 },
  { ad: 'Beyaz Peynir / Lor', anahtarlar: ['peynir', 'beyaz peynir', 'lor'], kalori100g: 260, protein100g: 16, karb100g: 2, yag100g: 21 },
  { ad: 'Yumurta (Adet ~55g)', anahtarlar: ['yumurta'], kalori100g: 143, protein100g: 12.6, karb100g: 0.7, yag100g: 9.5 },
  { ad: 'Patates', anahtarlar: ['patates'], kalori100g: 77, protein100g: 2, karb100g: 17, yag100g: 0.1 },
  { ad: 'Kuru Soğan', anahtarlar: ['sogan', 'kuru sogan'], kalori100g: 40, protein100g: 1.1, karb100g: 9.3, yag100g: 0.1 },
  { ad: 'Domates / Salça', anahtarlar: ['domates', 'salca', 'biber salcasi'], kalori100g: 82, protein100g: 4, karb100g: 18, yag100g: 0.5 },
  { ad: 'Toz Şeker', anahtarlar: ['seker', 'toz seker', 'pudra sekeri'], kalori100g: 387, protein100g: 0, karb100g: 100, yag100g: 0 },
  { ad: 'Haşhaş Ezmesi (Afyon)', anahtarlar: ['hashas', 'hashas ezmesi'], kalori100g: 525, protein100g: 18, karb100g: 28, yag100g: 41 },
  { ad: 'Ceviz İçi', anahtarlar: ['ceviz', 'ceviz ici'], kalori100g: 654, protein100g: 15, karb100g: 14, yag100g: 65 },
  { ad: 'Mercimek (Kırmızı / Yeşil)', anahtarlar: ['mercimek', 'kirmizi mercimek', 'yesil mercimek'], kalori100g: 353, protein100g: 26, karb100g: 60, yag100g: 1 },
  { ad: 'Nohut / Kuru Fasulye', anahtarlar: ['nohut', 'fasulye', 'kuru fasulye'], kalori100g: 364, protein100g: 19, karb100g: 61, yag100g: 6 },
];
