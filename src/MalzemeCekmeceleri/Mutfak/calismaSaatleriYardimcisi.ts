export interface MesaiAraligi {
  baslangicDakika: number;
  bitisDakika: number;
  baslangicMetni: string;
  bitisMetni: string;
}

export function calismaSaatleriniCoze(metin?: string | null): MesaiAraligi | null {
  if (!metin || typeof metin !== 'string') return null;
  const eslesme = metin.match(/(\d{1,2})\s*[:.]\s*(\d{2})\s*[-–—]\s*(\d{1,2})\s*[:.]\s*(\d{2})/);
  if (!eslesme) return null;

  const basSaat = Number(eslesme[1]);
  const basDk = Number(eslesme[2]);
  const bitSaat = Number(eslesme[3]);
  const bitDk = Number(eslesme[4]);

  if (
    basSaat < 0 ||
    basSaat > 23 ||
    bitSaat < 0 ||
    bitSaat > 23 ||
    basDk < 0 ||
    basDk > 59 ||
    bitDk < 0 ||
    bitDk > 59
  ) {
    return null;
  }

  const baslangicDakika = basSaat * 60 + basDk;
  const bitisDakika = bitSaat * 60 + bitDk;
  if (baslangicDakika === bitisDakika) return null;

  return {
    baslangicDakika,
    bitisDakika,
    baslangicMetni: `${String(basSaat).padStart(2, '0')}:${String(basDk).padStart(2, '0')}`,
    bitisMetni: `${String(bitSaat).padStart(2, '0')}:${String(bitDk).padStart(2, '0')}`,
  };
}

export function istanbulSimdikiDakika(simdi: Date = new Date()): number {
  try {
    const parcalar = new Intl.DateTimeFormat('tr-TR', {
      timeZone: 'Europe/Istanbul',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(simdi);
    const saat = Number(parcalar.find((p) => p.type === 'hour')?.value ?? simdi.getHours());
    const dakika = Number(parcalar.find((p) => p.type === 'minute')?.value ?? simdi.getMinutes());
    return (saat % 24) * 60 + (dakika % 60);
  } catch {
    return simdi.getHours() * 60 + simdi.getMinutes();
  }
}

export function mesaiSaatleriIcindeMi(
  calismaSaatleriMetni?: string | null,
  simdi: Date = new Date()
): boolean {
  const aralik = calismaSaatleriniCoze(calismaSaatleriMetni);
  if (!aralik) return true;

  const suAn = istanbulSimdikiDakika(simdi);
  if (aralik.bitisDakika > aralik.baslangicDakika) {
    return suAn >= aralik.baslangicDakika && suAn < aralik.bitisDakika;
  }
  // Gece yarısını aşan çalışma saatleri (ör: 11:00 - 02:00)
  return suAn >= aralik.baslangicDakika || suAn < aralik.bitisDakika;
}

export function etkinHazirlikSuresiMetniOlustur(
  temelSure?: string | null,
  yogunlukEkDk: number = 0
): string {
  const baz = (temelSure || '25-35 dk').trim();
  const ek = Math.max(0, Math.round(Number(yogunlukEkDk) || 0));
  if (ek <= 0) return baz;

  const aralik = baz.match(/(\d+)\s*[-–]\s*(\d+)/);
  if (aralik) {
    const alt = Number(aralik[1]) + ek;
    const ust = Number(aralik[2]) + ek;
    return `${alt}-${ust} dk`;
  }

  const tek = baz.match(/(\d+)/);
  if (tek) {
    return `${Number(tek[1]) + ek} dk`;
  }

  return `${baz} (+${ek} dk)`;
}
