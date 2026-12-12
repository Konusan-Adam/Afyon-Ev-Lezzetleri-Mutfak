export type YasalAlerjenKodu =
  | 'gluten'
  | 'sut_laktoz'
  | 'yumurta'
  | 'kuruyemis'
  | 'yer_fistigi'
  | 'soya'
  | 'susam'
  | 'kereviz'
  | 'hardal'
  | 'balik'
  | 'kabuklular'
  | 'yumusakcalar'
  | 'lupin'
  | 'kukurt_dioksit';

export interface AlerjenTanim {
  kod: YasalAlerjenKodu;
  baslik: string;
  kisaBaslik: string;
  ikon: string;
  renkSinifi: string;
  ornekler: string;
}

export interface KaloriBesinDegeri {
  kalori: number;
  protein: number;
  karbonhidrat: number;
  yag: number;
  porsiyon_bilgisi?: string;
}

export interface MalzemeKalemi {
  ad: string;
  miktar: number;
  birim: string;
}

export interface TarifVeBesinAnalizSonucu {
  tespitEdilenAlerjenler: YasalAlerjenKodu[];
  kaloriBilgisi: KaloriBesinDegeri;
  ayristirilanMalzemeler: MalzemeKalemi[];
  guvenSkoru: number;
}
