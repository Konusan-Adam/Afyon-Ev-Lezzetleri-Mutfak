import React from 'react';
import { sistemHatasiBildir } from '@/src/MalzemeCekmeceleri/sistemDurumuServisi';
import { BakimEkrani } from './BakimEkrani';

interface HataSiniriProps {
  children: React.ReactNode;
}

interface HataSiniriDurumu {
  hataVar: boolean;
  hataKodu: string;
  mesaj: string;
}

function zararsizHataMi(mesaj: string): boolean {
  const kucuk = mesaj.toLowerCase();
  return (
    kucuk.includes('resizeobserver loop') ||
    kucuk.includes('websocket') ||
    kucuk.includes('script error.')
  );
}

export class HataSiniri extends React.Component<HataSiniriProps, HataSiniriDurumu> {
  private windowHataDinleyici: ((event: ErrorEvent) => void) | null = null;
  private rejectionDinleyici: ((event: PromiseRejectionEvent) => void) | null = null;

  constructor(props: HataSiniriProps) {
    super(props);
    this.state = {
      hataVar: false,
      hataKodu: '',
      mesaj: '',
    };
  }

  static getDerivedStateFromError(error: Error): HataSiniriDurumu {
    return {
      hataVar: true,
      hataKodu: error?.name || 'EKRAN_HATASI',
      mesaj: error?.message || 'Arayüz yüklenirken beklenmeyen bir hata oluştu.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    const kaynak = (info?.componentStack || '').trim().split('\n')[0] || window.location.pathname;
    void sistemHatasiBildir({
      hata_kodu: error?.name || 'REACT_ERROR_BOUNDARY',
      mesaj: error?.message || 'Beklenmeyen React ekran hatası',
      kaynak: `ErrorBoundary: ${kaynak}`,
      uygulama: 'afyon_mutfak',
    });
  }

  componentDidMount(): void {
    this.windowHataDinleyici = (event: ErrorEvent) => {
      // Kırık görsel / ses gibi kaynak yükleme hatalarında tüm ekranı kapatma
      const hedefEtiket = (event.target as HTMLElement | null)?.tagName;
      if (!event.error && hedefEtiket && ['IMG', 'AUDIO', 'VIDEO', 'LINK', 'SCRIPT'].includes(hedefEtiket)) {
        return;
      }

      const mesaj = event.error?.message || event.message || 'Bilinmeyen pencere hatası';
      if (zararsizHataMi(mesaj)) return;

      const hataKodu = event.error?.name || 'WINDOW_ERROR';
      const kaynak = [event.filename, event.lineno, event.colno].filter(Boolean).join(':') || window.location.href;

      void sistemHatasiBildir({
        hata_kodu: hataKodu,
        mesaj,
        kaynak,
        uygulama: 'afyon_mutfak',
      });

      if (event.error) {
        this.setState({
          hataVar: true,
          hataKodu,
          mesaj,
        });
      }
    };

    this.rejectionDinleyici = (event: PromiseRejectionEvent) => {
      const sebep = event.reason;
      const mesaj =
        (sebep instanceof Error ? sebep.message : typeof sebep === 'string' ? sebep : '') ||
        'Yakalanmamış asenkron işlem hatası';
      if (zararsizHataMi(mesaj)) return;

      void sistemHatasiBildir({
        hata_kodu: sebep instanceof Error ? sebep.name || 'UNHANDLED_REJECTION' : 'UNHANDLED_REJECTION',
        mesaj,
        kaynak: window.location.href,
        uygulama: 'afyon_mutfak',
      });
    };

    window.addEventListener('error', this.windowHataDinleyici);
    window.addEventListener('unhandledrejection', this.rejectionDinleyici);
  }

  componentWillUnmount(): void {
    if (this.windowHataDinleyici) {
      window.removeEventListener('error', this.windowHataDinleyici);
    }
    if (this.rejectionDinleyici) {
      window.removeEventListener('unhandledrejection', this.rejectionDinleyici);
    }
  }

  private sayfayiYenile = () => {
    this.setState({ hataVar: false, hataKodu: '', mesaj: '' });
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  render() {
    if (this.state.hataVar) {
      return (
        <BakimEkrani
          hataModu
          baslik="Kısa Bir Teknik Aksaklık Oluştu"
          mesaj="Beklenmeyen bir ekran hatası tespit edildi ve teknik ekibimize otomatik bilgi iletildi. Lütfen sayfayı yenileyip tekrar deneyiniz."
          hataKodu={this.state.hataKodu}
          onYenidenDene={this.sayfayiYenile}
        />
      );
    }

    return this.props.children;
  }
}
