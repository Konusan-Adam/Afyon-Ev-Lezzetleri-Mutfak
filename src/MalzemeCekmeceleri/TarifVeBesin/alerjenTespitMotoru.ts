import { YasalAlerjenKodu } from './tipler';

interface AlerjenAnahtarHaritasi {
  kod: YasalAlerjenKodu;
  anahtarlar: string[];
}

const ALERJEN_ANAHTAR_KELIMELERI: AlerjenAnahtarHaritasi[] = [
  {
    kod: 'gluten',
    anahtarlar: [
      'un', 'bugday', 'makarna', 'sehriye', 'irmik', 'yufka', 'borek', 'bulgur',
      'ekmek', 'galeta', 'arpa', 'cavdar', 'eriste', 'kuskus', 'manti', 'katmer', 'bukme'
    ],
  },
  {
    kod: 'sut_laktoz',
    anahtarlar: [
      'sut', 'tereyag', 'tereyagi', 'yogurt', 'peynir', 'kaymak', 'krema', 'kasar',
      'lor', 'labne', 'corek', 'ayran', 'besamel', 'parmesan', 'mozzarella'
    ],
  },
  {
    kod: 'yumurta',
    anahtarlar: ['yumurta', 'sarisi', 'beyazi', 'mayonez'],
  },
  {
    kod: 'kuruyemis',
    anahtarlar: ['ceviz', 'findik', 'badem', 'fistik', 'antep fistigi', 'kaju', 'cam fistigi'],
  },
  {
    kod: 'yer_fistigi',
    anahtarlar: ['yer fistigi', 'fistik ezmesi', 'yerfistigi'],
  },
  {
    kod: 'susam',
    anahtarlar: ['susam', 'tahin', 'helva'],
  },
  {
    kod: 'soya',
    anahtarlar: ['soya', 'tofu', 'edamame'],
  },
  {
    kod: 'kereviz',
    anahtarlar: ['kereviz'],
  },
  {
    kod: 'hardal',
    anahtarlar: ['hardal'],
  },
  {
    kod: 'balik',
    anahtarlar: ['balik', 'hamsi', 'somon', 'levrek', 'cipura', 'alabalik', 'ton baligi'],
  },
  {
    kod: 'kabuklular',
    anahtarlar: ['karides', 'istakoz', 'yengec'],
  },
  {
    kod: 'yumusakcalar',
    anahtarlar: ['midye', 'kalamar', 'ahtapot'],
  },
  {
    kod: 'kukurt_dioksit',
    anahtarlar: ['kuru kayisi', 'kuru uzum', 'kuru incir', 'sirke'],
  },
  {
    kod: 'lupin',
    anahtarlar: ['aci bakla', 'lupin'],
  },
];

function metniTemizle(metin: string): string {
  return metin
    .toLowerCase()
    .replace(/['’"]/g, '')
    .replace(/[^a-z0-9çğıöşü\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function metindenAlerjenleriTespitEt(
  tarifMetni: string,
  malzemeler: string[] = []
): YasalAlerjenKodu[] {
  const birlesikHam = `${tarifMetni} ${malzemeler.join(' ')}`;
  const temiz = metniTemizle(birlesikHam);
  if (!temiz) return [];

  const tespitler = new Set<YasalAlerjenKodu>();

  for (const { kod, anahtarlar } of ALERJEN_ANAHTAR_KELIMELERI) {
    for (const anahtar of anahtarlar) {
      const desen = new RegExp(`(^|\\s)${anahtar}(\\s|$)`, 'i');
      if (desen.test(temiz)) {
        tespitler.add(kod);
        break;
      }
    }
  }

  return Array.from(tespitler);
}
