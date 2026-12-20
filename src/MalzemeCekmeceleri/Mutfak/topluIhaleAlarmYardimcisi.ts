import { TopluSiparisTalebiTipi } from '@/src/veritabani/VeriTipleri';
import { mutfakZiliCal, mutfakZiliDurdur } from './MutfakZilServisi';
import {
  androidKopruMevcutMu,
  androidSiparisSusturulduBildir,
  androidSiparisSusturulduMu,
  androidZilSustur,
} from './AndroidKopruServisi';
import { mutfakSesliAnonsYap } from './MutfakSesliAsistanServisi';
import { sekmeAlarmiDurdur } from '@/src/MalzemeCekmeceleri/SekmeAlarmi';

const SUSTURULAN_IHALE_ANAHTARI = 'afyon_susturulan_toplu_ihale_idleri';
const MAKS_SUSTURULAN_IHALE = 200;

export function ihaleAlarmAnahtariUret(ihaleId: string): string {
  return `ihale:${String(ihaleId || '').trim()}`;
}

export function susturulanIhaleleriYukle(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const ham = window.localStorage.getItem(SUSTURULAN_IHALE_ANAHTARI);
    if (!ham) return new Set();
    const liste = JSON.parse(ham);
    if (Array.isArray(liste)) {
      return new Set(liste.filter((id) => typeof id === 'string' && id.trim().length > 0));
    }
  } catch {}
  return new Set();
}

function susturulanIhaleleriKaydet(set: Set<string>) {
  if (typeof window === 'undefined') return;
  try {
    const dizi = Array.from(set).slice(-MAKS_SUSTURULAN_IHALE);
    window.localStorage.setItem(SUSTURULAN_IHALE_ANAHTARI, JSON.stringify(dizi));
  } catch {}
}

export function ihaleSusturulduMu(set: Set<string>, ihaleId: string): boolean {
  const temizId = String(ihaleId || '').trim();
  if (!temizId) return true;
  const anahtar = ihaleAlarmAnahtariUret(temizId);
  if (set.has(anahtar)) return true;
  if (androidSiparisSusturulduMu(anahtar)) {
    set.add(anahtar);
    susturulanIhaleleriKaydet(set);
    return true;
  }
  return false;
}

export function ihaleSusturulanlaraEkle(set: Set<string>, ihaleId: string): string {
  const anahtar = ihaleAlarmAnahtariUret(ihaleId);
  if (set.size >= MAKS_SUSTURULAN_IHALE) {
    const kirpilmis = Array.from(set).slice(-(MAKS_SUSTURULAN_IHALE - 1));
    set.clear();
    kirpilmis.forEach((k) => set.add(k));
  }
  if (!set.has(anahtar)) {
    set.add(anahtar);
    susturulanIhaleleriKaydet(set);
  }
  androidSiparisSusturulduBildir(anahtar);
  return anahtar;
}

export function topluIhaleAlarmiCal(ihale: TopluSiparisTalebiTipi): void {
  const anahtar = ihaleAlarmAnahtariUret(ihale.id);
  const miktar = Math.round(Number(ihale.kalan_miktar || 0));
  const birim = ihale.olcu_birimi || 'Porsiyon';
  const fiyat = Math.round(Number(ihale.birim_fiyat || 0));
  const tarihEk = ihale.teslim_tarihi ? ` • Teslim: ${ihale.teslim_tarihi}` : '';

  mutfakZiliCal(
    '📢 YENİ TOPLU İHALE GELDİ!',
    `${ihale.urun_adi} (${miktar} ${birim} • ${fiyat} ₺) • ${ihale.mahalle}${tarihEk}`,
    { kesintisiz: true, siparisId: anahtar }
  );

  if (!androidKopruMevcutMu()) {
    mutfakSesliAnonsYap(
      `Yeni toplu sipariş ihalesi geldi! ${ihale.urun_adi}, ${miktar} ${birim}, ${ihale.mahalle} bölgesi için pay alabilirsiniz.`
    );
  }
}

export function topluIhaleAlarmiSustur(set: Set<string>, ihaleId?: string | null): void {
  const temizId = String(ihaleId || '').trim();
  const anahtar = temizId ? ihaleSusturulanlaraEkle(set, temizId) : undefined;
  mutfakZiliDurdur(anahtar);
  sekmeAlarmiDurdur();
  androidZilSustur(anahtar);
}
