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

    private static final String KANAL_SERVIS_ID = "afyon_mutfak_servis_v1";
    private static final String KANAL_ALARM_ID = "afyon_mutfak_alarm_v2";
    private static final int SERVIS_BILDIRIM_ID = 1001;
    private static final int ALARM_BILDIRIM_ID = 2001;

    private static final String FIREBASE_PROJECT_ID = "tfy-smart-fishing-511521";
    private static final String FIRESTORE_DB_ID = "ai-studio-afyonevlezzetler-373e291d-b34e-4126-ac5e-613533550d71";
    private static final String FIREBASE_API_KEY = "AIzaSyDiyim-knoseypbgWphWupiCaHqw9VHi6g";

    private static final Set<String> M1_ESLESENLER = new HashSet<>(Arrays.asList(
            "m1", "asci_fatma_01", "mutfak-fatma-teyze", "mutfak-1"
    ));

    private ScheduledExecutorService zamanlayici;
    private ScheduledExecutorService durdurZamanlayici;
    private MediaPlayer alarmOynatici;
    private PowerManager.WakeLock dinlemeWakeLock;
    private PowerManager.WakeLock ekranWakeLock;
    private final Set<String> bilinenSiparisIdleri = new HashSet<>();
    private final Set<String> bilinenKacirilanIdleri = new HashSet<>();
    private boolean ilkYukleme = true;
    private boolean ilkKacirilanYukleme = true;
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
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String action = intent != null ? intent.getAction() : ACTION_BASLAT;

        if (ACTION_SUSTUR.equals(action)) {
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

            if (baslik == null || baslik.isEmpty()) baslik = "🚨 YENİ MUTFAK SİPARİŞİ!";
            if (detay == null || detay.isEmpty()) detay = "Yeni sipariş geldi — Hemen onaylayın!";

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
        String mutfakId = prefs.getString("mutfak_id", "");
        String mutfakAdi = prefs.getString("mutfak_adi", "Afyon Ev Mutfağı");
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
        donguSayaci = 0;
        bilinenSiparisIdleri.clear();
        bilinenKacirilanIdleri.clear();

        zamanlayici = Executors.newSingleThreadScheduledExecutor();
        zamanlayici.scheduleWithFixedDelay(new Runnable() {
            @Override
            public void run() {
                try {
                    siparisleriKontrolEt();
                } catch (Throwable ignored) {
                }
            }
        }, 0, 45, TimeUnit.SECONDS);
    }

    private void siparisleriKontrolEt() {
        // Uygulama ön plandayken WebView içindeki canlı Firestore dinleyicisi zaten aktif; ekstra REST sorgusu atma
        if (uygulamaOnPlanda) {
            oncekiOnPlanda = true;
            return;
        }
        if (oncekiOnPlanda) {
            oncekiOnPlanda = false;
            donguSayaci = 0;
        }

        SharedPreferences prefs = getSharedPreferences(PREFS_ADI, Context.MODE_PRIVATE);
        String mutfakId = prefs.getString("mutfak_id", "");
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

        // 1. Dükkan açıksa canlı onay bekleyen siparişleri kontrol et (her 45 saniyede bir)
        if (acikMi) {
            canliSiparisleriKontrolEt(gecerliKimlikler, tumMutfaklar, varsayilanMutfak);
        }

        // 2. Kaçırılan siparişleri ilk yüklemede veya açıkken ~3 dk (4 döngü), kapalıyken ~5 dk (7 döngü) kontrol et
        int kacirilanMod = acikMi ? 4 : 7;
        if (ilkKacirilanYukleme || (donguSayaci % kacirilanMod == 0)) {
            kacirilanSiparisleriKontrolEt(gecerliKimlikler, tumMutfaklar, varsayilanMutfak);
        }
        donguSayaci++;
    }

    private void canliSiparisleriKontrolEt(Set<String> gecerliKimlikler, boolean tumMutfaklar, boolean varsayilanMutfak) {
        String endpoint = "https://firestore.googleapis.com/v1/projects/" + FIREBASE_PROJECT_ID
                + "/databases/" + FIRESTORE_DB_ID
                + "/documents:runQuery?key=" + FIREBASE_API_KEY;

        HttpURLConnection conn = null;
        try {
            URL url = new URL(endpoint);
            conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("POST");
            conn.setDoOutput(true);
            conn.setConnectTimeout(8000);
            conn.setReadTimeout(8000);
            conn.setRequestProperty("Content-Type", "application/json; charset=UTF-8");

            // Yalnızca onay bekleyen ('beklemede') siparişleri sınırlı adetle çek
            String sorguGovde = "{\"structuredQuery\":{\"from\":[{\"collectionId\":\"siparisler\"}],\"where\":{\"fieldFilter\":{\"field\":{\"fieldPath\":\"durum\"},\"op\":\"EQUAL\",\"value\":{\"stringValue\":\"beklemede\"}}},\"limit\":10}}";
            byte[] govdeBayt = sorguGovde.getBytes(StandardCharsets.UTF_8);
            try (OutputStream os = conn.getOutputStream()) {
                os.write(govdeBayt);
                os.flush();
            }

            int code = conn.getResponseCode();
            if (code != 200) return;

            BufferedReader reader = new BufferedReader(
                    new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8)
            );
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line);
            }
            reader.close();

            JSONArray sonuclar = new JSONArray(sb.toString());

            if (ilkYukleme) {
                for (int i = 0; i < sonuclar.length(); i++) {
                    JSONObject satir = sonuclar.optJSONObject(i);
                    JSONObject doc = satir != null ? satir.optJSONObject("document") : null;
                    String docId = docIdCikar(doc);
                    if (!docId.isEmpty()) bilinenSiparisIdleri.add(docId);
                }
                ilkYukleme = false;
                return;
            }

            boolean aktifAlarmHalaBeklemede = false;
            String ilkBekleyenDocId = null;
            String ilkBekleyenKod = "";
            String ilkBekleyenMusteri = "Müşteri";
            double ilkBekleyenTutar = 0;
            boolean yeniBekleyenGeldi = false;

            for (int i = 0; i < sonuclar.length(); i++) {
                JSONObject satir = sonuclar.optJSONObject(i);
                JSONObject doc = satir != null ? satir.optJSONObject("document") : null;
                if (doc == null) continue;
                String docId = docIdCikar(doc);
                if (docId.isEmpty()) continue;

                JSONObject fields = doc.optJSONObject("fields");
                if (fields == null) continue;

                String sipMutfakId = alanMetin(fields, "mutfak_id");
                if (sipMutfakId.isEmpty()) sipMutfakId = alanMetin(fields, "mutfakId");

                boolean mutfakUygun = tumMutfaklar
                        || (sipMutfakId.isEmpty() && varsayilanMutfak)
                        || gecerliKimlikler.contains(sipMutfakId);

                if (!mutfakUygun) continue;

                aktifAlarmHalaBeklemede = true;

                String kod = alanMetin(fields, "siparis_kodu");
                if (kod.isEmpty()) kod = alanMetin(fields, "siparisKodu");
                if (kod.isEmpty()) kod = docId;

                String musteri = alanMetin(fields, "musteri_adi");
                if (musteri.isEmpty()) musteri = "Müşteri";

                double tutar = alanSayi(fields, "toplam_tutar");
                if (tutar <= 0) tutar = alanSayi(fields, "tutar");

                if (ilkBekleyenDocId == null) {
                    ilkBekleyenDocId = docId;
                    ilkBekleyenKod = kod;
                    ilkBekleyenMusteri = musteri;
                    ilkBekleyenTutar = tutar;
                }

                if (!bilinenSiparisIdleri.contains(docId)) {
                    bilinenSiparisIdleri.add(docId);
                    yeniBekleyenGeldi = true;
                    ilkBekleyenDocId = docId;
                    ilkBekleyenKod = kod;
                    ilkBekleyenMusteri = musteri;
                    ilkBekleyenTutar = tutar;
                }
            }

            if (yeniBekleyenGeldi && ilkBekleyenDocId != null) {
                aktifAlarmSiparisId = ilkBekleyenDocId;
                manuelOnizlemeAktif = false;
                alarmTetikle(ilkBekleyenKod, ilkBekleyenMusteri, ilkBekleyenTutar);
            } else if (aktifAlarmHalaBeklemede && ilkBekleyenDocId != null) {
                if ((alarmOynatici == null || !alarmOynatici.isPlaying()) && !uygulamaOnPlanda && aktifAlarmSiparisId == null) {
                    aktifAlarmSiparisId = ilkBekleyenDocId;
                    alarmTetikle(ilkBekleyenKod, ilkBekleyenMusteri, ilkBekleyenTutar);
                }
            }

            if (aktifAlarmSiparisId != null && !aktifAlarmHalaBeklemede && !manuelOnizlemeAktif) {
                aktifAlarmSiparisId = null;
                alarmiSustur();
                bildirimiKaldir();
            }
        } catch (Throwable ignored) {
        } finally {
            if (conn != null) conn.disconnect();
        }
    }

    private void kacirilanSiparisleriKontrolEt(Set<String> gecerliKimlikler, boolean tumMutfaklar, boolean varsayilanMutfak) {
        String endpoint = "https://firestore.googleapis.com/v1/projects/" + FIREBASE_PROJECT_ID
                + "/databases/" + FIRESTORE_DB_ID
                + "/documents:runQuery?key=" + FIREBASE_API_KEY;

        HttpURLConnection conn = null;
        try {
            URL url = new URL(endpoint);
            conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("POST");
            conn.setDoOutput(true);
            conn.setConnectTimeout(8000);
            conn.setReadTimeout(8000);
            conn.setRequestProperty("Content-Type", "application/json; charset=UTF-8");

            JSONObject structuredQuery = new JSONObject();
            JSONArray fromArr = new JSONArray();
            fromArr.put(new JSONObject().put("collectionId", "kacirilan_siparisler"));
            structuredQuery.put("from", fromArr);
            structuredQuery.put("limit", 5);

            if (!tumMutfaklar && !varsayilanMutfak && !gecerliKimlikler.isEmpty()) {
                JSONArray degerler = new JSONArray();
                int sayac = 0;
                for (String kimlik : gecerliKimlikler) {
                    if (kimlik != null && !kimlik.trim().isEmpty()) {
                        degerler.put(new JSONObject().put("stringValue", kimlik.trim()));
                        sayac++;
                        if (sayac >= 10) break;
                    }
                }
                if (sayac == 1) {
                    structuredQuery.put("where", new JSONObject().put("fieldFilter", new JSONObject()
                            .put("field", new JSONObject().put("fieldPath", "mutfak_id"))
                            .put("op", "EQUAL")
                            .put("value", degerler.getJSONObject(0))));
                } else if (sayac > 1) {
                    structuredQuery.put("where", new JSONObject().put("fieldFilter", new JSONObject()
                            .put("field", new JSONObject().put("fieldPath", "mutfak_id"))
                            .put("op", "IN")
                            .put("value", new JSONObject().put("arrayValue", new JSONObject().put("values", degerler)))));
                }
            }

            String sorguGovde = new JSONObject().put("structuredQuery", structuredQuery).toString();
            byte[] govdeBayt = sorguGovde.getBytes(StandardCharsets.UTF_8);
            try (OutputStream os = conn.getOutputStream()) {
                os.write(govdeBayt);
                os.flush();
            }

            int code = conn.getResponseCode();
            if (code != 200) return;

            BufferedReader reader = new BufferedReader(
                    new InputStreamReader(conn.getInputStream(), StandardCharsets.UTF_8)
            );
            StringBuilder sb = new StringBuilder();
            String line;
            while ((line = reader.readLine()) != null) {
                sb.append(line);
            }
            reader.close();

            JSONArray sonuclar = new JSONArray(sb.toString());

            if (ilkKacirilanYukleme) {
                for (int i = 0; i < sonuclar.length(); i++) {
                    JSONObject satir = sonuclar.optJSONObject(i);
                    JSONObject doc = satir != null ? satir.optJSONObject("document") : null;
                    String docId = docIdCikar(doc);
                    if (!docId.isEmpty()) bilinenKacirilanIdleri.add(docId);
                }
                ilkKacirilanYukleme = false;
                return;
            }

            String yeniKacirilanId = null;
            double kacirilanTutar = 0;

            for (int i = 0; i < sonuclar.length(); i++) {
                JSONObject satir = sonuclar.optJSONObject(i);
                JSONObject doc = satir != null ? satir.optJSONObject("document") : null;
                if (doc == null) continue;
                String docId = docIdCikar(doc);
                if (docId.isEmpty()) continue;

                JSONObject fields = doc.optJSONObject("fields");
                if (fields == null) continue;

                String sipMutfakId = alanMetin(fields, "mutfak_id");
                if (sipMutfakId.isEmpty()) sipMutfakId = alanMetin(fields, "mutfakId");

                boolean mutfakUygun = tumMutfaklar
                        || (sipMutfakId.isEmpty() && varsayilanMutfak)
                        || gecerliKimlikler.contains(sipMutfakId);

                if (!mutfakUygun) continue;

                if (!bilinenKacirilanIdleri.contains(docId)) {
                    bilinenKacirilanIdleri.add(docId);
                    yeniKacirilanId = docId;
                    kacirilanTutar = alanSayi(fields, "sepet_tutari");
                    if (kacirilanTutar <= 0) kacirilanTutar = alanSayi(fields, "toplam_tutar");
                    if (kacirilanTutar <= 0) kacirilanTutar = alanSayi(fields, "tutar");
                }
            }

            if (yeniKacirilanId != null) {
                boolean ekranKapali = !uygulamaOnPlanda || !ekranAcikMi();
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
        } finally {
            if (conn != null) conn.disconnect();
        }
    }

    private void alarmTetikle(String siparisKodu, String musteriAdi, double tutar) {
        boolean ekranKapaliVeyaArkaPlan = !uygulamaOnPlanda || !ekranAcikMi();
        ekraniUyandir(ekranKapaliVeyaArkaPlan);
        sireniCal(true, 300, null);
        titret();
        yuksekOncelikliBildirimGoster(siparisKodu, musteriAdi, tutar, ekranKapaliVeyaArkaPlan);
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

    private static String docIdCikar(JSONObject doc) {
        if (doc == null) return "";
        String name = doc.optString("name", "");
        int idx = name.lastIndexOf('/');
        return idx >= 0 ? name.substring(idx + 1) : name;
    }

    private static String alanMetin(JSONObject fields, String key) {
        JSONObject obj = fields.optJSONObject(key);
        if (obj == null) return "";
        if (obj.has("stringValue")) return obj.optString("stringValue", "");
        return "";
    }

    private static double alanSayi(JSONObject fields, String key) {
        JSONObject obj = fields.optJSONObject(key);
        if (obj == null) return 0;
        if (obj.has("doubleValue")) return obj.optDouble("doubleValue", 0);
        if (obj.has("integerValue")) {
            try {
                return Double.parseDouble(obj.optString("integerValue", "0"));
            } catch (NumberFormatException ignored) {
            }
        }
        return 0;
    }
}
