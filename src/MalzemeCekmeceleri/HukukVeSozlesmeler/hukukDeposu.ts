import { HukukiSozlesme, HukukiOnayLogu, CerezTercihleri } from './tipler';
import { canliFirebaseAktifMi } from '@/src/veritabani/FirebaseIstemcisi';
import {
  koleksiyonGetir,
  koleksiyonuCanliDinle,
  belgeKaydet,
  belgeSil,
} from '@/src/veritabani/FirebaseKoleksiyonServisi';
import {
  hukukiDelilDamgalaVeKaydet,
  yeniDelilKimligiUret,
} from './hukukiDelilServisi';

const YEREL_SOZLESMELER_ANAHTARI = 'afyon_hukuki_sozlesmeler_v5';
const YEREL_LOGLAR_ANAHTARI = 'afyon_hukuki_onay_loglari_v2';
const YEREL_CEREZ_ANAHTARI = 'afyon_cerez_tercihleri_v1';
const SILINEN_SOZLESMELER_ANAHTARI = 'afyon_silinen_sozlesmeler_v1';

export const VARSAYILAN_SOZLESMELER: Record<string, HukukiSozlesme> = {
  mutfak_kayit_sozlesmesi: {
    tur: 'mutfak_kayit_sozlesmesi',
    baslik: 'Yöresel Mutfak & Şef İş Ortaklığı ve Hijyen Taahhüt Sözleşmesi',
    kisaBaslik: 'Mutfak Kayıt Sözleşmesi',
    versiyon: '1.0.0',
    guncellenmeTarihi: '2026-11-22',
    zorunluMu: true,
    konum: 'asci_basvuru',
    silinebilirMi: false,
    icerik: `AFYON EV LEZZETLERİ PLATFORMU
SATICI, BUTİK MUTFAK VE TEDARİKÇİ İŞ BİRLİĞİ SÖZLEŞMESİ

MADDE 1 - TARAFLAR
1.1. PLATFORM (ARACI HİZMET SAĞLAYICI): Afyonkarahisar adresinde mukim, [Şahıs Şirketi Ticaret Unvanı / Ad-Soyad], Vergi Dairesi: [Vergi Dairesi], VKN/TCKN: [Numara] (İşbu Sözleşme’de kısaca "PLATFORM" olarak anılacaktır.)
1.2. SATICI (TİCARİ İŞLETME / BELGELİ MUTFAK / ŞUBE ALTI ÜRETİCİ / ŞEF): Platform üzerinden kendi ürettiği yöresel ve ev yapımı gıda/içecek ürünlerini son tüketicilere veya PLATFORM’a bağlı şube/bayilere satışa sunan, aşağıda künyesi yer alan gerçek veya tüzel kişi (İşbu Sözleşme’de kısaca "SATICI" olarak anılacaktır.)
• Ticaret Unvanı / Adı Soyadı: ........................................................
• Hukuki Statüsü: [  ] Vergi Levhalı Ticari İşletme / Belgeli Mutfak   |   [  ] GVK Onaylı Esnaf Muaflığı Belgesi Sahibi Üretici
• Vergi Dairesi ve VKN / TCKN: ........................................................
• Üretim / Teslimat Adresi: ........................................................
• KEP Adresi / E-Posta / Telefon: ........................................................
• Ticari Banka Hesap Sahibi ve IBAN: ........................................................

MADDE 2 - TANIMLAR
• 2.1. Platform: Mülkiyeti ve işletme hakkı PLATFORM’a ait olan internet sitesi, Android (APK) ve iOS tabanlı mobil uygulamalar ile satıcı yönetim panellerini,
• 2.2. Alıcı (Son Tüketici): Platform üzerinden bireysel tüketim amacıyla sipariş veren gerçek veya tüzel kişiyi,
• 2.3. Şube ve Franchise Bayileri: PLATFORM’un bizzat işlettiği fiziki satış noktalarını ve ilerleyen dönemlerde bayilik (franchise) sistemiyle ağa dahil edeceği tüm ticari şubeleri,
• 2.4. İç İletişim Sistemi (Panel): 6563 sayılı Kanun uyarınca tüm sipariş, bildirim, mutabakat ve itiraz süreçlerinin yürütüldüğü dijital yönetim ekranını,
• 2.5. Tepsi ve Ekipmanlar: B2B şube/bayi tedariği kapsamında ürün sevkiyatında kullanılan tepsi, fanus, gastronorm küvet ve taşıma kaplarını ifade eder.

MADDE 3 - SÖZLEŞMENİN KONUSU VE BAĞIMSIZLIK İLKESİ
3.1. İşbu Sözleşme; 6563 sayılı Elektronik Ticaretin Düzenlenmesi Hakkında Kanun ve ilgili ikincil mevzuat uyarınca "Aracı Hizmet Sağlayıcı" sıfatıyla hareket eden PLATFORM altyapısı üzerinden, SATICI’nın ürünlerini son tüketicilere (B2C) ve/veya PLATFORM’un kendi şubeleri ile gelecekteki franchise bayilerine (B2B) sunmasına ilişkin mali, operasyonel ve hukuki kuralları düzenler.
3.2. Taraflar birbirinden tamamen bağımsız tacir/üreticidir. İşbu Sözleşme; taraflar arasında ortaklık, acentelik, işçi-işveren veya alt işverenlik ilişkisi doğurmaz. SATICI, PLATFORM adına taahhütte bulunamaz.

MADDE 4 - VERGİ, FATURA, YILLIK BİLGİ DOĞRULAMA VE YASAL BELGELER
4.1. Vergi Mükellefi Satıcılar: Güncel Vergi Levhası, İşyeri Açma ve Çalışma Ruhsatı ve Tarım ve Orman Bakanlığı İşletme Kayıt/Onay Belgesi’ni sisteme yüklemek zorundadır. SATICI, son tüketicilere sattığı her ürün için Alıcı adına yasal süresi içinde e-Fatura, e-Arşiv Fatura veya ÖKC fişi; şube/franchise tedariklerinde ise ilgili ticari işletme adına sevk irsaliyesi ve fatura düzenlemekle yükümlüdür. Fatura düzenlenmemesinden doğacak tüm vergi cezaları münhasıran SATICI’ya aittir.
4.2. Vergi / Muafiyet — GVK Onaylı Esnaf Muaflığı Kapsamındaki Satıcılar: 193 sayılı Gelir Vergisi Kanunu’nun 9/10. maddesi kapsamında faaliyet gösteren SATICI; geçerli GVK Onaylı Esnaf Muaflığı Belgesi’ni sisteme yüklemek ve tüm ödemeleri yalnızca yasal mevzuatın zorunlu kıldığı ticari banka hesabı üzerinden almak zorundadır. Ciro limitlerinin aşılması veya belgenin iptali halinde doğacak tüm vergi ve cezalardan münhasıran SATICI sorumludur.
4.3. Yıllık Bilgi Doğrulama ve ETBİS Uyumu: 6563 sayılı Kanun uyarınca PLATFORM her takvim yılında en az bir kez SATICI’nın tanıtıcı bilgilerini (adres, vergi no, ruhsat) doğrular. SATICI, bilgilerinde meydana gelen değişiklikleri aynı gün Panel üzerinden bildirmekle yükümlüdür; doğrulama yapılmayan veya belgesi eksik kalan mağazalar mevzuat gereği satışa kapatılır.

MADDE 5 - GIDA GÜVENLİĞİ, ALERJEN BEYANI, SAĞLIK VE ACİL KARANTİNA
5.1. SATICI, ürettiği tüm ürünlerin 5996 sayılı Kanun’a, Türk Gıda Kodeksi’ne ve hijyen mevzuatına %100 uygun olduğunu, son kullanma tarihi geçmiş veya bozuk hammadde kullanmayacağını taahhüt eder.
5.2. Alerjen Bildirimi: SATICI, Panel’de oluşturduğu her üründe gramajı, içindekiler listesini ve glüten, süt ürünleri, yumurta, yer fıstığı, kuruyemiş, susam, soya gibi tüm alerjen uyarılarını eksiksiz yazmak zorundadır. Yanlış veya eksik beyan nedeniyle yaşanacak gıda zehirlenmesi, alerjik şok veya sağlık sorunlarından doğacak tüm hukuki ve cezai sorumluluk münhasıran SATICI’ya aittir.
5.3. Acil Karantina ve Denetim Yetkisi: PLATFORM, önceden haber vermeksizin üretim alanını denetleme ve ücretsiz numune alma hakkına sahiptir. Tek bir müşteriden dahi ciddi gıda zehirlenmesi veya yabancı madde (cam, metal, kıl vb.) şikayeti gelmesi halinde PLATFORM, inceleme ve laboratuvar analizi tamamlanana kadar SATICI’nın mağazasını derhal kapatma ve analiz masraflarını SATICI’nın hakedişinden kesme yetkisine sahiptir.
5.4. Rücu Hakkı: SATICI kusurundan dolayı Tarım ve Orman Bakanlığı, Sağlık Bakanlığı, Belediyeler veya Tüketici Hakem Heyetleri/Mahkemeleri tarafından PLATFORM’a kesilecek her türlü idari para cezası ve tazminat, ticari temerrüt faizi ile birlikte doğrudan SATICI’ya rücu edilir.

MADDE 6 - TEKNİK ALTYAPI (ANDROİD APK ZORUNLULUĞU), İOS SORUMSUZLUĞU VE GÖRSEL STANDARTLARI
6.1. Uygun İşletim Sistemi (Android Standardı): PLATFORM’un satıcı sipariş yönetim uygulaması; anlık sipariş bildirimlerinin ve sesli uyarıların arka planda kesintisiz çalışabilmesi amacıyla Android işletim sistemi (doğrudan APK kurulumu) mimarisi üzerine inşa edilmiştir. SATICI, sipariş alımını gerçekleştirmek üzere güncel ve stabil çalışan bir Android işletim sistemli cihaz (telefon veya tablet) kullanmayı, PLATFORM tarafından sunulan güncel APK dosyasını cihazına kurmayı ve çalışma saatleri boyunca cihazın internet bağlantısını, ses seviyesini, arka plan veri kullanımını ve bildirim izinlerini kesintisiz açık tutmayı kabul ve taahhüt eder.
6.2. iOS Kullanımı ve Kaçırılan Siparişlerin Sorumluluğu: PLATFORM’un iOS işletim sistemli cihazlara (iPhone/iPad) yönelik arka plan bildirim garantisi bulunmamaktadır. SATICI’nın Android yerine iOS işletim sistemli bir cihaz veya tarayıcı üzerinden sisteme erişmeye çalışması nedeniyle anlık bildirimlerin iletilmemesi, geç düşmesi, siparişlerin görülmemesi ve sipariş kaçırılması/iptal edilmesi hallerinde doğacak tüm ticari, idari ve cezai sorumluluk (keyfi iptal sayılması ve cezai şartlar dahil) münhasıran SATICI’ya aittir. SATICI, iOS kaynaklı bildirim aksaklıkları nedeniyle PLATFORM’a hiçbir kusur veya sorumluluk yükleyemez.
6.3. Teknik İhmal: Android cihazın eski/arızalı olması, APK güncellemelerinin yapılmaması veya bildirim/ses ayarlarının kapatılması nedeniyle kaçırılan siparişlerden de doğrudan SATICI sorumludur.
6.4. Gerçek Fotoğraf Zorunluluğu ve Sahte Marka Yasağı: SATICI, Panel’e yüklediği ürün görsellerinin bizzat kendi ürettiği gerçek ürünlere ait olduğunu taahhüt eder. Ayrıca Ticaret Bakanlığı düzenlemeleri uyarınca aynı mutfak/adres üzerinden izinsiz olarak birden fazla hayalet restoran/marka ismiyle mağaza açılması kesinlikle yasaktır. Bu yasağın ihlali halinde Bakanlık tarafından kesilecek tüm idari para cezaları SATICI’ya rücu edilir.

MADDE 7 - FİYAT EŞİTLİĞİ, ŞEFFAF HİZMET KALEMLERİ VE GÖNÜLLÜ KAMPANYALAR
7.1. Fiyat Eşitliği: SATICI, Platform üzerindeki ürün fiyatlarını ve porsiyon gramajlarını; kendi fiziki dükkanında, web sitesinde, sosyal medyada veya rakip platformlarda sunduğu fiyatlardan daha yüksek belirleyemez. Aksi tespit edilirse PLATFORM fiyatı otomatik dengeleme ve farkın 3 katı tutarında cezai şart kesme hakkına sahiptir.
7.2. Şeffaf Ücret Kalemleri ve Gönüllü Kampanyalar: Güncel Ticaret Bakanlığı düzenlemelerine tam uyum kapsamında; komisyon oranı, lojistik/kurye hizmet bedeli ve varsa reklam bedelleri Panel’de ayrı kalemler halinde şeffaf olarak gösterilir, zorunlu ek ücret uygulanmaz. İndirim kampanyaları ve kupon katılımları tamamen gönüllülük esasına dayanır; SATICI yalnızca Panel üzerinden açık onay verdiği kampanyaların maliyet payına katılır.

MADDE 8 - SİPARİŞ YÖNETİMİ, KEYFİ İPTAL VE KURYE BEKLEME CEZALARI
8.1. Onay ve Hazırlık: SATICI, düşen siparişleri en geç 3 (üç) dakika içinde onaylamak ve taahhüt ettiği hazırlık süresinde tamamlamak zorundadır. Paneli "Açık" unutup mutfağı kapatmak (Hayalet Mutfak) suretiyle siparişin iptaline yol açmak da Keyfi İptal sayılır.
8.2. 3 Keyfi İptal = 1 Ay Askıya Alma: SATICI’nın 1 (bir) takvim ayı içerisinde 3 (üç) defa keyfi sipariş iptali gerçekleştirmesi (veya stok güncellememesi/cihaz bildirimlerini kapalı tutması nedeniyle iptale sebebiyet vermesi) halinde, SATICI’nın hesabı PLATFORM tarafından 1 (bir) ay süreyle otomatik olarak askıya alınır. İhlalin tekrarı halinde Sözleşme tek taraflı feshedilir.
8.3. Kurye Bekleme ve Boşa Gitme Cezası: Siparişi teslim almak üzere SATICI adresine ulaşan kurye, ürün hazır değilse en fazla 7 (yedi) dakika bekler. SATICI’nın ürünü zamanında hazırlamaması nedeniyle kuryenin siparişi alamadan adresten ayrılması (kuryenin boşa gitmesi) halinde; kuryenin teslimat/operasyon ücreti PLATFORM tarafından kuryeye ödenir ve ödenen bu tutarın tamamı SATICI’nın hakedişinden doğrudan kesilir.
8.4. Standart Logolu Ambalaj Zorunluluğu ve Risk Devri: SATICI, Platform üzerinden gelen tüm siparişleri yalnızca PLATFORM tarafından belirlenen, onay verilen ve üzerinde PLATFORM’un marka/logosu bulunan standart gıda ambalajları, poşetleri ve güvenlik mühürleri ile paketlemek zorundadır; SATICI kendi inisiyatifiyle farklı, markasız veya kendi işletmesinin logosunu/iletişim bilgilerini taşıyan harici ambalaj kullanamaz. Ambalajların sızdırmaz ve ısı yalıtımlı olması şarttır. Ürün, PLATFORM logolu ve güvenlik mührü sağlam şekilde kuryeye teslim edilene kadar SATICI’nın; kuryeye teslim edildikten sonra Alıcı’ya ulaştırılana kadar kurye/lojistik sağlayıcının sorumluluğundadır. Standart dışı ambalaj kullanımı tespit edilmesi halinde sipariş bedeli SATICI’ya ödenmez ve Madde 12’deki cezai şart hükümleri uygulanır.
8.5. Gel-Al Teslimat: Gel-Al siparişlerde SATICI, Alıcı’dan uygulama üzerindeki 4 haneli teslimat doğrulama kodunu alarak Panel’e girmek zorundadır. Kod girilmeden yapılan teslimatlarda "ürün teslim alınmadı" itirazı haklı sayılır ve bedel SATICI’ya ödenmez.
8.6. İade Kesintileri: Bozuk, bayat, eksik, yanlış veya aşırı geç hazırlanan ürünler nedeniyle Alıcı’ya yapılan ücret iadeleri ve telafi kuponları SATICI’nın hakedişinden mahsup edilir. Bir Defalık Özür / Telafi Yemeği Kesintisi: SATICI kaynaklı kusur (eksik, yanlış, yanık, dökülmüş veya aşırı gecikmiş ürün) nedeniyle PLATFORM’un müşteri memnuniyetini korumak amacıyla Alıcı’ya bir (1) defaya mahsus ücretsiz özür/telafi yemeği göndermesi halinde; telafi ürününün bedeli ile kurye gönderim ücreti SATICI’nın hakedişinden doğrudan mahsup edilir.

MADDE 9 - ALGORİTMA, PUANLAMA VE YORUM MANİPÜLASYONU YASAĞI
9.1. Mağaza sıralaması; onay hızı, hazırlık süresine uyum, iptal oranı ve müşteri puanları gibi objektif kriterlere göre belirlenir. SATICI algoritmik sıralama nedeniyle tazminat talep edemez.
9.2. Sahte Sipariş ve Manipülasyon Yasağı: SATICI’nın kendi kendine, yakınlarına veya çalışanlarına kuponlu/sahte sipariş verdirerek puanını yükseltmesi veya platform kampanya bütçesini suistimal etmesi halinde; ilgili siparişlerin bedeline el konulur, mağaza kapatılır ve 50.000,00 TL manipülasyon cezası uygulanır.

MADDE 10 - ŞUBE / FRANCHİSE TEDARİĞİ, TEPSİ/FANUS ZİMMETİ VE REÇETE GİZLİLİĞİ (B2B)
10.1. Ekipman Tedariği ve Mülkiyet: SATICI’nın, PLATFORM’un işlettiği şubelere veya ileride sisteme dahil edeceği franchise bayilerine toplu/tepsi bazlı ürün tedarik etmesi halinde; sevkiyatta kullanılacak tepsi, fanus, gastronorm küvet ve taşıma ekipmanları SATICI tarafından karşılanır. Bu ekipmanların mülkiyeti SATICI’ya aittir.
10.2. Devir, Temizlik ve İade: Şubelere teslim edilen tepsi ve fanuslar, ürün tüketildikten veya devredildikten sonra SATICI’ya iade edilir. İşbu Sözleşme’nin herhangi bir nedenle feshedilmesi veya sona ermesi halinde, şubeler ve bayiler bünyesinde bulunan tüm tepsi, fanus ve ekipmanlar 7 (yedi) iş günü içinde eksiksiz olarak SATICI’ya iade edilir.
10.3. B2B Doğrudan Satış Yasağı ve Reçete Gizliliği: SATICI, PLATFORM aracılığıyla ürün tedarik ettiği PLATFORM şubelerine veya gelecekteki franchise bayilerine, PLATFORM’u devre dışı bırakarak doğrudan satış yapamaz, gizli tedarik anlaşması kuramaz; şubelere özel geliştirilen reçeteleri üçüncü kişilere/rakip şubelere satamaz.

MADDE 11 - KOMİSYON, KURYE ÜCRETİ, %1 E-TİCARET STOPAJI VE 5.000 TL ALT SINIRI
11.1. Komisyon ve Kurye Ücreti Ayrımı: PLATFORM’un aracılık komisyon oranı Panel’de ilan edilir. Kurye teslimat ücretleri sipariş tutarından ayrı olarak hesaplanır, Alıcı’dan tahsil edilir ve PLATFORM tarafından ilgili kurye/lojistik sistemine yatırılır. SATICI’nın hakedişi yalnızca kendi ürün bedelleri üzerinden hesaplanır (Madde 8.3’teki kurye bekleme/boşa gitme cezaları hariçtir).
11.2. 5.000 TL Ödeme Alt Sınırı: SATICI’nın net hakediş ödemesinin yapılabilmesi için, içeride biriken kesinleşmiş (itiraz süresi dolmuş) net bakiyenin en az 5.000,00 TL (Beş Bin Türk Lirası) tutarına ulaşması şarttır. Bakiye 5.000 TL’nin altında kaldığı sürece tutar bir sonraki ödeme dönemine devreder. Alt sınıra ulaşan bakiyeler, mutabakat takvimine göre SATICI’nın ticari IBAN hesabına aktarılır.
11.3. Fesih Halinde Bakiye Ödemesi: Sözleşme’nin feshedilmesi veya hesabın kapatılması durumunda 5.000 TL alt sınırı aranmaz; içeride kalan net bakiye, olası müşteri iade ve şikayet risklerinin kesinleşmesi amacıyla fesih tarihinden itibaren 30 (otuz) gün bloke edildikten sonra varsa cezai şart ve kesintiler düşülerek ödenir.
11.4. %1 E-Ticaret Stopajı ve Chargeback (Ters İbraz): 7524 sayılı Kanun ve ilgili Cumhurbaşkanı Kararı uyarınca PLATFORM, SATICI’ya yapacağı ödemelerden KDV hariç satış bedeli üzerinden %1 oranında (veya güncel yasal oranda) gelir/kurumlar vergisi tevkifatı (stopaj) keserek vergi dairesine yatırır ve kalan net tutarı öder. İptal/iade edilen işlemlerde vergi mevzuatı gereği mahsup prosedürü uygulanır. Ayrıca Alıcı’nın bankasına yaptığı ters ibraz (chargeback / çalıntı kart) başvurusu nedeniyle bankaca PLATFORM’dan geri çekilen tutarlar, SATICI’nın hakedişinden doğrudan mahsup edilir.
11.5. Mutabakat Kesinliği (7 Gün İtiraz Süresi): Panel üzerinden yayınlanan haftalık/aylık hakediş mutabakatlarına SATICI tarafından 7 (yedi) gün içinde yazılı itiraz edilmemesi halinde mutabakat kesinleşmiş sayılır; geriye dönük alacak veya fark talebinde bulunulamaz.

MADDE 12 - PLATFORMU ARADAN ÇIKARMA VE MÜŞTERİYE KART/NUMARA GÖNDERME YASAĞI
12.1. Kesin Yasak: SATICI; sipariş paketlerinin içine veya üzerine kendi işletmesine ait kartvizit, broşür, el ilanı, telefon numarası, WhatsApp hattı, IBAN bilgisi veya sosyal medya adresi koyamaz; sipariş teslimatı veya Gel-Al sırasında Alıcı’ya "Bir dahakine direkt beni ara, komisyon ödemeyelim, daha ucuza vereyim" şeklinde sözlü veya yazılı teklifte bulunamaz; PLATFORM üzerinden tanıştığı müşterilere platform dışı doğrudan satış yapamaz.
12.2. Müşteri Başına 50.000 TL Katlanarak Artan Cezai Şart: SATICI’nın işbu maddeye aykırı davrandığının (müşteri bildirimi, gizli müşteri denetimi, paket içi materyal tespiti veya mesaj kaydı ile) saptanması halinde; SATICI, tespit edilen HER BİR TEKİL MÜŞTERİ BAŞINA 50.000,00 TL (Elli Bin Türk Lirası) tutarında cezai şart ödemeyi gayrikabili rücu kabul ve taahhüt eder. Bu ceza müşteri sayısına göre katlanarak artar (Örneğin; 2 müşteride 100.000 TL, 3 müşteride 150.000 TL). B2B kapsamında şube veya bayilerin ayartılması halinde ise her bir şube/bayi için 100.000,00 TL cezai şart uygulanır.
12.3. Savunma Prosedürü ve Tahsil: 6563 sayılı Kanun uyarınca kesin belge ve kayıtlarla sabit olmayan durumlarda PLATFORM, cezai şart uygulamadan önce Panel üzerinden SATICI’ya açıklama/savunma hakkı tanır. İhlalin sabit olması halinde PLATFORM, cezai şartı ihtara gerek kalmaksızın SATICI’nın hakedişlerinden doğrudan mahsup etme, bakiye yetmezse icra takibi başlatma ve Sözleşme’yi tazminatsız feshetme hakkına sahiptir. SATICI, cezai şart tutarının fahiş olduğu iddiasıyla tenkis (indirim) talep etmeyeceğini peşinen kabul eder.

MADDE 13 - KURYE GÜVENLİĞİ, KVKK, MÜCBİR SEBEP VE DELİL SÖZLEŞMESİ
13.1. Kurye ve Personel Güvenliği: SATICI veya çalışanlarının kuryelere ya da PLATFORM personeline hakaret etmesi, tehditte bulunması veya fiziki/sözlü saldırıda bulunması halinde hesap sorgusuz kapatılır ve doğacak zararlar tazmin ettirilir.
13.2. KVKK ve Gizlilik: SATICI, Alıcı’ya ait kişisel verileri 6698 sayılı KVKK uyarınca yalnızca ilgili siparişin teslimi amacıyla kullanabilir; kaydedemez, pazarlama amacıyla arayamaz ve üçüncü kişilerle paylaşamaz. Veri ihlalinden doğacak tüm cezalar SATICI’ya rücu edilir. PLATFORM, SATICI’nın marka adını ve ürün görsellerini reklam ve tanıtımda ücretsiz kullanabilir.
13.3. Mücbir Sebep ve Sistem Kesintileri: Sunucu kesintisi, internet altyapı arızası, siber saldırı, doğal afet, salgın veya resmi makam kararları gibi mücbir sebep ve teknik aksaklıklarda PLATFORM’un hizmeti geçici olarak durması nedeniyle SATICI ciro kaybı veya tazminat talebinde bulunamaz.
13.4. Delil Sözleşmesi (HMK m. 193): Taraflar, işbu Sözleşme’den doğacak her türlü uyuşmazlıkta PLATFORM’un sunucu kayıtlarının (log), veritabanı verilerinin, Panel yazışmalarının ve uygulama bildirim kayıtlarının kesin ve münhasır delil teşkil edeceğini kabul eder.

MADDE 14 - SÖZLEŞME DEVRİ, BÖLÜNEBİLİRLİK, FESİH VE YETKİLİ MAHKEME
14.1. Devir Hakkı: SATICI, işletmesini devretse dahi bu Sözleşme’yi ve Panel hesabını PLATFORM’un yazılı onayı olmadan üçüncü kişilere devredemez. PLATFORM ise işbu Sözleşme’yi, ileride kuracağı Limited/Anonim şirketlere veya grup şirketlerine SATICI’nın ayrıca onayına gerek olmaksızın devretme hakkına sahiptir.
14.2. Bölünebilirlik ve Feragat Sayılmama: Sözleşme’nin herhangi bir hükmünün mahkemece geçersiz sayılması diğer maddelerin geçerliliğini etkilemez. PLATFORM’un bir ihlale karşı yaptırım uygulamayı ertelemesi bu haktan feragat ettiği anlamına gelmez.
14.3. Değişiklik ve Fesih: PLATFORM, 6563 sayılı Kanun kapsamında komisyon oranları veya Sözleşme hükümlerinde yapacağı değişiklikleri yürürlüğe girmeden en az 7 (yedi) gün önce Panel üzerinden duyurur. SATICI’nın itiraz etmemesi veya sipariş kabulüne devam etmesi değişiklikleri kabul ettiği anlamına gelir.
14.4. Yürürlük ve Yetki: İşbu 14 (on dört) ana maddeden oluşan Sözleşme, taraflarca elektronik ortamda onaylandığı veya ıslak imza ile imzalandığı tarihte yürürlüğe girer. İhtilaflarda Afyonkarahisar Mahkemeleri ve İcra Daireleri münhasıran yetkilidir.
PLATFORM (İMZA / KAŞE) | SATICI / MUTFAK (İMZA / KAŞE)
Ad Soyad / Unvan: .................................... | Ad Soyad / Unvan: ....................................
Tarih: ..... / ..... / 2026 | Tarih: ..... / ..... / 2026`,
  },
  kurye_kayit_sozlesmesi: {
    tur: 'kurye_kayit_sozlesmesi',
    baslik: 'Kurye Taşıma ve Bağımsız Hizmet Sözleşmesi',
    kisaBaslik: 'Kurye Taşıma Sözleşmesi',
    versiyon: '1.0.0',
    guncellenmeTarihi: '2026-10-19',
    zorunluMu: true,
    konum: 'kurye_basvuru',
    silinebilirMi: false,
    icerik: `MADDE 1 - TARAFLAR
İşbu Sözleşme, Afyon Ev Lezzetleri Platformu ile platform üzerinden paket sipariş dağıtım hizmeti sunan "Kurye" arasında akdedilmiştir.

MADDE 2 - HİZMETİN KAPSAMI VE KURALLARI
2.1. Kurye, mutfaktan teslim aldığı sıcak/taze ev yemeklerini termal çantada, dökülmeden ve belirlenen tahmini sürede müşteriye teslim etmekle yükümlüdür.
2.2. Kurye, teslimat esnasında trafik kurallarına ve nezaket standartlarına eksiksiz riayet edecektir.
2.3. Teslimat sırasında müşteriden PIN kodu veya onay alınarak sipariş başarıyla tamamlanır.

MADDE 3 - SEFER BAŞINA HAKEDİŞ VE ÖDEMELER
3.1. Kurye, tamamlanan her başarılı teslimat için km ve paket başı belirlenen hak edişi kazanır.
3.2. Biriken bakiye, Kurye Paneli üzerinden talep edildiğinde kayıtlı banka hesabına aktarılır.

MADDE 4 - GÜVENLİK VE SORUMLULUK
Kuryenin kendi aracının muayene, sigorta ve ehliyet geçerliliğinden bizzat kendisi sorumludur.`,
  },
  kullanici_sozlesmesi: {
    tur: 'kullanici_sozlesmesi',
    baslik: 'Kullanıcı ve Üyelik Sözleşmesi',
    kisaBaslik: 'Kullanıcı Sözleşmesi',
    versiyon: '1.0.0',
    guncellenmeTarihi: '2026-10-19',
    zorunluMu: true,
    konum: 'kayit',
    silinebilirMi: false,
    icerik: `1. GENEL ŞARTLAR
Afyon Ev Lezzetleri platformuna üye olan veya sipariş veren her kullanıcı bu sözleşmeyi kabul etmiş sayılır.

2. HESAP GÜVENLİĞİ
Kullanıcı, hesabına ait telefon numarası ve şifrenin güvenliğinden kendisi sorumludur. Gerçek dışı veya başkasına ait telefon numarasıyla işlem yapılması hukuki ve cezai sorumluluk doğurur.

3. KULLANIM KURALLARI
Platform üzerinde asılsız sipariş vermek, kuryeyi kasıtlı olarak bekletmek veya teslimatı keyfi reddetmek kullanıcının hesabının kalıcı olarak engellenmesine ve yasal işlem başlatılmasına yol açar.`,
  },
  kvkk_aydinlatma: {
    tur: 'kvkk_aydinlatma',
    baslik: 'KVKK Aydınlatma ve Açık Rıza Metni',
    kisaBaslik: 'KVKK Aydınlatma Metni',
    versiyon: '1.0.0',
    guncellenmeTarihi: '2026-10-19',
    zorunluMu: true,
    konum: 'genel',
    silinebilirMi: false,
    icerik: `6698 Sayılı Kişisel Verilerin Korunması Kanunu (KVKK) uyarınca:
Veri Sorumlusu sıfatıyla Afyon Ev Lezzetleri olarak;
1. İŞLENEN KİŞİSEL VERİLER: Ad, Soyad, Cep Telefon Numarası, Teslimat Adresi, Sipariş Geçmişi, Cihaz IP ve Tarayıcı Bilgileri.
2. VERİ İŞLEME AMAÇLARI: Siparişlerin doğru adrese ulaştırılması, kurye koordinasyonu, yasal faturalandırma ve müşteri memnuniyeti analizi.
3. VERİ AKTARIMI: Verileriniz yalnızca siparişi hazırlayan Mutfak ile siparişi getiren Kurye'ye teslimatın ifası amacıyla sınırlı olarak aktarılır. Üçüncü şahıslara ticari amaçla satılamaz.
4. HAKLARINIZ: KVKK Madde 11 uyarınca dilediğiniz zaman verilerinizin silinmesini veya düzeltilmesini talep edebilirsiniz.`,
  },
  mesafeli_satis: {
    tur: 'mesafeli_satis',
    baslik: 'Mesafeli Satış Sözleşmesi',
    kisaBaslik: 'Mesafeli Satış Sözleşmesi',
    versiyon: '1.0.0',
    guncellenmeTarihi: '2026-10-19',
    zorunluMu: true,
    konum: 'siparis',
    silinebilirMi: false,
    icerik: `MADDE 1 - TARAFLAR
1.1. SATICI: Afyon Ev Lezzetleri Aracılık Platformu.
1.2. ALICI: Siparişi veren ve ödeme yükümlülüğü altına giren müşteri.

MADDE 2 - SÖZLEŞMENİN KONUSU
ALICI'nın platform üzerinden siparişini verdiği ev yemeklerinin satışı ve teslimi ile ilgili hak ve yükümlülüklerin saptanmasıdır.

MADDE 3 - CAYMA HAKKI İSTİSNASI
6502 sayılı Kanun uyarınca; çabuk bozulabilen taze sıcak yemeklerde cayma hakkı bulunmamaktadır.`,
  },
  cerez_politikasi: {
    tur: 'cerez_politikasi',
    baslik: 'Çerez (Cookie) Politikası',
    kisaBaslik: 'Çerez Politikası',
    versiyon: '1.0.0',
    guncellenmeTarihi: '2026-10-19',
    zorunluMu: false,
    konum: 'genel',
    silinebilirMi: false,
    icerik: `Afyon Ev Lezzetleri olarak sitemizde güvenli bir alışveriş deneyimi sunmak amacıyla zorunlu ve analitik çerezler kullanmaktayız.`,
  },
};

function firestoreSozlesmeleriniHaritayaCevir(
  fbSozlesmeler: HukukiSozlesme[]
): Record<string, HukukiSozlesme> {
  // Tek gerçek kaynak Firestore \`sozlesmeler\` koleksiyonudur. Admin panelindeki başlık, kısa başlık, metin ve versiyonlar birebir korunur.
  const harita: Record<string, HukukiSozlesme> = {};
  fbSozlesmeler.forEach((s) => {
    const turKodu = (s.tur || s.id || '').trim();
    if (!turKodu) return;
    harita[turKodu] = {
      ...s,
      tur: turKodu,
      baslik: s.baslik || VARSAYILAN_SOZLESMELER[turKodu]?.baslik || turKodu,
      kisaBaslik: s.kisaBaslik || s.baslik || VARSAYILAN_SOZLESMELER[turKodu]?.kisaBaslik || turKodu,
      icerik: s.icerik || VARSAYILAN_SOZLESMELER[turKodu]?.icerik || '',
      versiyon: s.versiyon || '1.0.0',
      zorunluMu: s.zorunluMu !== false,
    };
  });
  return harita;
}

export function mutfakKayitSozlesmeleriniFiltrele(
  harita: Record<string, HukukiSozlesme>,
  mutfakTuru?: 'ev_mutfagi' | 'ticari_restoran'
): HukukiSozlesme[] {
  const mutfakKonumlari = new Set(['asci_basvuru', 'mutfak', 'tumu', 'her_ikisi']);
  const genelMutfakRolleri = new Set(['mutfak', 'asci_basvuru', 'tumu']);
  const seciliRoller = new Set(
    mutfakTuru
      ? [...genelMutfakRolleri, mutfakTuru]
      : [...genelMutfakRolleri, 'ev_mutfagi', 'ticari_restoran']
  );

  const uygunlar = Object.values(harita).filter((s) => {
    if (s.aktifMi === false) return false;
    if (s.tur === 'cerez_politikasi') return false;

    const roller = Array.isArray(s.hedefRoller) ? s.hedefRoller : [];
    const paneller = Array.isArray(s.hedefPaneller) ? s.hedefPaneller : [];
    if (roller.length > 0 || paneller.length > 0) {
      return (
        roller.some((r) => seciliRoller.has(String(r).toLowerCase())) ||
        paneller.some((p) => mutfakKonumlari.has(String(p).toLowerCase()))
      );
    }

    const konum = String(s.konum || 'genel').toLowerCase();
    if (mutfakKonumlari.has(konum)) return true;
    if (konum === 'genel') return true;
    return false;
  });

  const oncelik = (tur: string): number => {
    if (tur === 'mutfak_kayit_sozlesmesi') return 1;
    if (tur === 'kvkk_aydinlatma') return 2;
    return 10;
  };

  return uygunlar.sort((a, b) => {
    const oa = typeof a.sira === 'number' ? a.sira : oncelik(a.tur);
    const ob = typeof b.sira === 'number' ? b.sira : oncelik(b.tur);
    if (oa !== ob) return oa - ob;
    return (a.baslik || '').localeCompare(b.baslik || '', 'tr');
  });
}

export const hukukiSozlesmeleriGetir = (): Record<string, HukukiSozlesme> => {
  try {
    const kayitli = localStorage.getItem(YEREL_SOZLESMELER_ANAHTARI);
    if (kayitli) {
      const parsed = JSON.parse(kayitli);
      if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Sözleşmeler yüklenemedi, varsayılanlar devrede:', e);
  }
  return VARSAYILAN_SOZLESMELER;
};

const SOZLESME_ONBELLEK_SURESI_MS = 5 * 60 * 1000;
let sozlesmeOnbellek: { veriler: Record<string, HukukiSozlesme>; zaman: number } | null = null;
let devamEdenSozlesmeIstegi: Promise<Record<string, HukukiSozlesme>> | null = null;
let sozlesmeTohumlamaDenendi = false;

// Canlı Firestore'dan sözleşmeleri tek gerçek kaynak olarak çekip senkronize et (TTL önbellekli)
export const hukukiSozlesmeleriCanliSenkronizeEt = async (
  zorlaYenile = false
): Promise<Record<string, HukukiSozlesme>> => {
  const simdi = Date.now();
  if (!zorlaYenile && sozlesmeOnbellek && simdi - sozlesmeOnbellek.zaman < SOZLESME_ONBELLEK_SURESI_MS) {
    return sozlesmeOnbellek.veriler;
  }

  if (!zorlaYenile && devamEdenSozlesmeIstegi) {
    return devamEdenSozlesmeIstegi;
  }

  if (canliFirebaseAktifMi()) {
    const istek = (async () => {
      try {
        const fbSozlesmeler = await koleksiyonGetir<HukukiSozlesme>('sozlesmeler', 30);
        if (fbSozlesmeler && fbSozlesmeler.length > 0) {
          const sozlesmeHaritasi = firestoreSozlesmeleriniHaritayaCevir(fbSozlesmeler);
          localStorage.setItem(YEREL_SOZLESMELER_ANAHTARI, JSON.stringify(sozlesmeHaritasi));
          sozlesmeOnbellek = { veriler: sozlesmeHaritasi, zaman: Date.now() };
          return sozlesmeHaritasi;
        } else if (!sozlesmeTohumlamaDenendi) {
          sozlesmeTohumlamaDenendi = true;
          for (const anahtar of Object.keys(VARSAYILAN_SOZLESMELER)) {
            await belgeKaydet('sozlesmeler', anahtar, VARSAYILAN_SOZLESMELER[anahtar]);
          }
          localStorage.setItem(YEREL_SOZLESMELER_ANAHTARI, JSON.stringify(VARSAYILAN_SOZLESMELER));
          sozlesmeOnbellek = { veriler: VARSAYILAN_SOZLESMELER, zaman: Date.now() };
          return VARSAYILAN_SOZLESMELER;
        }
      } catch (hata) {
        console.warn('Firebase sözleşme senkronizasyon hatası:', hata);
      }
      return hukukiSozlesmeleriGetir();
    })().finally(() => {
      devamEdenSozlesmeIstegi = null;
    });

    devamEdenSozlesmeIstegi = istek;
    return istek;
  }
  return hukukiSozlesmeleriGetir();
};

export const hukukiSozlesmeleriCanliDinle = (
  geriCagirim: (sozlesmeler: Record<string, HukukiSozlesme>) => void
): (() => void) => {
  if (!canliFirebaseAktifMi()) {
    geriCagirim(hukukiSozlesmeleriGetir());
    return () => {};
  }

  return koleksiyonuCanliDinle<HukukiSozlesme>('sozlesmeler', (fbSozlesmeler) => {
    if (!fbSozlesmeler || fbSozlesmeler.length === 0) return;
    const harita = firestoreSozlesmeleriniHaritayaCevir(fbSozlesmeler);
    try {
      localStorage.setItem(YEREL_SOZLESMELER_ANAHTARI, JSON.stringify(harita));
    } catch {}
    geriCagirim(harita);
  });
};

export const sozlesmeGuncelle = (sozlesme: HukukiSozlesme): boolean => {
  try {
    const mevcut = hukukiSozlesmeleriGetir();
    const guncelSozlesme = {
      ...sozlesme,
      guncellenmeTarihi: new Date().toISOString().split('T')[0],
    };
    mevcut[sozlesme.tur] = guncelSozlesme;
    localStorage.setItem(YEREL_SOZLESMELER_ANAHTARI, JSON.stringify(mevcut));

    if (canliFirebaseAktifMi()) {
      belgeKaydet('sozlesmeler', sozlesme.tur, guncelSozlesme).catch(() => {});
    }
    return true;
  } catch (e) {
    console.error('Sözleşme güncellenemedi:', e);
    return false;
  }
};

export const yeniSozlesmeEkle = (
  sozlesme: Omit<HukukiSozlesme, 'guncellenmeTarihi' | 'silinebilirMi'>
): boolean => {
  try {
    const mevcut = hukukiSozlesmeleriGetir();
    const kod = sozlesme.tur.trim().toLowerCase().replace(/\s+/g, '_');
    const yeni: HukukiSozlesme = {
      ...sozlesme,
      tur: kod,
      guncellenmeTarihi: new Date().toISOString().split('T')[0],
      silinebilirMi: true,
    };
    mevcut[kod] = yeni;
    localStorage.setItem(YEREL_SOZLESMELER_ANAHTARI, JSON.stringify(mevcut));

    try {
      const silinenler: string[] = JSON.parse(
        localStorage.getItem(SILINEN_SOZLESMELER_ANAHTARI) || '[]'
      );
      const guncelSilinenler = silinenler.filter((s) => s !== kod);
      localStorage.setItem(SILINEN_SOZLESMELER_ANAHTARI, JSON.stringify(guncelSilinenler));
    } catch {}

    if (canliFirebaseAktifMi()) {
      belgeKaydet('sozlesmeler', kod, yeni).catch(() => {});
    }
    return true;
  } catch (e) {
    console.error('Yeni sözleşme eklenemedi:', e);
    return false;
  }
};

export const sozlesmeSil = (tur: string): boolean => {
  try {
    const mevcut = hukukiSozlesmeleriGetir();
    if (mevcut[tur] && mevcut[tur].silinebilirMi !== false) {
      delete mevcut[tur];
      localStorage.setItem(YEREL_SOZLESMELER_ANAHTARI, JSON.stringify(mevcut));

      try {
        const silinenler: string[] = JSON.parse(
          localStorage.getItem(SILINEN_SOZLESMELER_ANAHTARI) || '[]'
        );
        if (!silinenler.includes(tur)) {
          silinenler.push(tur);
          localStorage.setItem(SILINEN_SOZLESMELER_ANAHTARI, JSON.stringify(silinenler));
        }
      } catch {}

      if (canliFirebaseAktifMi()) {
        belgeSil('sozlesmeler', tur).catch((err) => {
          console.warn('Firebase sözleşme silme uyarısı:', err);
        });
      }
      return true;
    }
    return false;
  } catch (e) {
    console.error('Sözleşme silinemedi:', e);
    return false;
  }
};

export const hukukiLoglariGetir = (): HukukiOnayLogu[] => {
  try {
    const kayitli = localStorage.getItem(YEREL_LOGLAR_ANAHTARI);
    if (kayitli) {
      return JSON.parse(kayitli);
    }
  } catch (e) {
    console.warn('Loglar yüklenemedi:', e);
  }
  return [];
};

export const hukukiLoglariCanliGetir = async (): Promise<HukukiOnayLogu[]> => {
  if (canliFirebaseAktifMi()) {
    try {
      const fbLoglar = await koleksiyonGetir<HukukiOnayLogu>('hukuki_onay_loglari', 100);
      if (fbLoglar && fbLoglar.length > 0) {
        fbLoglar.sort((a, b) => (b.kimlik > a.kimlik ? 1 : -1));
        localStorage.setItem(YEREL_LOGLAR_ANAHTARI, JSON.stringify(fbLoglar));
        return fbLoglar;
      }
    } catch {}
  }
  return hukukiLoglariGetir();
};

export const hukukiLogKaydet = (
  logVerisi: Omit<HukukiOnayLogu, 'kimlik' | 'tarihSaat' | 'ipAdresi' | 'cihazBilgisi'> & {
    sozlesmeIcerigi?: string;
  }
): HukukiOnayLogu => {
  const kimlik = yeniDelilKimligiUret();
  const cihazBilgisi =
    typeof navigator !== 'undefined' && navigator.userAgent
      ? navigator.userAgent.substring(0, 120)
      : 'Bilinmeyen İstemci';

  const onizlemeLog: HukukiOnayLogu = {
    kimlik,
    tarihSaat: new Date().toLocaleString('tr-TR'),
    ipAdresi: 'bekleniyor',
    cihazBilgisi,
    ...logVerisi,
  };

  hukukiDelilDamgalaVeKaydet({
    kimlik,
    sozlesmeTuru: logVerisi.sozlesmeTuru,
    sozlesmeVersiyonu: logVerisi.sozlesmeVersiyonu,
    islemTuru: logVerisi.islemTuru,
    onaylandiMi: logVerisi.onaylandiMi,
    sozlesmeIcerigi: logVerisi.sozlesmeIcerigi,
    ilgiliKayitId: logVerisi.ilgiliKayitId,
    kullaniciKimlik: logVerisi.kullaniciKimlik,
    kullaniciTelefon: logVerisi.kullaniciTelefon,
    kullaniciAdSoyad: logVerisi.kullaniciAdSoyad,
    ekDetay: logVerisi.ekDetay,
  }).catch((e) => {
    console.warn('Hukuki zaman damgası kaydı tamamlanamadı:', e);
  });

  return onizlemeLog;
};

export const cerezTercihleriniGetir = (): CerezTercihleri | null => {
  try {
    const kayitli = localStorage.getItem(YEREL_CEREZ_ANAHTARI);
    if (kayitli) {
      return JSON.parse(kayitli);
    }
  } catch (e) {
    console.warn('Çerez tercihleri okunamadı:', e);
  }
  return null;
};

export const cerezTercihleriniKaydet = (tercihler: CerezTercihleri): void => {
  try {
    localStorage.setItem(YEREL_CEREZ_ANAHTARI, JSON.stringify(tercihler));
    hukukiLogKaydet({
      sozlesmeTuru: 'cerez_politikasi',
      sozlesmeVersiyonu: '1.0.0',
      islemTuru: 'cerez_onayi',
      onaylandiMi: tercihler.onaylandi,
    });
  } catch (e) {
    console.error('Çerez tercihleri kaydedilemedi:', e);
  }
};
