package com.afyonevlezzetleri.mutfak;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import android.os.VibrationEffect;
import android.os.Vibrator;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

public class SiparisDinleyiciServisi extends Service {

    public static final String PREFS_ADI = "afyon_mutfak_prefs";
    public static final String OZEL_ZIL_DOSYA_ADI = "ozel_zil_sesi.audio";
    public static final String ACTION_BASLAT = "com.afyonevlezzetleri.mutfak.BASLAT";
    public static final String ACTION_SUSTUR = "com.afyonevlezzetleri.mutfak.SUSTUR";
    public static final String ACTION_DURDUR = "com.afyonevlezzetleri.mutfak.DURDUR";
    public static final String ACTION_ANLIK_CAL = "com.afyonevlezzetleri.mutfak.ANLIK_CAL";
    public static final String ACTION_SIPARIS_SUSTURULDU = "com.afyonevlezzetleri.mutfak.SIPARIS_SUSTURULDU";
    private static final String PREF_SUSTURULAN_IDLER = "susturulan_siparis_idleri";
    private static final int MAKS_SUSTURULAN_KAYIT = 200;

    private static final String KANAL_SERVIS_ID = "afyon_mutfak_servis_v1";
    private static final String KANAL_ALARM_ID = "afyon_mutfak_alarm_v2";
    private static final int SERVIS_BILDIRIM_ID = 1001;
    private static final int ALARM_BILDIRIM_ID = 2001;

    private static final String MARIADB_API_URL = "https://api.afyonevlezzetleri.com.tr/api.php";
    private static final String MARIADB_API_KEY = "5v2rJMA9-afyonevlezzetleri-5v2rJMA9";

    private static final Set<String> M1_ESLESENLER = new HashSet<>(Arrays.asList(
            "m1", "asci_fatma_01", "mutfak-fatma-teyze", "mutfak-1"
    ));

    private ScheduledExecutorService zamanlayici;
    private ScheduledExecutorService durdurZamanlayici;
    private MediaPlayer alarmOynatici;
    private PowerManager.WakeLock dinlemeWakeLock;
    private PowerManager.WakeLock ekranWakeLock;
    private final Set<String> bilinenSiparisIdleri = new HashSet<>();
    private final Set<String> aktifBekleyenSiparisIdleri = new HashSet<>();
    private final Set<String> susturulanSiparisIdleri = new HashSet<>();
    private final Set<String> bilinenKacirilanIdleri = new HashSet<>();
    private final Set<String> bilinenTopluIhaleIdleri = new HashSet<>();
    private boolean ilkYukleme = true;
    private boolean ilkKacirilanYukleme = true;
    private boolean ilkTopluIhaleYukleme = true;
    private String sonAktifZaman = "";
    private int tamYenilemeSayaci = 0;
    private String aktifAlarmSiparisId = null;
    private volatile boolean manuelOnizlemeAktif = false;
    private volatile boolean aktifKesintisizMod = false;
    private volatile String aktifCalinanKimlik = "";
    private int donguSayaci = 0;
    private volatile boolean oncekiOnPlanda = false;
    public static volatile boolean uygulamaOnPlanda = false;

    @Override
    public void onCreate() {
        super.onCreate();
        kanallariOlustur();
        susturulanlariYukle();
    }

    private synchronized void susturulanlariYukle() {
        try {
            SharedPreferences prefs = getSharedPreferences(PREFS_ADI, Context.MODE_PRIVATE);
            Set<String> kayitli = prefs.getStringSet(PREF_SUSTURULAN_IDLER, null);
            susturulanSiparisIdleri.clear();
            if (kayitli != null) {
                susturulanSiparisIdleri.addAll(kayitli);
            }
        } catch (Throwable ignored) {
        }
    }

    private synchronized void susturulanlariKaydet() {
        try {
            Set<String> kopya = new HashSet<>();
            int sayac = 0;
            for (String id : susturulanSiparisIdleri) {
                if (id == null || id.trim().isEmpty()) continue;
                kopya.add(id.trim());
                sayac++;
                if (sayac >= MAKS_SUSTURULAN_KAYIT) break;
            }
            SharedPreferences prefs = getSharedPreferences(PREFS_ADI, Context.MODE_PRIVATE);
            prefs.edit().putStringSet(PREF_SUSTURULAN_IDLER, kopya).apply();
        } catch (Throwable ignored) {
        }
    }

    private synchronized void susturulanEkle(String siparisId) {
        if (siparisId == null || siparisId.trim().isEmpty()) return;
        String temiz = siparisId.trim();
        if (susturulanSiparisIdleri.size() >= MAKS_SUSTURULAN_KAYIT) {
            susturulanSiparisIdleri.clear();
        }
        if (susturulanSiparisIdleri.add(temiz)) {
            susturulanlariKaydet();
        }
    }

    private synchronized void susturulanKaldir(String siparisId) {
        if (siparisId == null || siparisId.trim().isEmpty()) return;
        if (susturulanSiparisIdleri.remove(siparisId.trim())) {
            susturulanlariKaydet();
        }
    }

    private synchronized void aktifleriSusturulanlaraEkle() {
        boolean degisti = false;
        if (aktifAlarmSiparisId != null && !aktifAlarmSiparisId.trim().isEmpty()) {
            if (susturulanSiparisIdleri.add(aktifAlarmSiparisId.trim())) {
                degisti = true;
            }
        }
        for (String id : aktifBekleyenSiparisIdleri) {
            if (id != null && !id.trim().isEmpty()) {
                if (susturulanSiparisIdleri.add(id.trim())) {
                    degisti = true;
                }
            }
        }
        if (degisti) {
            susturulanlariKaydet();
        }
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent != null ? intent.getAction() : ACTION_BASLAT;

        if (ACTION_SIPARIS_SUSTURULDU.equals(action)) {
            String siparisId = intent != null ? intent.getStringExtra("siparis_id") : null;
            if (siparisId != null && !siparisId.trim().isEmpty()) {
                String temiz = siparisId.trim();
                bilinenSiparisIdleri.add(temiz);
                susturulanEkle(temiz);
                if (temiz.equals(aktifAlarmSiparisId)) {
                    alarmiSustur();
                    bildirimiKaldir();
                }
            }
            return START_STICKY;
        }

        if (ACTION_SUSTUR.equals(action)) {
            String siparisId = intent != null ? intent.getStringExtra("siparis_id") : null;
            if (siparisId != null && !siparisId.trim().isEmpty()) {
                String temiz = siparisId.trim();
                bilinenSiparisIdleri.add(temiz);
                susturulanEkle(temiz);
            }
            aktifleriSusturulanlaraEkle();
            alarmiSustur();
            bildirimiKaldir();
            return START_STICKY;
        }

        if (ACTION_DURDUR.equals(action)) {
            alarmiSustur();
            bildirimiKaldir();
            durdurVeKapat();
            return START_NOT_STICKY;
        }

        if (ACTION_ANLIK_CAL.equals(action)) {
            String baslik = intent != null ? intent.getStringExtra("baslik") : null;
            String detay = intent != null ? intent.getStringExtra("detay") : null;
            boolean kesintisiz = intent == null || intent.getBooleanExtra("kesintisiz", true);
            int sureSn = intent != null ? intent.getIntExtra("sure_sn", 5) : 5;
            boolean manuelTetik = intent != null && intent.getBooleanExtra("manuel_tetik", false);
            String onizlemeKimlik = intent != null ? intent.getStringExtra("onizleme_kimlik") : null;
            String siparisId = intent != null ? intent.getStringExtra("siparis_id") : null;

            if (baslik == null || baslik.isEmpty()) baslik = "🚨 YENİ MUTFAK SİPARİŞİ!";
            if (detay == null || detay.isEmpty()) detay = "Yeni sipariş geldi — Hemen onaylayın!";

            // Android 8+ startForegroundService sözleşmesini bozmamak için servisi ön plana al
            try {
                SharedPreferences prefsAnlik = getSharedPreferences(PREFS_ADI, Context.MODE_PRIVATE);
                String adAnlik = prefsAnlik.getString("panel_adi", prefsAnlik.getString("mutfak_adi", "Afyon Ev Lezzetleri"));
                Notification servisBildirimi = servisBildirimiOlustur(adAnlik);
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                    startForeground(SERVIS_BILDIRIM_ID, servisBildirimi, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC);
                } else {
                    startForeground(SERVIS_BILDIRIM_ID, servisBildirimi);
                }
            } catch (Throwable ignored) {
            }

            if (siparisId != null && !siparisId.trim().isEmpty()) {
                String temiz = siparisId.trim();
                bilinenSiparisIdleri.add(temiz);
                // Eğer bu sipariş zaten susturulmuşsa yeniden alarm çalma
                if (susturulanSiparisIdleri.contains(temiz)) {
                    return START_STICKY;
                }
                if (kesintisiz) {
                    aktifBekleyenSiparisIdleri.add(temiz);
                    aktifAlarmSiparisId = temiz;
                }
            }

            manuelOnizlemeAktif = manuelTetik && !kesintisiz;
            ekraniUyandir(!uygulamaOnPlanda);
            sireniCal(kesintisiz, kesintisiz ? 300 : Math.max(2, sureSn), onizlemeKimlik);
            titret();

            if (!uygulamaOnPlanda || kesintisiz) {
                yuksekOncelikliBildirimGosterOzel(baslik, detay, !uygulamaOnPlanda);
            }
            return START_STICKY;
        }

        SharedPreferences prefs = getSharedPreferences(PREFS_ADI, Context.MODE_PRIVATE);
        String panelRolu = prefs.getString("panel_rolu", "mutfak");
        String mutfakId = prefs.getString("hedef_id", prefs.getString("mutfak_id", ""));
        String mutfakAdi = prefs.getString("panel_adi", prefs.getString("mutfak_adi", "Afyon Ev Lezzetleri"));
        boolean acikMi = prefs.getBoolean("mutfak_acik", true);

        if (mutfakId == null || mutfakId.isEmpty()) {
            durdurVeKapat();
            return START_NOT_STICKY;
        }

        Notification servisBildirimi = servisBildirimiOlustur(mutfakAdi);
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(SERVIS_BILDIRIM_ID, servisBildirimi, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC);
        } else {
            startForeground(SERVIS_BILDIRIM_ID, servisBildirimi);
        }

        dinlemeWakeLockAl();
        dinlemeyiBaslat();
        return START_STICKY;
    }

    private void dinlemeyiBaslat() {
        if (zamanlayici != null && !zamanlayici.isShutdown()) {
            return;
        }
        ilkYukleme = true;
        ilkKacirilanYukleme = true;
        ilkTopluIhaleYukleme = true;
        donguSayaci = 0;
        tamYenilemeSayaci = 0;
        sonAktifZaman = "";
        bilinenSiparisIdleri.clear();
        aktifBekleyenSiparisIdleri.clear();
        bilinenKacirilanIdleri.clear();
        bilinenTopluIhaleIdleri.clear();

        zamanlayici = Executors.newSingleThreadScheduledExecutor();
        zamanlayici.scheduleWithFixedDelay(new Runnable() {
            @Override
            public void run() {
                try {
                    siparisleriKontrolEt();
                } catch (Throwable ignored) {
                }
            }
        }, 0, 1, TimeUnit.SECONDS);
    }

    private void siparisleriKontrolEt() {
        // Uygulama ön plandayken WebView içindeki MariaDB api.php yoklaması zaten aktif; ekstra servis sorgusu atma
        if (uygulamaOnPlanda) {
            oncekiOnPlanda = true;
            return;
        }
        if (oncekiOnPlanda) {
            oncekiOnPlanda = false;
            donguSayaci = 0;
        }

        SharedPreferences prefs = getSharedPreferences(PREFS_ADI, Context.MODE_PRIVATE);
        String panelRolu = prefs.getString("panel_rolu", "mutfak");
        String mutfakId = prefs.getString("hedef_id", prefs.getString("mutfak_id", ""));
        boolean acikMi = prefs.getBoolean("mutfak_acik", true);
        boolean tumMutfaklar = prefs.getBoolean("tum_mutfaklar", false);
        String ekKimliklerJson = prefs.getString("ek_kimlikler", "[]");

        if (mutfakId == null || mutfakId.isEmpty()) {
            return;
        }

        Set<String> gecerliKimlikler = new HashSet<>();
        gecerliKimlikler.add(mutfakId);
        try {
            JSONArray arr = new JSONArray(ekKimliklerJson);
            for (int i = 0; i < arr.length(); i++) {
                String k = arr.optString(i, "");
                if (!k.isEmpty()) gecerliKimlikler.add(k);
            }
        } catch (Throwable ignored) {
        }

        boolean varsayilanMutfak = false;
        for (String k : gecerliKimlikler) {
            if (M1_ESLESENLER.contains(k)) {
                varsayilanMutfak = true;
                break;
            }
        }
        if (varsayilanMutfak) {
            gecerliKimlikler.addAll(M1_ESLESENLER);
        }

        // 1. Dükkan / Şube / Kurye açıksa canlı siparişleri MariaDB api.php üzerinden kontrol et
        if (acikMi) {
            canliSiparisleriKontrolEt(panelRolu, mutfakId, gecerliKimlikler, tumMutfaklar, varsayilanMutfak);
        }

        // 2. Kaçırılan siparişleri mutfak veya admin için kontrol et
        if ("mutfak".equalsIgnoreCase(panelRolu) || "admin".equalsIgnoreCase(panelRolu)) {
            int kacirilanMod = acikMi ? 20 : 30;
            if (ilkKacirilanYukleme || (donguSayaci % kacirilanMod == 0)) {
                kacirilanSiparisleriKontrolEt(gecerliKimlikler, tumMutfaklar, varsayilanMutfak);
            }
        }

        // 3. Toplu sipariş ihalelerini mutfak paneli için kontrol et (dükkan kapalı olsa da ihale fırsatı bildirilir)
        if ("mutfak".equalsIgnoreCase(panelRolu)) {
            if (ilkTopluIhaleYukleme || (donguSayaci % 10 == 0)) {
                topluIhaleleriKontrolEt();
            }
        }
        donguSayaci++;
    }

    private JSONArray mariadbPostSorgu(JSONObject govde) {
        HttpURLConnection conn = null;
        try {
            URL url = new URL(MARIADB_API_URL + "?islem=sorgula");
            conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("POST");
            conn.setDoOutput(true);
            conn.setConnectTimeout(8000);
            conn.setReadTimeout(8000);
            conn.setRequestProperty("Content-Type", "application/json; charset=UTF-8");
            conn.setRequestProperty("X-Api-Key", MARIADB_API_KEY);

            byte[] govdeBayt = govde.toString().getBytes(StandardCharsets.UTF_8);
            try (OutputStream os = conn.getOutputStream()) {
                os.write(govdeBayt);
                os.flush();
            }

            if (conn.getResponseCode() != 200) return null;

            BufferedReader reader = new BufferedReader(
                    new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8)
            );
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line);
            }
            reader.close();

            JSONObject yanit = new JSONObject(sb.toString());
            if (!"basarili".equals(yanit.optString("durum"))) return null;
            return yanit.optJSONArray("veriler");
        } catch (Throwable ignored) {
            return null;
        } finally {
            if (conn != null) conn.disconnect();
        }
    }

    private JSONObject mariadbGetIstegiTam(String urlMetni) {
        HttpURLConnection conn = null;
        try {
            URL url = new URL(urlMetni);
            conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("GET");
            conn.setConnectTimeout(8000);
            conn.setReadTimeout(8000);
            conn.setRequestProperty("X-Api-Key", MARIADB_API_KEY);

            if (conn.getResponseCode() != 200) return null;

            BufferedReader reader = new BufferedReader(
                    new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8)
            );
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line);
            }
            reader.close();

            JSONObject yanit = new JSONObject(sb.toString());
            if (!"basarili".equals(yanit.optString("durum"))) return null;
            return yanit;
        } catch (Throwable ignored) {
            return null;
        } finally {
            if (conn != null) conn.disconnect();
        }
    }

    private JSONArray mariadbGetKoleksiyon(String koleksiyon, int maks) {
        JSONObject yanit = mariadbGetIstegiTam(
                MARIADB_API_URL + "?islem=koleksiyon_getir&koleksiyon=" + koleksiyon + "&maks=" + maks
        );
        return yanit != null ? yanit.optJSONArray("veriler") : null;
    }

    private void canliSiparisleriKontrolEt(String panelRolu, String hedefId, Set<String> gecerliKimlikler, boolean tumMutfaklar, boolean varsayilanMutfak) {
        try {
            boolean tamYenileme = ilkYukleme || (tamYenilemeSayaci % 15 == 0) || sonAktifZaman.isEmpty();
            tamYenilemeSayaci++;

            String koleksiyon = "sube".equalsIgnoreCase(panelRolu) ? "sube_siparisleri" : "siparisler";
            StringBuilder urlBuilder = new StringBuilder(MARIADB_API_URL)
                    .append("?islem=aktif_siparisler_getir&koleksiyon=").append(koleksiyon).append("&maks=100");

            if ("sube".equalsIgnoreCase(panelRolu)) {
                urlBuilder.append("&sube_id=").append(java.net.URLEncoder.encode(hedefId, "UTF-8"));
            } else if ("kurye".equalsIgnoreCase(panelRolu)) {
                urlBuilder.append("&kurye_id=").append(java.net.URLEncoder.encode(hedefId, "UTF-8"));
            } else {
                if (!tumMutfaklar && !varsayilanMutfak && !gecerliKimlikler.isEmpty()) {
                    if (gecerliKimlikler.size() == 1) {
                        String tekId = gecerliKimlikler.iterator().next();
                        urlBuilder.append("&mutfak_id=").append(java.net.URLEncoder.encode(tekId, "UTF-8"));
                    } else {
                        StringBuilder joined = new StringBuilder();
                        for (String k : gecerliKimlikler) {
                            if (k == null || k.trim().isEmpty()) continue;
                            if (joined.length() > 0) joined.append(",");
                            joined.append(k.trim());
                        }
                        if (joined.length() > 0) {
                            urlBuilder.append("&mutfak_idleri=").append(java.net.URLEncoder.encode(joined.toString(), "UTF-8"));
                        }
                    }
                }
            }

            if (!tamYenileme && !sonAktifZaman.isEmpty()) {
                urlBuilder.append("&son_zaman=").append(java.net.URLEncoder.encode(sonAktifZaman, "UTF-8"));
            }

            JSONObject yanit = mariadbGetIstegiTam(urlBuilder.toString());
            if (yanit == null) return;

            String yeniSonZaman = yanit.optString("sunucu_zamani", yanit.optString("son_zaman", ""));
            if (!yeniSonZaman.isEmpty()) {
                sonAktifZaman = yeniSonZaman;
            }

            if (!ilkYukleme && !yanit.optBoolean("degisiklik_var", true)) {
                return;
            }

            boolean yanitTamListe = yanit.optBoolean("tam_liste", tamYenileme);
            JSONArray sonuclar = yanit.optJSONArray("veriler");
            if (sonuclar == null) sonuclar = new JSONArray();

            if (ilkYukleme) {
                String ilkBekleyenDocId = null;
                String ilkBekleyenKod = "";
                String ilkBekleyenMusteri = "Müşteri";
                double ilkBekleyenTutar = 0;

                for (int i = 0; i < sonuclar.length(); i++) {
                    JSONObject kayit = sonuclar.optJSONObject(i);
                    String docId = belgeIdCikar(kayit);
                    if (!docId.isEmpty()) {
                        bilinenSiparisIdleri.add(docId);
                        String durum = kayitMetin(kayit, "durum");
                        if (durumUygunMu(durum, panelRolu)) {
                            aktifBekleyenSiparisIdleri.add(docId);
                            if (ilkBekleyenDocId == null) {
                                ilkBekleyenDocId = docId;
                                ilkBekleyenKod = kayitMetin(kayit, "siparis_kodu");
                                if (ilkBekleyenKod.isEmpty()) ilkBekleyenKod = kayitMetin(kayit, "siparisKodu");
                                if (ilkBekleyenKod.isEmpty()) ilkBekleyenKod = docId;
                                ilkBekleyenMusteri = kayitMetin(kayit, "musteri_adi");
                                if (ilkBekleyenMusteri.isEmpty()) ilkBekleyenMusteri = "Müşteri";
                                ilkBekleyenTutar = kayitSayi(kayit, "toplam_tutar");
                                if (ilkBekleyenTutar <= 0) ilkBekleyenTutar = kayitSayi(kayit, "tutar");
                            }
                        }
                    }
                    String guncelleme = kayitMetin(kayit, "guncellenme_zamani");
                    if (guncelleme.isEmpty()) guncelleme = kayitMetin(kayit, "olusturma_tarihi");
                    if (!guncelleme.isEmpty() && (sonAktifZaman.isEmpty() || guncelleme.compareTo(sonAktifZaman) > 0)) {
                        sonAktifZaman = guncelleme;
                    }
                }
                ilkYukleme = false;

                // Servis yeni ayağa kalktığında zaten bekleyen bir sipariş varsa ve ekran kapalıysa hemen uyar
                if (ilkBekleyenDocId != null && !susturulanSiparisIdleri.contains(ilkBekleyenDocId) && !uygulamaOnPlanda) {
                    aktifAlarmSiparisId = ilkBekleyenDocId;
                    alarmTetikleRolle(panelRolu, ilkBekleyenKod, ilkBekleyenMusteri, ilkBekleyenTutar);
                }
                return;
            }

            if (yanitTamListe) {
                aktifBekleyenSiparisIdleri.clear();
            }

            String ilkBekleyenDocId = null;
            String ilkBekleyenKod = "";
            String ilkBekleyenMusteri = "Müşteri";
            double ilkBekleyenTutar = 0;
            boolean yeniBekleyenGeldi = false;

            for (int i = 0; i < sonuclar.length(); i++) {
                JSONObject kayit = sonuclar.optJSONObject(i);
                if (kayit == null) continue;
                String docId = belgeIdCikar(kayit);
                if (docId.isEmpty()) continue;

                String guncelleme = kayitMetin(kayit, "guncellenme_zamani");
                if (guncelleme.isEmpty()) guncelleme = kayitMetin(kayit, "olusturma_tarihi");
                if (!guncelleme.isEmpty() && (sonAktifZaman.isEmpty() || guncelleme.compareTo(sonAktifZaman) > 0)) {
                    sonAktifZaman = guncelleme;
                }

                if ("sube".equalsIgnoreCase(panelRolu)) {
                    String sipSubeId = kayitMetin(kayit, "sube_id");
                    if (sipSubeId.isEmpty()) sipSubeId = kayitMetin(kayit, "subeId");
                    if (!sipSubeId.isEmpty() && !sipSubeId.equals(hedefId)) continue;
                } else if ("kurye".equalsIgnoreCase(panelRolu)) {
                    String sipKuryeId = kayitMetin(kayit, "kurye_id");
                    if (sipKuryeId.isEmpty()) sipKuryeId = kayitMetin(kayit, "kuryeId");
                    if (!sipKuryeId.isEmpty() && !sipKuryeId.equals(hedefId)) continue;
                } else {
                    String sipMutfakId = kayitMetin(kayit, "mutfak_id");
                    if (sipMutfakId.isEmpty()) sipMutfakId = kayitMetin(kayit, "mutfakId");
                    boolean mutfakUygun = tumMutfaklar
                            || (sipMutfakId.isEmpty() && varsayilanMutfak)
                            || gecerliKimlikler.contains(sipMutfakId);
                    if (!mutfakUygun) continue;
                }

                String durum = kayitMetin(kayit, "durum");
                boolean beklemedeMi = durumUygunMu(durum, panelRolu);
                if (!beklemedeMi) {
                    aktifBekleyenSiparisIdleri.remove(docId);
                    susturulanKaldir(docId);
                    continue;
                }

                aktifBekleyenSiparisIdleri.add(docId);

                String kod = kayitMetin(kayit, "siparis_kodu");
                if (kod.isEmpty()) kod = kayitMetin(kayit, "siparisKodu");
                if (kod.isEmpty()) kod = docId;

                String musteri = kayitMetin(kayit, "musteri_adi");
                if (musteri.isEmpty()) musteri = "Müşteri";

                double tutar = kayitSayi(kayit, "toplam_tutar");
                if (tutar <= 0) tutar = kayitSayi(kayit, "tutar");

                if (!bilinenSiparisIdleri.contains(docId)) {
                    bilinenSiparisIdleri.add(docId);
                    // Kalıcı susturulmuş siparişler yeniden çalmasın
                    if (!susturulanSiparisIdleri.contains(docId)) {
                        yeniBekleyenGeldi = true;
                        ilkBekleyenDocId = docId;
                        ilkBekleyenKod = kod;
                        ilkBekleyenMusteri = musteri;
                        ilkBekleyenTutar = tutar;
                    }
                }
            }

            boolean susturulmamisBekleyenVar = false;
            String susturulmamisIlkDocId = null;
            String susturulmamisIlkKod = "";
            String susturulmamisIlkMusteri = "Müşteri";
            double susturulmamisIlkTutar = 0;

            for (int i = 0; i < sonuclar.length(); i++) {
                JSONObject kayit = sonuclar.optJSONObject(i);
                if (kayit == null) continue;
                String docId = belgeIdCikar(kayit);
                if (docId.isEmpty()) continue;
                if (aktifBekleyenSiparisIdleri.contains(docId) && !susturulanSiparisIdleri.contains(docId)) {
                    susturulmamisBekleyenVar = true;
                    if (susturulmamisIlkDocId == null) {
                        susturulmamisIlkDocId = docId;
                        susturulmamisIlkKod = kayitMetin(kayit, "siparis_kodu");
                        if (susturulmamisIlkKod.isEmpty()) susturulmamisIlkKod = kayitMetin(kayit, "siparisKodu");
                        if (susturulmamisIlkKod.isEmpty()) susturulmamisIlkKod = docId;
                        susturulmamisIlkMusteri = kayitMetin(kayit, "musteri_adi");
                        if (susturulmamisIlkMusteri.isEmpty()) susturulmamisIlkMusteri = "Müşteri";
                        susturulmamisIlkTutar = kayitSayi(kayit, "toplam_tutar");
                        if (susturulmamisIlkTutar <= 0) susturulmamisIlkTutar = kayitSayi(kayit, "tutar");
                    }
                }
            }

            if (yeniBekleyenGeldi && ilkBekleyenDocId != null) {
                aktifAlarmSiparisId = ilkBekleyenDocId;
                manuelOnizlemeAktif = false;
                alarmTetikleRolle(panelRolu, ilkBekleyenKod, ilkBekleyenMusteri, ilkBekleyenTutar);
            } else if (susturulmamisBekleyenVar && susturulmamisIlkDocId != null) {
                if ((alarmOynatici == null || !alarmOynatici.isPlaying()) && !uygulamaOnPlanda && aktifAlarmSiparisId == null) {
                    aktifAlarmSiparisId = susturulmamisIlkDocId;
                    alarmTetikleRolle(panelRolu, susturulmamisIlkKod, susturulmamisIlkMusteri, susturulmamisIlkTutar);
                }
            }

            boolean ozelAlarmAktif = aktifAlarmSiparisId != null
                    && (aktifAlarmSiparisId.startsWith("kacirilan:") || aktifAlarmSiparisId.startsWith("ihale:"));
            if (aktifAlarmSiparisId != null && !ozelAlarmAktif && (!susturulmamisBekleyenVar || aktifBekleyenSiparisIdleri.isEmpty()) && !manuelOnizlemeAktif) {
                aktifAlarmSiparisId = null;
                alarmiSustur();
                bildirimiKaldir();
            }
        } catch (Throwable ignored) {
        }
    }

    private void kacirilanSiparisleriKontrolEt(Set<String> gecerliKimlikler, boolean tumMutfaklar, boolean varsayilanMutfak) {
        try {
            JSONArray sonuclar;
            if (!tumMutfaklar && !varsayilanMutfak && !gecerliKimlikler.isEmpty()) {
                JSONObject govde = new JSONObject();
                govde.put("koleksiyon", "kacirilan_siparisler");
                govde.put("alan", "mutfak_id");
                govde.put("maks", 5);

                JSONArray degerler = new JSONArray();
                for (String kimlik : gecerliKimlikler) {
                    if (kimlik != null && !kimlik.trim().isEmpty()) {
                        degerler.put(kimlik.trim());
                        if (degerler.length() >= 10) break;
                    }
                }
                if (degerler.length() == 1) {
                    govde.put("deger", degerler.getString(0));
                } else if (degerler.length() > 1) {
                    govde.put("degerler", degerler);
                }
                sonuclar = mariadbPostSorgu(govde);
            } else {
                sonuclar = mariadbGetKoleksiyon("kacirilan_siparisler", 10);
            }

            if (sonuclar == null) return;

            if (ilkKacirilanYukleme) {
                for (int i = 0; i < sonuclar.length(); i++) {
                    JSONObject kayit = sonuclar.optJSONObject(i);
                    String docId = belgeIdCikar(kayit);
                    if (!docId.isEmpty()) bilinenKacirilanIdleri.add(docId);
                }
                ilkKacirilanYukleme = false;
                return;
            }

            String yeniKacirilanId = null;
            double kacirilanTutar = 0;

            for (int i = 0; i < sonuclar.length(); i++) {
                JSONObject kayit = sonuclar.optJSONObject(i);
                if (kayit == null) continue;
                String docId = belgeIdCikar(kayit);
                if (docId.isEmpty()) continue;

                String sipMutfakId = kayitMetin(kayit, "mutfak_id");
                if (sipMutfakId.isEmpty()) sipMutfakId = kayitMetin(kayit, "mutfakId");

                boolean mutfakUygun = tumMutfaklar
                        || (sipMutfakId.isEmpty() && varsayilanMutfak)
                        || gecerliKimlikler.contains(sipMutfakId);

                if (!mutfakUygun) continue;

                if (!bilinenKacirilanIdleri.contains(docId)) {
                    bilinenKacirilanIdleri.add(docId);
                    yeniKacirilanId = docId;
                    kacirilanTutar = kayitSayi(kayit, "sepet_tutari");
                    if (kacirilanTutar <= 0) kacirilanTutar = kayitSayi(kayit, "toplam_tutar");
                    if (kacirilanTutar <= 0) kacirilanTutar = kayitSayi(kayit, "tutar");
                }
            }

            if (yeniKacirilanId != null && !susturulanSiparisIdleri.contains("kacirilan:" + yeniKacirilanId)) {
                boolean ekranKapali = !uygulamaOnPlanda || !ekranAcikMi();
                aktifAlarmSiparisId = "kacirilan:" + yeniKacirilanId;
                ekraniUyandir(ekranKapali);
                sireniCal(true, 300, null);
                titret();
                yuksekOncelikliBildirimGosterOzel(
                        "KAÇIRILAN SİPARİŞ! ⚠️",
                        "Bir müşteri " + (int) Math.round(kacirilanTutar) + " ₺ tutarında sipariş vermek istedi!",
                        ekranKapali
                );
            }
        } catch (Throwable ignored) {
        }
    }

    private void topluIhaleleriKontrolEt() {
        try {
            JSONArray sonuclar = mariadbGetKoleksiyon("toplu_siparis_talepleri", 100);
            if (sonuclar == null) return;

            String hedefIhaleId = null;
            String hedefUrunAdi = "Toplu Sipariş İhalesi";
            String hedefOlcuBirimi = "Porsiyon";
            double hedefKalanMiktar = 0;
            double hedefBirimFiyat = 0;
            String hedefMahalle = "Afyonkarahisar";
            String hedefTeslimTarihi = "";

            for (int i = 0; i < sonuclar.length(); i++) {
                JSONObject kayit = sonuclar.optJSONObject(i);
                if (kayit == null) continue;
                String docId = belgeIdCikar(kayit);
                if (docId.isEmpty()) continue;

                String durum = kayitMetin(kayit, "durum").toLowerCase();
                if (!"acik".equals(durum) && !"kismi_alindi".equals(durum)) continue;

                double kalanMiktar = kayitSayi(kayit, "kalan_miktar");
                if (kalanMiktar <= 0) kalanMiktar = kayitSayi(kayit, "kalanMiktar");
                if (kalanMiktar <= 0) continue;

                String alarmAnahtari = "ihale:" + docId;
                boolean yeniIhaleMi = !bilinenTopluIhaleIdleri.contains(docId);
                bilinenTopluIhaleIdleri.add(docId);

                if (!susturulanSiparisIdleri.contains(alarmAnahtari) && (ilkTopluIhaleYukleme || yeniIhaleMi)) {
                    if (hedefIhaleId == null || !ilkTopluIhaleYukleme) {
                        hedefIhaleId = docId;
                        String urun = kayitMetin(kayit, "urun_adi");
                        if (urun.isEmpty()) urun = kayitMetin(kayit, "urun");
                        if (urun.isEmpty()) urun = kayitMetin(kayit, "yemek_adi");
                        if (urun.isEmpty()) urun = kayitMetin(kayit, "baslik");
                        if (!urun.isEmpty()) hedefUrunAdi = urun;

                        String birim = kayitMetin(kayit, "olcu_birimi");
                        if (birim.isEmpty()) birim = kayitMetin(kayit, "birim");
                        if (!birim.isEmpty()) hedefOlcuBirimi = birim;

                        hedefKalanMiktar = kalanMiktar;
                        double fiyat = kayitSayi(kayit, "birim_fiyat");
                        if (fiyat <= 0) fiyat = kayitSayi(kayit, "birimFiyat");
                        if (fiyat <= 0) fiyat = kayitSayi(kayit, "fiyat");
                        hedefBirimFiyat = fiyat;

                        String mahalle = kayitMetin(kayit, "mahalle");
                        if (mahalle.isEmpty()) mahalle = kayitMetin(kayit, "teslimat_mahalle");
                        if (mahalle.isEmpty()) mahalle = kayitMetin(kayit, "teslimat_mahallesi");
                        if (!mahalle.isEmpty()) hedefMahalle = mahalle;

                        String tarih = kayitMetin(kayit, "teslim_tarihi");
                        if (tarih.isEmpty()) tarih = kayitMetin(kayit, "teslimat_tarihi");
                        hedefTeslimTarihi = tarih;
                    }
                }
            }

            boolean ilkAcilis = ilkTopluIhaleYukleme;
            ilkTopluIhaleYukleme = false;

            if (hedefIhaleId != null) {
                if (ilkAcilis && (uygulamaOnPlanda || aktifAlarmSiparisId != null)) {
                    return;
                }
                boolean ekranKapali = !uygulamaOnPlanda || !ekranAcikMi();
                aktifAlarmSiparisId = "ihale:" + hedefIhaleId;
                manuelOnizlemeAktif = false;
                ekraniUyandir(ekranKapali);
                sireniCal(true, 300, null);
                titret();

                String miktarMetni = String.valueOf((long) Math.round(hedefKalanMiktar));
                String fiyatMetni = hedefBirimFiyat > 0 ? (" • " + (long) Math.round(hedefBirimFiyat) + " ₺/" + hedefOlcuBirimi) : "";
                String tarihMetni = !hedefTeslimTarihi.isEmpty() ? (" • Teslim: " + hedefTeslimTarihi) : "";
                String icerik = hedefUrunAdi + " (" + miktarMetni + " " + hedefOlcuBirimi + fiyatMetni + ") • " + hedefMahalle + tarihMetni;

                yuksekOncelikliBildirimGosterOzel(
                        "📢 YENİ TOPLU İHALE GELDİ!",
                        icerik,
                        ekranKapali
                );
            }
        } catch (Throwable ignored) {
        }
    }

    private static boolean durumUygunMu(String durum, String panelRolu) {
        if ("sube".equalsIgnoreCase(panelRolu)) {
            return "beklemede".equals(durum) || "yeni".equals(durum) || "hazirlaniyor".equals(durum) || durum.isEmpty();
        }
        if ("kurye".equalsIgnoreCase(panelRolu)) {
            return "hazir".equals(durum) || "teslime_hazir".equals(durum) || "kuryede".equals(durum) || "kurye_bekliyor".equals(durum) || "beklemede".equals(durum) || durum.isEmpty();
        }
        return "beklemede".equals(durum) || durum.isEmpty();
    }

    private void alarmTetikle(String siparisKodu, String musteriAdi, double tutar) {
        alarmTetikleRolle("mutfak", siparisKodu, musteriAdi, tutar);
    }

    private void alarmTetikleRolle(String panelRolu, String siparisKodu, String musteriAdi, double tutar) {
        boolean ekranKapaliVeyaArkaPlan = !uygulamaOnPlanda || !ekranAcikMi();
        ekraniUyandir(ekranKapaliVeyaArkaPlan);
        sireniCal(true, 300, null);
        titret();

        String baslik = "🚨 YENİ SİPARİŞ!";
        if ("sube".equalsIgnoreCase(panelRolu)) {
            baslik = "🏪 YENİ ŞUBE SİPARİŞİ!";
        } else if ("kurye".equalsIgnoreCase(panelRolu)) {
            baslik = "🛵 YENİ KURYE TESLİMATI!";
        } else if ("mutfak".equalsIgnoreCase(panelRolu)) {
            baslik = "🚨 YENİ MUTFAK SİPARİŞİ!";
        }

        String tutarMetni = tutar > 0 ? (" (" + Math.round(tutar) + " ₺)") : "";
        String icerik = "#" + siparisKodu + " • " + musteriAdi + tutarMetni + " — Hemen onaylayın!";
        yuksekOncelikliBildirimGosterOzel(baslik, icerik, ekranKapaliVeyaArkaPlan);
    }

    private boolean ekranAcikMi() {
        try {
            PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
            if (pm != null) {
                return pm.isInteractive();
            }
        } catch (Throwable ignored) {
        }
        return true;
    }

    private synchronized void sireniCal(boolean kesintisiz, int maksimumSureSn, String ozelKimlikGecersiz) {
        try {
            SharedPreferences prefs = getSharedPreferences(PREFS_ADI, Context.MODE_PRIVATE);
            String seciliKimlik = (ozelKimlikGecersiz != null && !ozelKimlikGecersiz.isEmpty())
                    ? ozelKimlikGecersiz
                    : prefs.getString("zil_secili_kimlik", "enerjik_siparis");
            float sesSeviyesi = Math.max(0.2f, Math.min(1.0f, prefs.getFloat("zil_ses_seviyesi", 0.9f)));

            // Aynı kesintisiz zil zaten çalıyorsa MediaPlayer'ı baştan başlatıp takılma yaratma
            if (kesintisiz
                    && aktifKesintisizMod
                    && alarmOynatici != null
                    && alarmOynatici.isPlaying()
                    && seciliKimlik.equals(aktifCalinanKimlik)) {
                alarmOynatici.setVolume(sesSeviyesi, sesSeviyesi);
                return;
            }

            alarmiSusturInternal(false);

            alarmOynatici = new MediaPlayer();
            AudioAttributes attrs = new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build();
            alarmOynatici.setAudioAttributes(attrs);

            boolean kaynakAtandi = false;
            if ("ozel_dosya".equals(seciliKimlik)) {
                java.io.File ozelDosya = new java.io.File(getFilesDir(), OZEL_ZIL_DOSYA_ADI);
                if (ozelDosya.exists() && ozelDosya.length() > 0) {
                    try {
                        alarmOynatici.setDataSource(ozelDosya.getAbsolutePath());
                        kaynakAtandi = true;
                    } catch (Throwable ignored) {
                        alarmOynatici.reset();
                        alarmOynatici.setAudioAttributes(attrs);
                    }
                }
            }

            if (!kaynakAtandi) {
                int rawResId = R.raw.nukleer_siren;
                if ("kasa_bereket".equals(seciliKimlik)) {
                    rawResId = R.raw.zil_kasa_bereket;
                } else if ("neseli_marimba".equals(seciliKimlik)) {
                    rawResId = R.raw.zil_neseli_marimba;
                } else if ("sicak_cingirak".equals(seciliKimlik)) {
                    rawResId = R.raw.zil_sicak_cingirak;
                }
                Uri sesUri = Uri.parse("android.resource://" + getPackageName() + "/" + rawResId);
                alarmOynatici.setDataSource(this, sesUri);
            }

            aktifKesintisizMod = kesintisiz;
            aktifCalinanKimlik = seciliKimlik;

            alarmOynatici.setLooping(kesintisiz);
            alarmOynatici.setVolume(sesSeviyesi, sesSeviyesi);
            alarmOynatici.prepare();
            alarmOynatici.start();

            if (durdurZamanlayici != null && !durdurZamanlayici.isShutdown()) {
                durdurZamanlayici.shutdownNow();
            }
            durdurZamanlayici = Executors.newSingleThreadScheduledExecutor();
            durdurZamanlayici.schedule(new Runnable() {
                @Override
                public void run() {
                    // Otomatik zaman aşımında mevcut bekleyen siparişleri kalıcı sustur ki 1 sn sonra yeniden çalmasın
                    if (aktifKesintisizMod) {
                        aktifleriSusturulanlaraEkle();
                    }
                    alarmiSustur();
                }
            }, Math.max(2, maksimumSureSn), TimeUnit.SECONDS);
        } catch (Throwable ignored) {
        }
    }

    private synchronized void alarmiSustur() {
        alarmiSusturInternal(true);
    }

    private synchronized void alarmiSusturInternal(boolean temizleSiparisId) {
        if (temizleSiparisId) {
            aktifAlarmSiparisId = null;
            manuelOnizlemeAktif = false;
        }
        aktifKesintisizMod = false;
        aktifCalinanKimlik = "";
        if (durdurZamanlayici != null && !durdurZamanlayici.isShutdown()) {
            durdurZamanlayici.shutdownNow();
            durdurZamanlayici = null;
        }
        if (alarmOynatici != null) {
            try {
                if (alarmOynatici.isPlaying()) alarmOynatici.stop();
                alarmOynatici.release();
            } catch (Throwable ignored) {
            }
            alarmOynatici = null;
        }
        ekranWakeLockBirak();
    }

    private void titret() {
        try {
            Vibrator vibrator = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (vibrator == null || !vibrator.hasVibrator()) return;
            long[] pattern = new long[]{0, 500, 200, 500, 200, 700};
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                vibrator.vibrate(VibrationEffect.createWaveform(pattern, -1));
            } else {
                vibrator.vibrate(pattern, -1);
            }
        } catch (Throwable ignored) {
        }
    }

    private void dinlemeWakeLockAl() {
        try {
            if (dinlemeWakeLock == null) {
                PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
                if (pm != null) {
                    dinlemeWakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "AfyonMutfak::SurekliDinleme");
                    dinlemeWakeLock.setReferenceCounted(false);
                }
            }
            if (dinlemeWakeLock != null && !dinlemeWakeLock.isHeld()) {
                dinlemeWakeLock.acquire();
            }
        } catch (Throwable ignored) {
        }
    }

    private void dinlemeWakeLockBirak() {
        try {
            if (dinlemeWakeLock != null && dinlemeWakeLock.isHeld()) {
                dinlemeWakeLock.release();
            }
        } catch (Throwable ignored) {
        }
    }

    @SuppressWarnings("deprecation")
    private void ekraniUyandir(boolean activityAc) {
        try {
            PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
            if (pm != null) {
                if (ekranWakeLock == null) {
                    ekranWakeLock = pm.newWakeLock(
                            PowerManager.SCREEN_BRIGHT_WAKE_LOCK
                                    | PowerManager.ACQUIRE_CAUSES_WAKEUP
                                    | PowerManager.ON_AFTER_RELEASE,
                            "AfyonMutfak::SiparisEkranUyandir"
                    );
                    ekranWakeLock.setReferenceCounted(false);
                }
                ekranWakeLock.acquire(15_000L);
            }

            if (activityAc) {
                Intent uyandirIntent = new Intent(this, MainActivity.class);
                uyandirIntent.addFlags(
                        Intent.FLAG_ACTIVITY_NEW_TASK
                                | Intent.FLAG_ACTIVITY_SINGLE_TOP
                                | Intent.FLAG_ACTIVITY_CLEAR_TOP
                                | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT
                );
                startActivity(uyandirIntent);
            }
        } catch (Throwable ignored) {
        }
    }

    private void ekranWakeLockBirak() {
        try {
            if (ekranWakeLock != null && ekranWakeLock.isHeld()) {
                ekranWakeLock.release();
            }
        } catch (Throwable ignored) {
        }
    }

    private void yuksekOncelikliBildirimGoster(
            String siparisKodu,
            String musteriAdi,
            double tutar,
            boolean tamEkranAc
    ) {
        String tutarMetni = tutar > 0 ? (" (" + Math.round(tutar) + " ₺)") : "";
        String icerik = "#" + siparisKodu + " • " + musteriAdi + tutarMetni + " — Hemen onaylayın!";
        yuksekOncelikliBildirimGosterOzel("🚨 YENİ MUTFAK SİPARİŞİ!", icerik, tamEkranAc);
    }

    private void yuksekOncelikliBildirimGosterOzel(String baslik, String icerik, boolean tamEkranAc) {
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;

        // Dikkat: Full-screen ve içerik açılışı alarm_sustur=true GÖNDERMEZ; sadece Zili Sustur susturur
        Intent acIntent = new Intent(this, MainActivity.class);
        acIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent acPending = PendingIntent.getActivity(
                this, 10, acIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        Intent susturIntent = new Intent(this, SiparisDinleyiciServisi.class);
        susturIntent.setAction(ACTION_SUSTUR);
        PendingIntent susturPending = PendingIntent.getService(
                this, 11, susturIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        Notification.Builder builder = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                ? new Notification.Builder(this, KANAL_ALARM_ID)
                : new Notification.Builder(this);

        builder.setSmallIcon(R.drawable.ic_stat_mutfak)
                .setContentTitle(baslik)
                .setContentText(icerik)
                .setStyle(new Notification.BigTextStyle().bigText(icerik))
                .setContentIntent(acPending)
                .setAutoCancel(true)
                .setOngoing(true)
                .setCategory(Notification.CATEGORY_ALARM)
                .setVisibility(Notification.VISIBILITY_PUBLIC)
                .addAction(new Notification.Action.Builder(
                        android.graphics.drawable.Icon.createWithResource(this, R.drawable.ic_stat_mutfak),
                        "Zili Sustur",
                        susturPending).build())
                .addAction(new Notification.Action.Builder(
                        android.graphics.drawable.Icon.createWithResource(this, R.drawable.ic_stat_mutfak),
                        "Siparişi Gör",
                        acPending).build());

        if (tamEkranAc) {
            builder.setFullScreenIntent(acPending, true);
        }

        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            builder.setPriority(Notification.PRIORITY_MAX);
        }

        nm.notify(ALARM_BILDIRIM_ID, builder.build());
    }

    private void bildirimiKaldir() {
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) {
            nm.cancel(ALARM_BILDIRIM_ID);
        }
    }

    private Notification servisBildirimiOlustur(String mutfakAdi) {
        Intent acIntent = new Intent(this, MainActivity.class);
        acIntent.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pending = PendingIntent.getActivity(
                this, 1, acIntent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE
        );

        Notification.Builder builder = Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
                ? new Notification.Builder(this, KANAL_SERVIS_ID)
                : new Notification.Builder(this);

        SharedPreferences prefs = getSharedPreferences(PREFS_ADI, Context.MODE_PRIVATE);
        boolean acikMi = prefs.getBoolean("mutfak_acik", true);
        String durumMetni = acikMi
                ? "Ekran kapalıyken bile yeni siparişlerde zil çalar"
                : "Dükkan Kapalı • Kaçırılan siparişler dinleniyor";

        builder.setSmallIcon(R.drawable.ic_stat_mutfak)
                .setContentTitle(mutfakAdi + " • Sipariş Dinleniyor")
                .setContentText(durumMetni)
                .setContentIntent(pending)
                .setOngoing(true);

        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) {
            builder.setPriority(Notification.PRIORITY_LOW);
        }

        return builder.build();
    }

    private void kanallariOlustur() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;

        NotificationChannel servisKanali = new NotificationChannel(
                KANAL_SERVIS_ID,
                "Arka Plan Sipariş Dinleyici",
                NotificationManager.IMPORTANCE_LOW
        );
        servisKanali.setDescription("Mutfak açıkken siparişleri kesintisiz takip eder");
        servisKanali.setSound(null, null);
        nm.createNotificationChannel(servisKanali);

        NotificationChannel alarmKanali = new NotificationChannel(
                KANAL_ALARM_ID,
                "Yeni Sipariş Zili (Acil)",
                NotificationManager.IMPORTANCE_HIGH
        );
        alarmKanali.setDescription("Yeni sipariş geldiğinde ekranı uyandırır ve yüksek sesli alarm çalar");
        alarmKanali.enableVibration(true);
        alarmKanali.setVibrationPattern(new long[]{0, 500, 200, 500, 200, 700});
        alarmKanali.setBypassDnd(true);
        alarmKanali.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
        alarmKanali.setSound(null, null);
        nm.createNotificationChannel(alarmKanali);
    }

    private void durdurVeKapat() {
        if (zamanlayici != null) {
            zamanlayici.shutdownNow();
            zamanlayici = null;
        }
        if (durdurZamanlayici != null) {
            durdurZamanlayici.shutdownNow();
            durdurZamanlayici = null;
        }
        dinlemeWakeLockBirak();
        stopForeground(true);
        stopSelf();
    }

    @Override
    public void onDestroy() {
        alarmiSustur();
        dinlemeWakeLockBirak();
        if (zamanlayici != null) {
            zamanlayici.shutdownNow();
            zamanlayici = null;
        }
        if (durdurZamanlayici != null) {
            durdurZamanlayici.shutdownNow();
            durdurZamanlayici = null;
        }
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }

    private static String belgeIdCikar(JSONObject kayit) {
        if (kayit == null) return "";
        String id = kayitMetin(kayit, "id");
        if (!id.isEmpty()) return id;
        id = kayitMetin(kayit, "belge_id");
        if (!id.isEmpty()) return id;
        return kayitMetin(kayit, "kimlik");
    }

    private static String kayitMetin(JSONObject kayit, String key) {
        if (kayit == null || kayit.isNull(key)) return "";
        String val = kayit.optString(key, "");
        return "null".equals(val) ? "" : val.trim();
    }

    private static double kayitSayi(JSONObject kayit, String key) {
        if (kayit == null || kayit.isNull(key)) return 0;
        double d = kayit.optDouble(key, Double.NaN);
        if (!Double.isNaN(d)) return d;
        try {
            return Double.parseDouble(kayit.optString(key, "0"));
        } catch (NumberFormatException ignored) {
            return 0;
        }
    }
}
