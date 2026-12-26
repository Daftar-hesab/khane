package ir.hesab.khane;

import android.Manifest;
import android.app.Activity;
import android.app.KeyguardManager;
import android.app.NotificationManager;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.graphics.Color;
import android.hardware.biometrics.BiometricManager;
import android.hardware.biometrics.BiometricPrompt;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.provider.Settings;
import android.provider.Telephony;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.concurrent.FutureTask;
import java.util.concurrent.TimeUnit;

/** پوسته‌ی اندروید: خود برنامه از سایت باز می‌شود و بعد از بار اول بدون اینترنت هم کار می‌کند. */
public class MainActivity extends Activity {
    static final String HOST = "daftar-hesab.github.io", PATH = "/khane/", APP = "https://" + HOST + PATH;
    static final String OFFLINE = "<!doctype html><html lang=fa dir=rtl><meta name=viewport content='width=device-width'>"
            + "<body style='margin:0;height:100vh;display:grid;place-content:center;gap:20px;text-align:center;padding:24px;box-sizing:border-box;background:#2456e0;color:#fff;font:18px/1.8 sans-serif'>"
            + "<div>برنامه باز نشد.<br>اینترنت را وصل کنید و دوباره بزنید.</div>"
            + "<a href='" + APP + "' style='background:#fff;color:#14171f;padding:12px;border-radius:16px;text-decoration:none;font-weight:bold'>دوباره امتحان کن</a>";
    static final int AUTH = 7, SMS = 8, SAVE = 9, PICK = 10;
    static final String BACKUP = "backup.tmp";
    static final int MAX = 30000000;
    static volatile MainActivity visible;
    volatile boolean smsTap;
    static long lastGone;
    WebView web;

    static boolean ours(Uri u) {
        return "https".equals(u.getScheme()) && HOST.equals(u.getHost()) && u.getPath() != null && u.getPath().startsWith(PATH);
    }

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        if (b == null) tapped(getIntent());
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

    @Override protected void onPause() { super.onPause(); visible = null; web.onPause(); }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
        visible = this;
        ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).cancel(SmsReceiver.ID);
        smsNew();
    }

    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); tapped(i); }
    void tapped(Intent i) { if (i != null && i.getBooleanExtra("sms", false) && (i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) == 0) smsTap = true; }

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
        Uri u = res == RESULT_OK && d != null ? d.getData() : null;
        if (req == SAVE) new Thread(() -> {
            boolean ok = u != null && saveTo(u);
            deleteFile(BACKUP);
            js("window.androidSaved&&androidSaved(" + ok + "," + (u == null) + ")");
        }).start();
        if (req == PICK && u != null) new Thread(() -> js("window.androidPicked&&androidPicked('" + readFrom(u) + "')")).start();
    }

    /* ---------- فایل پشتیبان: جای ذخیره و فایل بازیابی را خود کاربر انتخاب می‌کند، پس مجوز حافظه لازم نیست ---------- */
    void js(String code) { runOnUiThread(() -> { if (!isDestroyed()) web.evaluateJavascript(code, null); }); }

    static void pump(java.io.InputStream i, java.io.OutputStream o) throws java.io.IOException {
        byte[] b = new byte[16384];
        int n, all = 0;
        while ((n = i.read(b)) > 0) { if ((all += n) > MAX) throw new java.io.IOException("big"); o.write(b, 0, n); }
    }

    boolean saveTo(Uri u) {
        try (java.io.InputStream i = openFileInput(BACKUP); java.io.OutputStream o = getContentResolver().openOutputStream(u, "w")) {
            pump(i, o);
            o.flush();
            return true;
        } catch (Exception e) { return false; }
    }

    /** فایل خوانده‌نشدنی متن خالی می‌دهد و صفحه خطا نشان می‌دهد. */
    String readFrom(Uri u) {
        java.io.ByteArrayOutputStream o = new java.io.ByteArrayOutputStream();
        try (java.io.InputStream i = getContentResolver().openInputStream(u)) { pump(i, o); } catch (Exception | OutOfMemoryError e) { return ""; }
        return android.util.Base64.encodeToString(o.toByteArray(), android.util.Base64.NO_WRAP);
    }

    /* ---------- پیامک بانک ---------- */
    static boolean smsOn(Context c) { return c.getSharedPreferences("app", MODE_PRIVATE).getBoolean("sms", false); }
    boolean smsAllowed() {
        return checkSelfPermission(Manifest.permission.READ_SMS) == PackageManager.PERMISSION_GRANTED
                && checkSelfPermission(Manifest.permission.RECEIVE_SMS) == PackageManager.PERMISSION_GRANTED;
    }
    void smsNew() { web.evaluateJavascript("window.androidSmsNew&&androidSmsNew()", null); }
    /** برنامه‌ی پیامک گوشی چند لحظه بعد از رسیدن، پیامک را در صندوق می‌گذارد. */
    void smsArrived() { for (int ms : new int[]{1500, 6000}) web.postDelayed(() -> { if (visible == this) smsNew(); }, ms); }

    @Override
    public void onRequestPermissionsResult(int req, String[] p, int[] g) {
        super.onRequestPermissionsResult(req, p, g);
        if (req == SMS) web.evaluateJavascript("window.androidSms&&androidSms(" + smsAllowed() + ")", null);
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

        /** فایل اکسل را برای ذخیره یا فرستادن به برنامه‌ی دیگر می‌دهد. */
        @JavascriptInterface
        public void file(String b64) {
            byte[] data;
            try { data = android.util.Base64.decode(b64, android.util.Base64.DEFAULT); } catch (Exception e) { return; }
            runOnUiThread(() -> {
                try (java.io.FileOutputStream o = openFileOutput(IcsProvider.XLS, MODE_PRIVATE)) { o.write(data); } catch (Exception e) { return; }
                Intent i = new Intent(Intent.ACTION_SEND).setType(IcsProvider.XLS_TYPE).putExtra(Intent.EXTRA_STREAM, IcsProvider.XLS_URI).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                i.setClipData(ClipData.newRawUri("", IcsProvider.XLS_URI));
                try { startActivity(Intent.createChooser(i, "فایل اکسل")); } catch (Exception ignored) {}
            });
        }

        /** پشتیبان را جایی که کاربر انتخاب کند ذخیره می‌کند؛ نتیجه به window.androidSaved می‌رود. */
        @JavascriptInterface
        public void save(String name, String b64) {
            if (name == null || !name.matches("[\\w-]{1,60}\\.hesab")) return;
            try (java.io.FileOutputStream o = openFileOutput(BACKUP, MODE_PRIVATE)) { o.write(android.util.Base64.decode(b64, android.util.Base64.DEFAULT)); }
            catch (Exception e) { js("window.androidSaved&&androidSaved(false,false)"); return; }
            open(new Intent(Intent.ACTION_CREATE_DOCUMENT).putExtra(Intent.EXTRA_TITLE, name), SAVE);
        }

        /** انتخاب فایل پشتیبان؛ محتوا به window.androidPicked می‌رود. */
        @JavascriptInterface
        public void pick() { open(new Intent(Intent.ACTION_OPEN_DOCUMENT), PICK); }

        private void open(Intent i, int req) {
            runOnUiThread(() -> {
                try { startActivityForResult(i.addCategory(Intent.CATEGORY_OPENABLE).setType(req == SAVE ? "application/octet-stream" : "*/*"), req); }
                catch (Exception e) { android.widget.Toast.makeText(MainActivity.this, "برنامه‌ی «فایل‌ها» در این گوشی پیدا نشد", android.widget.Toast.LENGTH_LONG).show(); }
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
        public boolean smsOk() { return smsAllowed(); }

        /** نتیجه به window.androidSms می‌رود. */
        @JavascriptInterface
        public void smsAsk() {
            runOnUiThread(() -> requestPermissions(Build.VERSION.SDK_INT >= 33
                    ? new String[]{Manifest.permission.READ_SMS, Manifest.permission.RECEIVE_SMS, Manifest.permission.POST_NOTIFICATIONS}
                    : new String[]{Manifest.permission.READ_SMS, Manifest.permission.RECEIVE_SMS}, SMS));
        }

        @JavascriptInterface
        public void smsSet(boolean on) { getSharedPreferences("app", MODE_PRIVATE).edit().putBoolean("sms", on).apply(); }

        /** برنامه با زدن روی اعلان باز شده؟ فقط یک بار بله می‌گوید. */
        @JavascriptInterface
        public boolean smsTapped() { boolean t = smsTap; smsTap = false; return t; }

        /** فقط پیامک‌های بانک، از زمان داده‌شده به بعد. پیامک شخصی و رمز پویا هرگز به صفحه نمی‌رسد. */
        @JavascriptInterface
        public String smsRead(String since) {
            JSONArray out = new JSONArray();
            if (!smsOn(MainActivity.this) || !smsAllowed()) return "[]";
            try (Cursor c = getContentResolver().query(Telephony.Sms.Inbox.CONTENT_URI, new String[]{"address", "body", "date"},
                    "date>?", new String[]{String.valueOf(Long.parseLong(since))}, "date ASC")) {
                while (c != null && c.moveToNext() && out.length() < 200) {
                    int k = BankSms.check(c.getString(0), c.getString(1));
                    if (k != BankSms.NO) out.put(new JSONObject().put("s", c.getString(0)).put("b", c.getString(1)).put("t", c.getLong(2)).put("k", k == BankSms.BANK));
                }
            } catch (Exception e) { return "[]"; }
            return out.toString();
        }

        @JavascriptInterface
        public void appSettings() {
            runOnUiThread(() -> {
                try { startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()))); } catch (Exception ignored) {}
            });
        }

        @JavascriptInterface
        public void share(String t) {
            runOnUiThread(() -> {
                try { startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, t), "ارسال")); } catch (Exception ignored) {}
            });
        }
    }
}
