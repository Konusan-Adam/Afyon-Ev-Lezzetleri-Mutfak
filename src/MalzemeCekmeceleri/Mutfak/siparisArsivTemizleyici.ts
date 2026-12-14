import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import { belgeSil } from '@/src/veritabani/FirebaseKoleksiyonServisi';
import { mariadbBelgeGetir } from '@/src/veritabani/MariaDBApiServisi';

const ARSIV_BEKLEME_SURESI_MS = 3 * 60 * 60 * 1000;
const TEMIZLIK_ARALIGI_MS = 30 * 60 * 1000;
const SEFER_BASI_MAKS_SILME = 3;

let sonTemizlikZamani = 0;
let temizlikDevamEdiyor = false;
let yetkiKisitlandiMi = false;
const islenenBelgeIdleri = new Set<string>();

export async function arsivlenmisEskiSiparisleriTemizle(siparisler: any[]): Promise<void> {
  if (!canliFirebaseAktifMi() || yetkiKisitlandiMi || temizlikDevamEdiyor) return;
  if (!Array.isArray(siparisler) || siparisler.length === 0) return;

  const simdi = Date.now();
  if (simdi - sonTemizlikZamani < TEMIZLIK_ARALIGI_MS) return;

  const adaylar = siparisler
    .filter((s) => {
      if (!s?.id || islenenBelgeIdleri.has(s.id)) return false;
      const bittiMi = s.durum === 'teslim_edildi' || s.durum === 'iptal' || s.durum === 'iptal_edildi';
      if (!bittiMi || s.arsivlendi_mi !== true) return false;
      const arsivMs = typeof s.arsivlenme_zamani === 'string' ? Date.parse(s.arsivlenme_zamani) : NaN;
      return Number.isFinite(arsivMs) && simdi - arsivMs >= ARSIV_BEKLEME_SURESI_MS;
    })
    .slice(0, SEFER_BASI_MAKS_SILME);

  if (adaylar.length === 0) return;

  temizlikDevamEdiyor = true;
  sonTemizlikZamani = simdi;

  try {
    for (const sip of adaylar) {
      islenenBelgeIdleri.add(sip.id);
      const mariaKaydi = await mariadbBelgeGetir<any>('tamamlanan_siparisler', sip.id);
      if (!mariaKaydi) continue;

      try {
        await belgeSil('siparisler', sip.id);
      } catch (hata) {
        const mesaj = hata instanceof Error ? hata.message : String(hata);
        if (mesaj.includes('permission') || mesaj.includes('insufficient')) {
          yetkiKisitlandiMi = true;
          break;
        }
      }
    }
  } finally {
    temizlikDevamEdiyor = false;
  }
}
