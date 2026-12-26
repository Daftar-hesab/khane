package ir.hesab.khane;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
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
            + "<body style='margin:0;height:100vh;display:grid;place-content:center;gap:20px;text-align:center;padding:24px;box-sizing:border-box;background:#0b4a45;color:#fff;font:18px/1.8 sans-serif'>"
            + "<div>برنامه باز نشد.<br>اینترنت را وصل کنید و دوباره بزنید.</div>"
            + "<a href='" + APP + "' style='background:#ffc145;color:#2a1c00;padding:12px;border-radius:16px;text-decoration:none;font-weight:bold'>دوباره امتحان کن</a>";
    static long lastGone;
    WebView web;

    static boolean ours(Uri u) {
        return "https".equals(u.getScheme()) && HOST.equals(u.getHost()) && u.getPath() != null && u.getPath().startsWith(PATH);
    }

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        web = new WebView(this);
        web.setBackgroundColor(0xFF0B4A45);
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

        @JavascriptInterface
        public void share(String t) {
            runOnUiThread(() -> {
                try { startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, t), "ارسال")); } catch (Exception ignored) {}
            });
        }
    }
}
