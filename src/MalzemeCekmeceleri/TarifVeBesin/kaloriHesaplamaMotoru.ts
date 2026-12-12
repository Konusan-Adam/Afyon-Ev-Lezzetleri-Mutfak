import { KaloriBesinDegeri, MalzemeKalemi } from './tipler';
import { TEMEL_GIDA_BESINLERI, TemelGidaBesini } from './temelBesinVeritabani';

function birimdenGramajCoz(miktar: number, birim: string): number {
  const b = birim.toLowerCase().trim();
  if (b.includes('kg') || b.includes('kilo')) return miktar * 1000;
  if (b.includes('gram') || b === 'gr' || b === 'g') return miktar;
  if (b.includes('su bardagi') || b.includes('bardak')) return miktar * 160;
  if (b.includes('cay bardagi')) return miktar * 80;
  if (b.includes('yemek kasigi') || b.includes('corba kasigi') || b === 'yk') return miktar * 20;
  if (b.includes('tatli kasigi')) return miktar * 10;
  if (b.includes('cay kasigi')) return miktar * 5;
  if (b.includes('adet') || b.includes('tane') || b === '') return miktar * 60;
  if (b.includes('kase')) return miktar * 220;
  if (b.includes('paket')) return miktar * 400;
  return miktar * 100;
}

function eslesenBesinBul(malzemeAdi: string): TemelGidaBesini | undefined {
  const temiz = malzemeAdi.toLowerCase().replace(/[^a-z0-9çğıöşü\s]/g, ' ');
  for (const besin of TEMEL_GIDA_BESINLERI) {
    for (const anahtar of besin.anahtarlar) {
      if (temiz.includes(anahtar)) return besin;
    }
  }
  return undefined;
}

export function malzemelerdenKaloriHesapla(
  malzemeler: MalzemeKalemi[],
  porsiyonAdedi: number = 4
): KaloriBesinDegeri {
  let toplamKalori = 0;
  let toplamProtein = 0;
  let toplamKarb = 0;
  let toplamYag = 0;

  for (const kalem of malzemeler) {
    const gram = birimdenGramajCoz(kalem.miktar, kalem.birim);
    const besin = eslesenBesinBul(kalem.ad);
    if (besin) {
      const carpan = gram / 100;
      toplamKalori += besin.kalori100g * carpan;
      toplamProtein += besin.protein100g * carpan;
      toplamKarb += besin.karb100g * carpan;
      toplamYag += besin.yag100g * carpan;
    } else {
      // Bilinmeyen ev malzemesi için standart ortalama varsayım (100g = 130 kcal)
      const carpan = gram / 100;
      toplamKalori += 130 * carpan;
      toplamProtein += 4 * carpan;
      toplamKarb += 15 * carpan;
      toplamYag += 5 * carpan;
    }
  }

  const porsiyon = Math.max(1, porsiyonAdedi || 1);
  return {
    kalori: Math.max(50, Math.round(toplamKalori / porsiyon)),
    protein: Math.round((toplamProtein / porsiyon) * 10) / 10,
    karbonhidrat: Math.round((toplamKarb / porsiyon) * 10) / 10,
    yag: Math.round((toplamYag / porsiyon) * 10) / 10,
    porsiyon_bilgisi: `1 Porsiyon (Toplam ${porsiyon} porsiyonluk tariften hesaplandı)`,
  };
}
