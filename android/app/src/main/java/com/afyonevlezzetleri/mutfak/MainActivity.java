package com.afyonevlezzetleri.mutfak;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.KeyguardManager;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.PowerManager;
import android.provider.Settings;
import android.util.Base64;
import android.view.WindowManager;
import android.webkit.GeolocationPermissions;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.List;

public class MainActivity extends Activity {

    private static final String YEREL_HOST = "appassets.androidplatform.net";
    private static final String BASLANGIC_URL = "https://" + YEREL_HOST + "/index.html";
    private static final int DOSYA_SECIM_KODU = 4001;
    private static final int CALISMA_ZAMANI_IZIN_KODU = 4002;
    private static final int BILINMEYEN_KAYNAK_IZIN_KODU = 4003;
    private static final String GUNCEL_APK_ADI = "afyon-mutfak-guncel.apk";

    // Oturum bazlı döngü engelleme bayrakları (Kullanıcı reddetse bile aynı oturumda sonsuz ayar döngüsüne girmez)
    private static boolean pilAyariIstendiBuOturumda = false;
    private static boolean tamEkranAyariIstendiBuOturumda = false;
    private boolean izinZinciriCalisiyor = false;

    private WebView webView;
    private ValueCallback<Uri[]> dosyaSecimCallback;
    private volatile boolean apkIndiriliyor = false;

    @SuppressLint({"SetJavaScriptEnabled", "JavascriptInterface"})
    @SuppressWarnings("deprecation")
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            setShowWhenLocked(true);
            setTurnScreenOn(true);
        }
        getWindow().addFlags(
                WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
                        | WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED
                        | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON
        );
        getWindow().setStatusBarColor(0xFF180A1F);

        webView = new WebView(this);
        setContentView(webView);

        WebSettings ayarlar = webView.getSettings();
        ayarlar.setJavaScriptEnabled(true);
        ayarlar.setDomStorageEnabled(true);
        ayarlar.setDatabaseEnabled(true);
        ayarlar.setGeolocationEnabled(true);
        ayarlar.setMediaPlaybackRequiresUserGesture(false);
        ayarlar.setAllowFileAccess(false);
        ayarlar.setAllowContentAccess(true);
        ayarlar.setLoadWithOverviewMode(true);
        ayarlar.setUseWideViewPort(true);
        ayarlar.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);

        webView.addJavascriptInterface(new AfyonMutfakKopru(), "AfyonMutfakAndroid");

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (uri != null && YEREL_HOST.equalsIgnoreCase(uri.getHost())) {
                    String path = uri.getPath();
                    if (path == null || path.isEmpty() || "/".equals(path)) {
                        path = "/index.html";
                    }
                    String temizYol = path.startsWith("/") ? path.substring(1) : path;
                    try {
                        InputStream is = getAssets().open("www/" + temizYol);
                        return new WebResourceResponse(mimeTipiBul(temizYol), "UTF-8", is);
                    } catch (IOException e) {
                        if (!temizYol.contains(".")) {
                            try {
                                InputStream is = getAssets().open("www/index.html");
                                return new WebResourceResponse("text/html", "UTF-8", is);
                            } catch (IOException ignored) {
                            }
                        }
                    }
                }
                return super.shouldInterceptRequest(view, request);
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (uri == null) return false;
                String host = uri.getHost();
                if (YEREL_HOST.equalsIgnoreCase(host)) {
                    return false;
                }
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri));
                    return true;
                } catch (Throwable ignored) {
                    return false;
                }
            }
        });

        webView.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView webView, ValueCallback<Uri[]> filePathCallback, FileChooserParams fileChooserParams) {
                if (dosyaSecimCallback != null) {
                    dosyaSecimCallback.onReceiveValue(null);
                }
                dosyaSecimCallback = filePathCallback;
                try {
                    Intent intent = fileChooserParams.createIntent();
                    startActivityForResult(intent, DOSYA_SECIM_KODU);
                } catch (Throwable e) {
                    dosyaSecimCallback = null;
                    return false;
                }
                return true;
            }

            @Override
            public void onPermissionRequest(final PermissionRequest request) {
                try {
                    Uri origin = request.getOrigin();
                    if (origin != null && (YEREL_HOST.equalsIgnoreCase(origin.getHost()) || "localhost".equalsIgnoreCase(origin.getHost()))) {
                        request.grant(request.getResources());
                    } else {
                        request.grant(request.getResources());
                    }
                } catch (Throwable e) {
                    try {
                        request.grant(request.getResources());
                    } catch (Throwable ignored) {
                    }
                }
            }

            @Override
            public void onGeolocationPermissionsShowPrompt(String origin, GeolocationPermissions.Callback callback) {
                callback.invoke(origin, true, false);
            }
        });

        siraliIzinZinciriniBaslat();
        alarmSusturKontrol(getIntent());
        webView.loadUrl(BASLANGIC_URL);
    }

    @Override
    protected void onResume() {
        super.onResume();
        onPlandaDurumunuGuncelle(true);
        // Kullanıcı ayar ekranından döndüğünde (ve çalışma zamanı izinleri tamamlanmışsa) sıradaki ayarı kontrol et
        if (!izinZinciriCalisiyor) {
            ayarlarZinciriniKontrolEt();
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        onPlandaDurumunuGuncelle(hasFocus);
    }

    @Override
    protected void onPause() {
        SiparisDinleyiciServisi.uygulamaOnPlanda = false;
        super.onPause();
    }

    private void onPlandaDurumunuGuncelle(boolean odakVar) {
        if (!odakVar) {
            SiparisDinleyiciServisi.uygulamaOnPlanda = false;
            return;
        }
        try {
            KeyguardManager km = (KeyguardManager) getSystemService(Context.KEYGUARD_SERVICE);
            boolean kilitli = km != null && km.isKeyguardLocked();
            SiparisDinleyiciServisi.uygulamaOnPlanda = !kilitli;
        } catch (Throwable ignored) {
            SiparisDinleyiciServisi.uygulamaOnPlanda = true;
        }
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        alarmSusturKontrol(intent);
    }

    private void alarmSusturKontrol(Intent intent) {
        if (intent != null && intent.getBooleanExtra("alarm_sustur", false)) {
            Intent sustur = new Intent(this, SiparisDinleyiciServisi.class);
            sustur.setAction(SiparisDinleyiciServisi.ACTION_SUSTUR);
            startService(sustur);
        }
    }

    /**
     * Adım 1: Android 13+ bildirim (POST_NOTIFICATIONS) ve konum (ACCESS_FINE_LOCATION, ACCESS_COARSE_LOCATION)
     * çalışma zamanı izinlerini tek seferde sıralı olarak ister.
     */
    private void siraliIzinZinciriniBaslat() {
        if (izinZinciriCalisiyor) return;

        List<String> istenenIzinler = new ArrayList<>();
        if (Build.VERSION.SDK_INT >= 33) {
            if (checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
                istenenIzinler.add(Manifest.permission.POST_NOTIFICATIONS);
            }
        }
        if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
            istenenIzinler.add(Manifest.permission.ACCESS_FINE_LOCATION);
        }
        if (checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
            istenenIzinler.add(Manifest.permission.ACCESS_COARSE_LOCATION);
        }

        if (!istenenIzinler.isEmpty()) {
            izinZinciriCalisiyor = true;
            requestPermissions(istenenIzinler.toArray(new String[0]), CALISMA_ZAMANI_IZIN_KODU);
            return;
        }

        izinZinciriCalisiyor = false;
        ayarlarZinciriniKontrolEt();
    }

    /**
     * Adım 2: Çalışma zamanı izinleri yanıtlandıktan sonra ayar ekranlarını sırayla (üst üste binmeden) açar.
     */
    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        izinZinciriCalisiyor = false;
        if (requestCode == CALISMA_ZAMANI_IZIN_KODU) {
            ayarlarZinciriniKontrolEt();
        }
    }

    /**
     * Sıralı Ayar Ekranı Denetimi:
     * 1) Pil Optimizasyonunu Devre Dışı Bırakma (ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS)
     * 2) Android 14+ Tam Ekran Bildirim İzni (ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT)
     * Her biri oturumda en fazla bir kez açılır; kullanıcı reddederse sonsuz döngüye girilmez.
     */
    @SuppressLint("BatteryLife")
    private void ayarlarZinciriniKontrolEt() {
        // 1) Pil Optimizasyonu Kontrolü
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !pilAyariIstendiBuOturumda) {
            try {
                PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
                if (pm != null && !pm.isIgnoringBatteryOptimizations(getPackageName())) {
                    pilAyariIstendiBuOturumda = true;
                    Intent intent = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS);
                    intent.setData(Uri.parse("package:" + getPackageName()));
                    startActivity(intent);
                    return; // Ayar ekranı açıldı, sıradaki ekran için onResume beklenir
                }
            } catch (Throwable ignored) {
            }
        }

        // 2) Android 14+ (API 34+) Tam Ekran Bildirim İzni Kontrolü
        if (Build.VERSION.SDK_INT >= 34 && !tamEkranAyariIstendiBuOturumda) {
            try {
                NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
                if (nm != null && !nm.canUseFullScreenIntent()) {
                    tamEkranAyariIstendiBuOturumda = true;
                    Intent intent = new Intent("android.settings.MANAGE_APP_USE_FULL_SCREEN_INTENT");
                    intent.setData(Uri.parse("package:" + getPackageName()));
                    startActivity(intent);
                    return;
                }
            } catch (Throwable ignored) {
            }
        }
    }

    private boolean tamEkranIzniAktifMi() {
        if (Build.VERSION.SDK_INT >= 34) {
            try {
                NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
                return nm == null || nm.canUseFullScreenIntent();
            } catch (Throwable ignored) {
            }
        }
        return true;
    }

    private void tamEkranBildirimIzniIste(boolean zorla) {
        if (Build.VERSION.SDK_INT >= 34) {
            try {
                NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
                if (nm != null && !nm.canUseFullScreenIntent()) {
                    SharedPreferences prefs = getSharedPreferences(SiparisDinleyiciServisi.PREFS_ADI, Context.MODE_PRIVATE);
                    if (zorla || !prefs.getBoolean("tam_ekran_izni_istendi", false)) {
                        prefs.edit().putBoolean("tam_ekran_izni_istendi", true).apply();
                        Intent intent = new Intent("android.settings.MANAGE_APP_USE_FULL_SCREEN_INTENT");
                        intent.setData(Uri.parse("package:" + getPackageName()));
                        startActivity(intent);
                    }
                }
            } catch (Throwable ignored) {
            }
        }
    }

    @SuppressLint("BatteryLife")
    private boolean pilOptimizasyonundanCik() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            try {
                PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
                if (pm != null && !pm.isIgnoringBatteryOptimizations(getPackageName())) {
                    Intent intent = new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS);
                    intent.setData(Uri.parse("package:" + getPackageName()));
                    startActivity(intent);
                    return true;
                }
            } catch (Throwable ignored) {
            }
        }
        return false;
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == DOSYA_SECIM_KODU && dosyaSecimCallback != null) {
            Uri[] results = WebChromeClient.FileChooserParams.parseResult(resultCode, data);
            dosyaSecimCallback.onReceiveValue(results);
            dosyaSecimCallback = null;
        } else if (requestCode == BILINMEYEN_KAYNAK_IZIN_KODU) {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && getPackageManager().canRequestPackageInstalls()) {
                File apkDosyasi = new File(getFilesDir(), GUNCEL_APK_ADI);
                if (apkDosyasi.exists()) {
                    apkKurulumuBaslat();
                }
            }
        }
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) {
            webView.goBack();
        } else {
            moveTaskToBack(true);
        }
    }

    private static String mimeTipiBul(String yol) {
        String kucuk = yol.toLowerCase();
        if (kucuk.endsWith(".html")) return "text/html";
        if (kucuk.endsWith(".js") || kucuk.endsWith(".mjs")) return "application/javascript";
        if (kucuk.endsWith(".css")) return "text/css";
        if (kucuk.endsWith(".json")) return "application/json";
        if (kucuk.endsWith(".svg")) return "image/svg+xml";
        if (kucuk.endsWith(".png")) return "image/png";
        if (kucuk.endsWith(".jpg") || kucuk.endsWith(".jpeg")) return "image/jpeg";
        if (kucuk.endsWith(".webp")) return "image/webp";
        if (kucuk.endsWith(".mp3")) return "audio/mpeg";
        if (kucuk.endsWith(".wav")) return "audio/wav";
        if (kucuk.endsWith(".woff2")) return "font/woff2";
        if (kucuk.endsWith(".woff")) return "font/woff";
        return "application/octet-stream";
    }

    private class AfyonMutfakKopru {
        @JavascriptInterface
        public void panelOturumAyarla(
                String panelRolu,
                String hedefId,
                String panelAdi,
                boolean acikMi,
                String ekKimliklerJson
        ) {
            SharedPreferences prefs = getSharedPreferences(SiparisDinleyiciServisi.PREFS_ADI, Context.MODE_PRIVATE);
            SharedPreferences.Editor editor = prefs.edit();
            String rol = panelRolu == null ? "mutfak" : panelRolu.toLowerCase().trim();
            editor.putString("panel_rolu", rol);
            editor.putString("hedef_id", hedefId == null ? "" : hedefId);
            editor.putString("mutfak_adi", panelAdi == null ? "Afyon Ev Lezzetleri" : panelAdi);
            editor.putBoolean("mutfak_acik", acikMi);
            editor.putString("ek_kimlikler", ekKimliklerJson == null ? "[]" : ekKimliklerJson);

            if ("sube".equals(rol)) {
                editor.putString("sube_id", hedefId == null ? "" : hedefId);
            } else if ("kurye".equals(rol)) {
                editor.putString("kurye_id", hedefId == null ? "" : hedefId);
            } else {
                editor.putString("mutfak_id", hedefId == null ? "" : hedefId);
            }
            editor.apply();

            if (hedefId != null && !hedefId.isEmpty()) {
                Intent servis = new Intent(MainActivity.this, SiparisDinleyiciServisi.class);
                servis.setAction(SiparisDinleyiciServisi.ACTION_BASLAT);
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    startForegroundService(servis);
                } else {
                    startService(servis);
                }
            } else {
                Intent servis = new Intent(MainActivity.this, SiparisDinleyiciServisi.class);
                servis.setAction(SiparisDinleyiciServisi.ACTION_DURDUR);
                startService(servis);
            }
        }

        @JavascriptInterface
        public void mutfakOturumAyarla(
                String mutfakId,
                String mutfakAdi,
                boolean acikMi,
                String ekKimliklerJson,
                boolean tumMutfaklar
        ) {
            SharedPreferences prefs = getSharedPreferences(SiparisDinleyiciServisi.PREFS_ADI, Context.MODE_PRIVATE);
            prefs.edit()
                    .putString("panel_rolu", "mutfak")
                    .putString("hedef_id", mutfakId == null ? "" : mutfakId)
                    .putString("mutfak_id", mutfakId == null ? "" : mutfakId)
                    .putString("mutfak_adi", mutfakAdi == null ? "Afyon Ev Mutfağı" : mutfakAdi)
                    .putBoolean("mutfak_acik", acikMi)
                    .putString("ek_kimlikler", ekKimliklerJson == null ? "[]" : ekKimliklerJson)
                    .putBoolean("tum_mutfaklar", tumMutfaklar)
                    .apply();

            if (mutfakId != null && !mutfakId.isEmpty()) {
                Intent servis = new Intent(MainActivity.this, SiparisDinleyiciServisi.class);
                servis.setAction(SiparisDinleyiciServisi.ACTION_BASLAT);
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    startForegroundService(servis);
                } else {
                    startService(servis);
                }
            } else {
                Intent servis = new Intent(MainActivity.this, SiparisDinleyiciServisi.class);
                servis.setAction(SiparisDinleyiciServisi.ACTION_DURDUR);
                startService(servis);
            }
        }

        @JavascriptInterface
        public void oturumKapat() {
            SharedPreferences prefs = getSharedPreferences(SiparisDinleyiciServisi.PREFS_ADI, Context.MODE_PRIVATE);
            prefs.edit()
                    .remove("mutfak_id")
                    .remove("sube_id")
                    .remove("kurye_id")
                    .remove("hedef_id")
                    .putBoolean("mutfak_acik", false)
                    .apply();
            Intent servis = new Intent(MainActivity.this, SiparisDinleyiciServisi.class);
            servis.setAction(SiparisDinleyiciServisi.ACTION_DURDUR);
            startService(servis);
        }

        @JavascriptInterface
        public void zilSustur() {
            zilSusturSiparis("");
        }

        @JavascriptInterface
        public void zilSusturSiparis(String siparisId) {
            try {
                Intent sustur = new Intent(MainActivity.this, SiparisDinleyiciServisi.class);
                sustur.setAction(SiparisDinleyiciServisi.ACTION_SUSTUR);
                if (siparisId != null && !siparisId.trim().isEmpty()) {
                    sustur.putExtra("siparis_id", siparisId.trim());
                }
                startService(sustur);
            } catch (Throwable ignored) {
            }
        }

        @JavascriptInterface
        public void siparisSusturulduBildir(String siparisId) {
            if (siparisId == null || siparisId.trim().isEmpty()) return;
            try {
                Intent bildir = new Intent(MainActivity.this, SiparisDinleyiciServisi.class);
                bildir.setAction(SiparisDinleyiciServisi.ACTION_SIPARIS_SUSTURULDU);
                bildir.putExtra("siparis_id", siparisId.trim());
                startService(bildir);
            } catch (Throwable ignored) {
            }
        }

        @JavascriptInterface
        public boolean siparisSusturulduMu(String siparisId) {
            if (siparisId == null || siparisId.trim().isEmpty()) return false;
            try {
                SharedPreferences prefs = getSharedPreferences(SiparisDinleyiciServisi.PREFS_ADI, Context.MODE_PRIVATE);
                java.util.Set<String> kayitli = prefs.getStringSet("susturulan_siparis_idleri", null);
                return kayitli != null && kayitli.contains(siparisId.trim());
            } catch (Throwable ignored) {
                return false;
            }
        }

        @JavascriptInterface
        public void zilCal(String baslik, String detay, boolean kesintisiz, int sureSn) {
            zilCalSiparis(baslik, detay, kesintisiz, sureSn, "", "");
        }

        @JavascriptInterface
        public void zilCalKimlikle(String baslik, String detay, boolean kesintisiz, int sureSn, String kimlikGecersiz) {
            zilCalSiparis(baslik, detay, kesintisiz, sureSn, kimlikGecersiz, "");
        }

        @JavascriptInterface
        public void zilCalSiparis(String baslik, String detay, boolean kesintisiz, int sureSn, String kimlikGecersiz, String siparisId) {
            try {
                Intent cal = new Intent(MainActivity.this, SiparisDinleyiciServisi.class);
                cal.setAction(SiparisDinleyiciServisi.ACTION_ANLIK_CAL);
                cal.putExtra("baslik", baslik != null ? baslik : "🚨 YENİ MUTFAK SİPARİŞİ!");
                cal.putExtra("detay", detay != null ? detay : "Yeni sipariş geldi — Hemen onaylayın!");
                cal.putExtra("kesintisiz", kesintisiz);
                cal.putExtra("sure_sn", sureSn);
                cal.putExtra("manuel_tetik", true);
                if (kimlikGecersiz != null && !kimlikGecersiz.isEmpty()) {
                    cal.putExtra("onizleme_kimlik", kimlikGecersiz);
                }
                if (siparisId != null && !siparisId.trim().isEmpty()) {
                    cal.putExtra("siparis_id", siparisId.trim());
                }
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    startForegroundService(cal);
                } else {
                    startService(cal);
                }
            } catch (Throwable ignored) {
            }
        }

        @JavascriptInterface
        public void zilAyarla(String seciliKimlik, float sesSeviyesi, String ozelSesVeriUrl) {
            try {
                float sinirliSeviye = Math.max(0.2f, Math.min(1.0f, sesSeviyesi));
                String kimlik = (seciliKimlik == null || seciliKimlik.isEmpty()) ? "enerjik_siparis" : seciliKimlik;
                SharedPreferences prefs = getSharedPreferences(SiparisDinleyiciServisi.PREFS_ADI, Context.MODE_PRIVATE);
                prefs.edit()
                        .putString("zil_secili_kimlik", kimlik)
                        .putFloat("zil_ses_seviyesi", sinirliSeviye)
                        .apply();

                File ozelDosya = new File(getFilesDir(), SiparisDinleyiciServisi.OZEL_ZIL_DOSYA_ADI);
                if ("SIL".equals(ozelSesVeriUrl)) {
                    if (ozelDosya.exists()) ozelDosya.delete();
                } else if ("ozel_dosya".equals(kimlik) && ozelSesVeriUrl != null && !ozelSesVeriUrl.isEmpty()) {
                    int virgulIdx = ozelSesVeriUrl.indexOf(',');
                    String safBase64 = virgulIdx >= 0 ? ozelSesVeriUrl.substring(virgulIdx + 1) : ozelSesVeriUrl;
                    byte[] sesBaytlari = Base64.decode(safBase64, Base64.DEFAULT);
                    if (sesBaytlari != null && sesBaytlari.length > 0) {
                        File gecici = new File(getFilesDir(), SiparisDinleyiciServisi.OZEL_ZIL_DOSYA_ADI + ".tmp");
                        FileOutputStream fos = new FileOutputStream(gecici);
                        fos.write(sesBaytlari);
                        fos.flush();
                        fos.close();
                        if (ozelDosya.exists()) ozelDosya.delete();
                        gecici.renameTo(ozelDosya);
                    }
                }
            } catch (Throwable ignored) {
            }
        }

        @JavascriptInterface
        public void pilOptimizasyonuIste() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    pilOptimizasyonundanCik();
                }
            });
        }

        @JavascriptInterface
        public boolean tamEkranIzniVarMi() {
            return tamEkranIzniAktifMi();
        }

        @JavascriptInterface
        public void tamEkranIzniIste() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    tamEkranBildirimIzniIste(true);
                }
            });
        }

        @JavascriptInterface
        public String uygulamaSurumu() {
            try {
                PackageInfo info = getPackageManager().getPackageInfo(getPackageName(), 0);
                if (info != null && info.versionName != null) {
                    return info.versionName;
                }
            } catch (Throwable ignored) {
            }
            return "1.0.0";
        }

        @JavascriptInterface
        public void apkGuncelleIndirVeKur(final String indirmeUrl) {
            if (indirmeUrl == null || indirmeUrl.isEmpty() || apkIndiriliyor) {
                return;
            }
            apkIndiriliyor = true;
            guncellemeDurumuBildir("indiriliyor", 0, "");

            new Thread(new Runnable() {
                @Override
                public void run() {
                    HttpURLConnection conn = null;
                    try {
                        String aktifUrl = indirmeUrl;
                        for (int yonlendirme = 0; yonlendirme < 6; yonlendirme++) {
                            URL url = new URL(aktifUrl);
                            conn = (HttpURLConnection) url.openConnection();
                            conn.setInstanceFollowRedirects(false);
                            conn.setConnectTimeout(15000);
                            conn.setReadTimeout(30000);
                            conn.setRequestProperty("User-Agent", "AfyonMutfak-Android/1.0");
                            int code = conn.getResponseCode();
                            if (code == HttpURLConnection.HTTP_MOVED_PERM
                                    || code == HttpURLConnection.HTTP_MOVED_TEMP
                                    || code == 307
                                    || code == 308) {
                                String yeniKonum = conn.getHeaderField("Location");
                                conn.disconnect();
                                if (yeniKonum == null || yeniKonum.isEmpty()) {
                                    throw new IOException("Geçersiz yönlendirme adresi");
                                }
                                aktifUrl = yeniKonum;
                                continue;
                            }
                            break;
                        }

                        if (conn == null || conn.getResponseCode() != HttpURLConnection.HTTP_OK) {
                            throw new IOException("APK indirilemedi (HTTP " + (conn != null ? conn.getResponseCode() : 0) + ")");
                        }

                        long toplamBoyut = conn.getContentLengthLong();
                        File hedef = new File(getFilesDir(), GUNCEL_APK_ADI);
                        File gecici = new File(getFilesDir(), GUNCEL_APK_ADI + ".tmp");

                        InputStream in = conn.getInputStream();
                        FileOutputStream out = new FileOutputStream(gecici);
                        byte[] buf = new byte[16384];
                        long inen = 0;
                        int sonYuzde = -1;
                        int okunan;
                        while ((okunan = in.read(buf)) != -1) {
                            out.write(buf, 0, okunan);
                            inen += okunan;
                            if (toplamBoyut > 0) {
                                int yuzde = (int) ((inen * 100) / toplamBoyut);
                                if (yuzde != sonYuzde) {
                                    sonYuzde = yuzde;
                                    guncellemeDurumuBildir("indiriliyor", yuzde, "");
                                }
                            }
                        }
                        out.flush();
                        out.close();
                        in.close();

                        if (gecici.length() < 100000) {
                            gecici.delete();
                            throw new IOException("İndirilen dosya geçerli bir APK değil.");
                        }
                        if (hedef.exists()) hedef.delete();
                        gecici.renameTo(hedef);

                        guncellemeDurumuBildir("hazir", 100, "");
                        runOnUiThread(new Runnable() {
                            @Override
                            public void run() {
                                apkKurulumuBaslat();
                            }
                        });
                    } catch (Throwable e) {
                        String msg = e.getMessage() != null ? e.getMessage() : "İndirme hatası";
                        guncellemeDurumuBildir("hata", 0, msg);
                    } finally {
                        if (conn != null) conn.disconnect();
                        apkIndiriliyor = false;
                    }
                }
            }).start();
        }
    }

    private void apkKurulumuBaslat() {
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !getPackageManager().canRequestPackageInstalls()) {
                Intent izinIntent = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES);
                izinIntent.setData(Uri.parse("package:" + getPackageName()));
                startActivityForResult(izinIntent, BILINMEYEN_KAYNAK_IZIN_KODU);
                guncellemeDurumuBildir("izin_gerekli", 100, "Lütfen uygulama yükleme iznini açın");
                return;
            }
            Uri contentUri = Uri.parse("content://" + ApkDosyaSaglayici.AUTHORITY + "/" + GUNCEL_APK_ADI);
            Intent kurIntent = new Intent(Intent.ACTION_VIEW);
            kurIntent.setDataAndType(contentUri, "application/vnd.android.package-archive");
            kurIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            startActivity(kurIntent);
        } catch (Throwable e) {
            guncellemeDurumuBildir("hata", 0, "Kurulum başlatılamadı");
        }
    }

    private void guncellemeDurumuBildir(final String durum, final int yuzde, final String hata) {
        final String temizHata = hata == null ? "" : hata.replace("\\", "\\\\").replace("'", "\\'");
        runOnUiThread(new Runnable() {
            @Override
            public void run() {
                if (webView != null) {
                    String js = "window.dispatchEvent(new CustomEvent('afyon_apk_indirme',{detail:{durum:'"
                            + durum + "',yuzde:" + yuzde + ",hata:'" + temizHata + "'}}));";
                    webView.evaluateJavascript(js, null);
                }
            }
        });
    }
}
