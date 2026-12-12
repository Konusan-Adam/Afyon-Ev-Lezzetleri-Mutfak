import { KaloriBesinDegeri, MalzemeKalemi, TarifVeBesinAnalizSonucu } from './tipler';
import { metindenAlerjenleriTespitEt } from './alerjenTespitMotoru';
import { malzemelerdenKaloriHesapla } from './kaloriHesaplamaMotoru';

export function serbestMetindenMalzemeleriAyristir(metin: string): MalzemeKalemi[] {
  if (!metin || !metin.trim()) return [];

  const satirlar = metin
    .split(/[\n,;•-]+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 2);

  const kalemler: MalzemeKalemi[] = [];

  for (const satir of satirlar) {
    // Sayı + birim + isim kalıbını eşle (örn: "2 su bardağı un", "250 gr kıyma")
    const eslesme = /^(\d+(?:[.,]\d+)?|\d+\/\d+)?\s*(su barda[gğ]ı|çay barda[gğ]ı|yemek ka[sş]ı[gğ]ı|tatl[ıi] ka[sş]ı[gğ]ı|çay ka[sş]ı[gğ]ı|kg|kilo|gram|gr|g|paket|adet|tane|dilim|kase|demet)?\s*(.+)$/i.exec(
      satir
    );

    if (eslesme) {
      let miktar = 1;
      if (eslesme[1]) {
        if (eslesme[1].includes('/')) {
          const [pay, payda] = eslesme[1].split('/').map(Number);
          miktar = payda ? pay / payda : 1;
        } else {
          miktar = parseFloat(eslesme[1].replace(',', '.')) || 1;
        }
      }
      const birim = eslesme[2] ? eslesme[2].trim() : 'adet';
      const ad = eslesme[3] ? eslesme[3].trim() : satir;

      kalemler.push({ ad, miktar, birim });
    } else {
      kalemler.push({ ad: satir, miktar: 1, birim: 'ölçü' });
    }
  }

  return kalemler;
}

export function tarifVeBesinAnalizEt(
  tarifMetni: string,
  malzemeMetni: string = '',
  porsiyonSayisi: number = 4
): TarifVeBesinAnalizSonucu {
  const ayristirilanMalzemeler = serbestMetindenMalzemeleriAyristir(malzemeMetni);
  const malzemeAdlari = ayristirilanMalzemeler.map((m) => m.ad);

  const tespitEdilenAlerjenler = metindenAlerjenleriTespitEt(tarifMetni, malzemeAdlari);
  const kaloriBilgisi: KaloriBesinDegeri =
    ayristirilanMalzemeler.length > 0
      ? malzemelerdenKaloriHesapla(ayristirilanMalzemeler, porsiyonSayisi)
      : {
          kalori: 380,
          protein: 14,
          karbonhidrat: 42,
          yag: 16,
          porsiyon_bilgisi: '1 Porsiyon (Standart ev porsiyonu tahmini)',
        };

  return {
    tespitEdilenAlerjenler,
    kaloriBilgisi,
    ayristirilanMalzemeler,
    guvenSkoru: ayristirilanMalzemeler.length > 0 ? 0.95 : 0.7,
  };
}
