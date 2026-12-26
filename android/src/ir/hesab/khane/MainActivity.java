package ir.hesab.khane;

import android.app.Activity;
import android.app.KeyguardManager;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.graphics.Color;
import android.hardware.biometrics.BiometricManager;
import android.hardware.biometrics.BiometricPrompt;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.util.concurrent.FutureTask;
import java.util.concurrent.TimeUnit;

/** پوسته‌ی اندروید: خود برنامه از سایت باز می‌شود و بعد از بار اول بدون اینترنت هم کار می‌کند. */
public class MainActivity extends Activity {
    static final String HOST = "daftar-hesab.github.io", PATH = "/khane/", APP = "https://" + HOST + PATH;
    static final String OFFLINE = "<!doctype html><html lang=fa dir=rtl><meta name=viewport content='width=device-width'>"
            + "<body style='margin:0;height:100vh;display:grid;place-content:center;gap:20px;text-align:center;padding:24px;box-sizing:border-box;background:#2456e0;color:#fff;font:18px/1.8 sans-serif'>"
            + "<div>برنامه باز نشد.<br>اینترنت را وصل کنید و دوباره بزنید.</div>"
            + "<a href='" + APP + "' style='background:#fff;color:#14171f;padding:12px;border-radius:16px;text-decoration:none;font-weight:bold'>دوباره امتحان کن</a>";
    static final int AUTH = 7;
    static long lastGone;
    WebView web;

    static boolean ours(Uri u) {
        return "https".equals(u.getScheme()) && HOST.equals(u.getHost()) && u.getPath() != null && u.getPath().startsWith(PATH);
    }

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        web.setBackgroundColor(0xFF2456E0);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Bridge(), "AndroidBridge");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (ours(r.getUrl())) return false;
                // آدرس‌های دیگر بیرون از برنامه باز می‌شوند تا به Bridge دسترسی نداشته باشند
                try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (Exception ignored) {}
                return true;
            }

            /** گوشی کم‌حافظه ممکن است بخش نمایش را ببندد؛ به جای بسته شدن برنامه، صفحه از نو ساخته شود. */
            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                long now = System.currentTimeMillis();
                if (now - lastGone < 10000) finish(); else recreate();
                lastGone = now;
                return true;
            }

            @Override
            public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) v.loadDataWithBaseURL(null, OFFLINE, "text/html", "utf-8", null);
            }
        });
        web.loadUrl(APP);
    }

    @Override protected void onPause() { super.onPause(); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }

    @Override
    public void onBackPressed() {
        web.evaluateJavascript("(window.androidBack?androidBack():'exit')", v -> {
            if (v == null || !v.contains("handled")) moveTaskToBack(true);
        });
    }

    void authDone(boolean ok) { web.evaluateJavascript("window.androidAuth&&androidAuth(" + ok + ")", null); }

    void askAuth() {
        try {
            if (Build.VERSION.SDK_INT >= 30) {
                new BiometricPrompt.Builder(this).setTitle("حساب خانه").setSubtitle("برای باز کردن برنامه تأیید کنید")
                        .setAllowedAuthenticators(BiometricManager.Authenticators.BIOMETRIC_WEAK | BiometricManager.Authenticators.DEVICE_CREDENTIAL)
                        .build().authenticate(new CancellationSignal(), getMainExecutor(), new BiometricPrompt.AuthenticationCallback() {
                            @Override public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult r) { authDone(true); }
                            @Override public void onAuthenticationError(int c, CharSequence m) { authDone(false); }
                        });
            } else {
                Intent i = ((KeyguardManager) getSystemService(KEYGUARD_SERVICE)).createConfirmDeviceCredentialIntent("حساب خانه", "برای باز کردن برنامه تأیید کنید");
                if (i == null) authDone(false); else startActivityForResult(i, AUTH);
            }
        } catch (Exception e) {
            authDone(false);
        }
    }

    @Override
    protected void onActivityResult(int req, int res, Intent d) {
        super.onActivityResult(req, res, d);
        if (req == AUTH) authDone(res == RESULT_OK);
    }

    ClipboardManager clip() { return (ClipboardManager) getSystemService(CLIPBOARD_SERVICE); }

    class Bridge {
        @JavascriptInterface
        public void copy(String t) {
            runOnUiThread(() -> clip().setPrimaryClip(ClipData.newPlainText("text", t == null ? "" : t)));
        }

        @JavascriptInterface
        public String paste() {
            FutureTask<String> f = new FutureTask<>(() -> {
                ClipData c = clip().getPrimaryClip();
                return c == null || c.getItemCount() == 0 ? "" : String.valueOf(c.getItemAt(0).coerceToText(MainActivity.this));
            });
            runOnUiThread(f);
            try { return f.get(3, TimeUnit.SECONDS); } catch (Exception e) { return ""; }
        }

        /** رنگ نوار بالا و پایین گوشی با رنگ برنامه یکی شود. */
        @JavascriptInterface
        public void bar(String c) {
            if (c == null || !c.matches("#[0-9a-fA-F]{6}")) return;
            runOnUiThread(() -> { getWindow().setStatusBarColor(Color.parseColor(c)); getWindow().setNavigationBarColor(Color.parseColor(c)); });
        }

        /** فایل تقویم یادآورها را به برنامه‌ی تقویم گوشی می‌دهد. */
        @JavascriptInterface
        public void calendar(String ics) {
            runOnUiThread(() -> {
                try (java.io.FileOutputStream o = openFileOutput(IcsProvider.FILE, MODE_PRIVATE)) {
                    o.write(ics.getBytes("UTF-8"));
                } catch (Exception e) { return; }
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(IcsProvider.URI, "text/calendar").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
                } catch (Exception e) {
                    android.widget.Toast.makeText(MainActivity.this, "برنامه‌ی تقویمی که فایل را باز کند پیدا نشد", android.widget.Toast.LENGTH_LONG).show();
                }
            });
        }

        @JavascriptInterface
        public boolean canAuth() {
            return ((KeyguardManager) getSystemService(KEYGUARD_SERVICE)).isDeviceSecure();
        }

        /** چهره، اثر انگشت یا رمز خود گوشی؛ نتیجه به window.androidAuth می‌رود. */
        @JavascriptInterface
        public void auth() {
            runOnUiThread(MainActivity.this::askAuth);
        }

        @JavascriptInterface
        public void share(String t) {
            runOnUiThread(() -> {
                try { startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, t), "ارسال")); } catch (Exception ignored) {}
            });
        }
    }
}
