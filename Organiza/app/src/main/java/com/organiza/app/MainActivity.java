package com.organiza.app;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.DisplayMetrics;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.window.OnBackInvokedDispatcher;

import androidx.webkit.WebViewAssetLoader;
import androidx.webkit.WebViewClientCompat;

import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.AdSize;
import com.google.android.gms.ads.AdListener;
import com.google.android.gms.ads.AdView;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.RequestConfiguration;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;

import java.io.File;
import java.io.FileInputStream;
import java.util.concurrent.atomic.AtomicBoolean;

public class MainActivity extends Activity {
    static final String HOST = "appassets.androidplatform.net";
    static final String START_URL = "https://" + HOST + "/assets/index.html";
    static final int REQ_IMPORT = 41, REQ_EXPORT = 42, REQ_PICK = 43, REQ_RESTORE = 44, REQ_PERM_STORAGE = 51, REQ_PERM_NOTIF = 52;

    LinearLayout root;
    WebView web;
    FrameLayout adBox;
    AdView adView;
    Bridge bridge;
    ValueCallback<Uri[]> fileCb;
    ConsentInformation consent;
    final AtomicBoolean adsStarted = new AtomicBoolean(false);
    boolean adsWanted = false, imeVisible = false;
    int bgColor = 0xFF0B0D12;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        bridge = new Bridge(this);

        // ---------- WebView segura: contenido servido desde https://appassets.androidplatform.net ----------
        WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .addPathHandler("/files/", path -> {         // miniaturas de imágenes
                    try {
                        File f = bridge.resolve(path);
                        if (!f.isFile()) return null;
                        return new WebResourceResponse(FilesProvider.mime(f.getName()), null, new FileInputStream(f));
                    } catch (Exception e) { return null; }
                })
                .build();

        web = new WebView(this);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setGeolocationEnabled(false);
        s.setSaveFormData(false);
        s.setTextZoom(100);
        s.setMediaPlaybackRequiresUserGesture(true);
        web.setWebViewClient(new WebViewClientCompat() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                return loader.shouldInterceptRequest(r.getUrl());
            }
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (HOST.equals(u.getHost())) return false;
                openExternal(u.toString());          // enlaces externos: navegador del sistema
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams params) {
                if (fileCb != null) fileCb.onReceiveValue(null);
                fileCb = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("image/*");
                try { startActivityForResult(Intent.createChooser(i, null), REQ_PICK); }
                catch (Exception e) { fileCb = null; return false; }
                return true;
            }
        });
        web.addJavascriptInterface(bridge, "Android");

        // ---------- Diseño: WebView + banner (de borde a borde, con márgenes del sistema) ----------
        root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        bgColor = isSystemDark() ? 0xFF07080A : 0xFFF4F6FA;
        root.setBackgroundColor(bgColor);
        web.setBackgroundColor(bgColor);
        root.addView(web, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f));
        adBox = new FrameLayout(this);
        adBox.setVisibility(View.GONE);
        root.addView(adBox, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT));
        setContentView(root);
        applyInsets();
        if (Build.VERSION.SDK_INT >= 30) {          // barras transparentes: se ve el color de la app (sin franja gris)
            getWindow().setStatusBarColor(android.graphics.Color.TRANSPARENT);
            getWindow().setNavigationBarColor(android.graphics.Color.TRANSPARENT);
        }

        web.loadUrl(START_URL);

        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(
                    OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::handleBack);
        }
    }

    // ---------- márgenes del sistema y teclado ----------
    @SuppressWarnings("deprecation")
    void applyInsets() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            root.setOnApplyWindowInsetsListener((v, in) -> {
                Insets bars = in.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout());
                Insets ime = in.getInsets(WindowInsets.Type.ime());
                imeVisible = ime.bottom > 0;
                v.setPadding(bars.left, bars.top, bars.right, Math.max(bars.bottom, ime.bottom));
                updateAdVisibility();
                return WindowInsets.CONSUMED;
            });
        } else {
            root.setFitsSystemWindows(true);
        }
    }

    boolean isSystemDark() {
        return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
    }

    @SuppressWarnings("deprecation")
    void setBars(int color, boolean dark) {
        runOnUiThread(() -> {
            bgColor = color;
            root.setBackgroundColor(color);
            web.setBackgroundColor(color);
            adBox.setBackgroundColor(color);
            if (Build.VERSION.SDK_INT >= 30) {
                getWindow().setStatusBarColor(android.graphics.Color.TRANSPARENT);
                getWindow().setNavigationBarColor(android.graphics.Color.TRANSPARENT);
                if (Build.VERSION.SDK_INT >= 29) {
                    getWindow().setStatusBarContrastEnforced(false);
                    getWindow().setNavigationBarContrastEnforced(false);
                }
                WindowInsetsController c = getWindow().getInsetsController();
                if (c != null) {
                    int mask = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                    c.setSystemBarsAppearance(dark ? 0 : mask, mask);
                }
            } else {
                getWindow().setStatusBarColor(color);
                getWindow().setNavigationBarColor(color);
                View d = getWindow().getDecorView();
                int f = d.getSystemUiVisibility();
                if (dark) {
                    f &= ~View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
                    if (Build.VERSION.SDK_INT >= 26) f &= ~View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                } else {
                    f |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
                    if (Build.VERSION.SDK_INT >= 26) f |= View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                }
                d.setSystemUiVisibility(f);
            }
        });
    }

    // ---------- anuncios + consentimiento (GDPR / leyes de privacidad de EE. UU.) ----------
    void startAds() {
        runOnUiThread(() -> {
            if (consent != null) { maybeInitAds(); return; }
            consent = UserMessagingPlatform.getConsentInformation(this);
            ConsentRequestParameters params = new ConsentRequestParameters.Builder()
                    .setTagForUnderAgeOfConsent(false).build();
            consent.requestConsentInfoUpdate(this, params,
                    () -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(this, err -> {
                        maybeInitAds();
                        js("window.onPrivacyOptions && window.onPrivacyOptions()");
                    }),
                    err -> maybeInitAds());
            maybeInitAds(); // si ya había consentimiento de una sesión anterior
        });
    }

    void maybeInitAds() {
        if (consent == null || !consent.canRequestAds() || adsStarted.getAndSet(true)) return;
        new Thread(() -> {
            MobileAds.setRequestConfiguration(new RequestConfiguration.Builder()
                    .setMaxAdContentRating(RequestConfiguration.MAX_AD_CONTENT_RATING_PG)
                    .build());
            MobileAds.initialize(this, st -> runOnUiThread(this::loadBanner));
        }).start();
    }

    void loadBanner() {
        if (adView != null) return;
        DisplayMetrics dm = getResources().getDisplayMetrics();
        int widthDp = (int) (dm.widthPixels / dm.density);
        adView = new AdView(this);
        adView.setAdUnitId(BuildConfig.BANNER_ID);
        adView.setAdSize(AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(this, widthDp));
        FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        lp.gravity = android.view.Gravity.CENTER_HORIZONTAL;
        int gap = (int) (6 * dm.density);
        adBox.setPadding(0, gap, 0, 0);   // separación del menú inferior (evita clics accidentales)
        adBox.addView(adView, lp);
        adView.setAdListener(new AdListener() {
            @Override public void onAdFailedToLoad(LoadAdError e) {
                android.util.Log.w("Almanth", "Anuncio no cargado: " + e.getCode() + " " + e.getMessage());
                web.postDelayed(() -> { if (adView != null) adView.loadAd(new AdRequest.Builder().build()); }, 60000);
            }
        });
        adView.loadAd(new AdRequest.Builder().build());
        updateAdVisibility();
    }

    void setAdsWanted(boolean v) { runOnUiThread(() -> { adsWanted = v; updateAdVisibility(); }); }

    void updateAdVisibility() {
        boolean show = adsWanted && adView != null && !imeVisible;
        adBox.setVisibility(show ? View.VISIBLE : View.GONE);
    }

    boolean privacyOptionsRequired() {
        return consent != null && consent.getPrivacyOptionsRequirementStatus()
                == ConsentInformation.PrivacyOptionsRequirementStatus.REQUIRED;
    }

    void showPrivacyOptions() {
        runOnUiThread(() -> UserMessagingPlatform.showPrivacyOptionsForm(this, err -> {
            if (err != null) js("window.toast && toast(t('privacyUnavailable'))");
        }));
    }

    // ---------- permisos ----------
    void requestNotif() {
        if (Build.VERSION.SDK_INT >= 33 &&
                checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            runOnUiThread(() -> requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQ_PERM_NOTIF));
        } else js("window.onPermChange && window.onPermChange()");
    }

    void requestStorage() {
        runOnUiThread(() -> {
            if (Build.VERSION.SDK_INT >= 30) {
                try {
                    startActivity(new Intent(android.provider.Settings.ACTION_MANAGE_APP_ALL_FILES_ACCESS_PERMISSION,
                            Uri.parse("package:" + getPackageName())));
                } catch (Exception e) {
                    startActivity(new Intent(android.provider.Settings.ACTION_MANAGE_ALL_FILES_ACCESS_PERMISSION));
                }
            } else {
                requestPermissions(new String[]{Manifest.permission.READ_EXTERNAL_STORAGE,
                        Manifest.permission.WRITE_EXTERNAL_STORAGE}, REQ_PERM_STORAGE);
            }
        });
    }

    void requestExactAlarms() {
        if (Build.VERSION.SDK_INT >= 31) runOnUiThread(() -> {
            try {
                startActivity(new Intent(android.provider.Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,
                        Uri.parse("package:" + getPackageName())));
            } catch (Exception ignored) { }
        });
    }

    void openExternal(String url) {
        runOnUiThread(() -> {
            try {
                Intent i = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(i);
            } catch (Exception e) {
                if (url.startsWith("market://")) openExternal(url.replace("market://", "https://play.google.com/store/apps/"));
            }
        });
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        js("window.onPermChange && window.onPermChange()");
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        js("window.onSystemTheme && window.onSystemTheme(" + isSystemDark() + ")");
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (adView != null) adView.resume();
        if (web != null) web.evaluateJavascript("window.onAppResume && window.onAppResume()", null);
    }

    @Override
    protected void onPause() {
        if (adView != null) adView.pause();
        super.onPause();
    }

    @Override
    protected void onDestroy() {
        if (adView != null) adView.destroy();
        if (web != null) web.destroy();
        super.onDestroy();
    }

    void handleBack() {
        web.evaluateJavascript("window.handleBack ? window.handleBack() : false", value -> {
            if (!"true".equals(value)) moveTaskToBack(true);
        });
    }

    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {   // Android 12L y anteriores
        handleBack();
    }

    void js(String code) {
        runOnUiThread(() -> { if (web != null) web.evaluateJavascript(code, null); });
    }

    void reload() { runOnUiThread(() -> web.loadUrl(START_URL)); }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        Uri uri = (resultCode == RESULT_OK && data != null) ? data.getData() : null;
        if (requestCode == REQ_IMPORT) bridge.finishImport(uri);
        else if (requestCode == REQ_EXPORT) bridge.finishExport(uri);
        else if (requestCode == REQ_RESTORE) bridge.finishPickText(uri);
        else if (requestCode == REQ_PICK && fileCb != null) {
            fileCb.onReceiveValue(uri == null ? null : new Uri[]{uri});
            fileCb = null;
        }
    }
}
