package com.waqti.app;

import android.Manifest;
import android.app.Activity;
import android.app.NotificationManager;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.PowerManager;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.Settings;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.util.Arrays;
import java.util.Date;
import java.util.Locale;

/** يستضيف واجهة التطبيق (HTML/JS) ويوفر لها جسراً إلى المنبهات والتخزين وأذونات النظام. */
public class MainActivity extends Activity {
    private static final int REQ_EXPORT = 41;
    private static final int REQ_IMPORT = 42;
    private static final int REQ_NOTIF = 43;
    private static final String DATA_FILE = "waqti-data.json";

    private WebView web;
    private volatile boolean loaded = false;
    private String pendingRoute = null;
    private String pendingExport = null;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(0xFF0B0F14);
        getWindow().setNavigationBarColor(0xFF0B0F14);
        AlarmReceiver.ensureChannels(this);

        web = new WebView(this);
        web.setBackgroundColor(0xFF0B0F14);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowContentAccess(false);
        s.setAllowFileAccess(false);
        s.setTextZoom(100);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        web.addJavascriptInterface(new Bridge(), "AndroidBridge");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageFinished(WebView v, String url) {
                loaded = true;
                if (pendingRoute != null) {
                    sendEvent("route", pendingRoute);
                    pendingRoute = null;
                }
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return true; // لا تنقّل خارج التطبيق: يعمل دون إنترنت
            }
        });
        web.setWebChromeClient(new WebChromeClient());
        setContentView(web);
        handleIntent(getIntent());
        web.loadUrl("file:///android_asset/www/index.html");
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        handleIntent(intent);
    }

    private void handleIntent(Intent i) {
        if (i == null) return;
        String route = i.getStringExtra("route");
        if (route == null) return;
        i.removeExtra("route");
        if (loaded) sendEvent("route", route);
        else pendingRoute = route;
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (loaded) sendEvent("resume", null);
    }

    @Override
    public void onBackPressed() {
        if (!loaded) {
            moveTaskToBack(true);
            return;
        }
        web.evaluateJavascript("(window.handleBack && window.handleBack()) ? '1' : '0'", v -> {
            if (v == null || !v.contains("1")) moveTaskToBack(true);
        });
    }

    @Override
    protected void onDestroy() {
        if (web != null) {
            web.removeJavascriptInterface("AndroidBridge");
            web.destroy();
        }
        super.onDestroy();
    }

    private void sendEvent(String type, String route) {
        try {
            JSONObject o = new JSONObject();
            o.put("type", type);
            if (route != null) o.put("route", route);
            js("window.onNativeEvent && window.onNativeEvent(" + o.toString() + ")");
        } catch (JSONException ignored) { }
    }

    private void js(final String code) {
        runOnUiThread(() -> {
            if (web != null) web.evaluateJavascript(code, null);
        });
    }

    /* ================= التخزين ================= */
    private synchronized String readData() {
        File f = new File(getFilesDir(), DATA_FILE);
        String s = readFile(f);
        if (s != null && isJson(s)) return s;
        // الملف تالف أو غير موجود: جرّب أحدث نسخة احتياطية
        File dir = new File(getFilesDir(), "backups");
        File[] list = dir.listFiles();
        if (list != null && list.length > 0) {
            Arrays.sort(list, (a, b) -> b.getName().compareTo(a.getName()));
            for (File b : list) {
                String bs = readFile(b);
                if (bs != null && isJson(bs)) return bs;
            }
        }
        return "";
    }

    private static boolean isJson(String s) {
        try {
            new JSONObject(s);
            return true;
        } catch (JSONException e) {
            return false;
        }
    }

    private static String readFile(File f) {
        if (!f.exists()) return null;
        try (InputStream in = new FileInputStream(f)) {
            return readAll(in);
        } catch (Exception e) {
            return null;
        }
    }

    private static String readAll(InputStream in) throws java.io.IOException {
        ByteArrayOutputStream bo = new ByteArrayOutputStream();
        byte[] buf = new byte[16384];
        int n;
        while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
        return new String(bo.toByteArray(), StandardCharsets.UTF_8);
    }

    /** كتابة ذرّية: ملف مؤقت ثم إعادة تسمية، مع نسخة احتياطية يومية (آخر 7 أيام). */
    private synchronized boolean writeData(String s) {
        if (s == null || s.length() == 0) return false;
        File dir = getFilesDir();
        File tmp = new File(dir, DATA_FILE + ".tmp");
        File dst = new File(dir, DATA_FILE);
        try (FileOutputStream out = new FileOutputStream(tmp)) {
            out.write(s.getBytes(StandardCharsets.UTF_8));
            out.flush();
            out.getFD().sync();
        } catch (Exception e) {
            return false;
        }
        if (!tmp.renameTo(dst)) {
            dst.delete();
            if (!tmp.renameTo(dst)) return false;
        }
        try {
            File bdir = new File(dir, "backups");
            if (!bdir.exists()) bdir.mkdirs();
            String day = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
            File bf = new File(bdir, "data-" + day + ".json");
            try (FileOutputStream bo = new FileOutputStream(bf)) {
                bo.write(s.getBytes(StandardCharsets.UTF_8));
            }
            File[] list = bdir.listFiles();
            if (list != null && list.length > 7) {
                Arrays.sort(list, (a, b) -> a.getName().compareTo(b.getName()));
                for (int i = 0; i < list.length - 7; i++) list[i].delete();
            }
        } catch (Exception ignored) { }
        return true;
    }

    /* ================= الأذونات ================= */
    private boolean notifOk() {
        NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        return nm != null && nm.areNotificationsEnabled();
    }

    private boolean fullScreenOk() {
        if (Build.VERSION.SDK_INT >= 34) {
            NotificationManager nm = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
            return nm != null && nm.canUseFullScreenIntent();
        }
        return true;
    }

    private boolean batteryOk() {
        PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
        return pm != null && pm.isIgnoringBatteryOptimizations(getPackageName());
    }

    private void openSettings(String action, boolean withPackage) {
        try {
            Intent i = new Intent(action);
            if (withPackage) i.setData(Uri.parse("package:" + getPackageName()));
            startActivity(i);
        } catch (Exception e) {
            try {
                Intent i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName()));
                startActivity(i);
            } catch (Exception ignored) { }
        }
    }

    private void requestPerm(String which) {
        switch (which) {
            case "notif": {
                SharedPreferences p = getSharedPreferences("waqti_ui", MODE_PRIVATE);
                boolean asked = p.getBoolean("notif_asked", false);
                if (Build.VERSION.SDK_INT >= 33
                        && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED
                        && (!asked || shouldShowRequestPermissionRationale(Manifest.permission.POST_NOTIFICATIONS))) {
                    p.edit().putBoolean("notif_asked", true).apply();
                    requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQ_NOTIF);
                } else if (!notifOk()) {
                    Intent i = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, getPackageName());
                    try {
                        startActivity(i);
                    } catch (Exception e) {
                        openSettings(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, true);
                    }
                }
                break;
            }
            case "exact":
                if (Build.VERSION.SDK_INT >= 31 && !AlarmStore.canExact(this)) openSettings(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, true);
                break;
            case "fullscreen":
                if (Build.VERSION.SDK_INT >= 34 && !fullScreenOk()) openSettings(Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT, true);
                break;
            case "battery":
                if (!batteryOk()) openSettings(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, true);
                break;
            default:
                break;
        }
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] results) {
        super.onRequestPermissionsResult(code, perms, results);
        sendEvent("perm", null);
    }

    /* ================= النسخ الاحتياطي (SAF) ================= */
    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        Uri uri = data != null ? data.getData() : null;
        if (req == REQ_EXPORT) {
            boolean ok = false;
            if (res == RESULT_OK && uri != null && pendingExport != null) {
                try (OutputStream out = getContentResolver().openOutputStream(uri, "wt")) {
                    if (out != null) {
                        out.write(pendingExport.getBytes(StandardCharsets.UTF_8));
                        ok = true;
                    }
                } catch (Exception ignored) { }
            }
            pendingExport = null;
            try {
                JSONObject o = new JSONObject();
                o.put("type", "export");
                o.put("ok", ok);
                js("window.onNativeEvent && window.onNativeEvent(" + o.toString() + ")");
            } catch (JSONException ignored) { }
        } else if (req == REQ_IMPORT && res == RESULT_OK && uri != null) {
            try (InputStream in = getContentResolver().openInputStream(uri)) {
                if (in == null) return;
                String content = readAll(in);
                JSONObject o = new JSONObject();
                o.put("type", "import");
                o.put("data", content);
                js("window.onNativeEvent && window.onNativeEvent(" + o.toString() + ")");
            } catch (Exception e) {
                Toast.makeText(this, "تعذّرت قراءة الملف", Toast.LENGTH_SHORT).show();
            }
        }
    }

    /* ================= الجسر مع JavaScript ================= */
    public final class Bridge {
        @JavascriptInterface
        public String getData() {
            return readData();
        }

        @JavascriptInterface
        public boolean setData(String s) {
            return writeData(s);
        }

        @JavascriptInterface
        public String syncAlarms(String payload) {
            return AlarmStore.sync(MainActivity.this, payload);
        }

        @JavascriptInterface
        public String consumeActions() {
            return AlarmStore.consumeActions(MainActivity.this);
        }

        @JavascriptInterface
        public String getPermissions() {
            JSONObject o = new JSONObject();
            try {
                o.put("notif", notifOk());
                o.put("exact", AlarmStore.canExact(MainActivity.this));
                o.put("fullscreen", fullScreenOk());
                o.put("battery", batteryOk());
                o.put("sdk", Build.VERSION.SDK_INT);
            } catch (JSONException ignored) { }
            return o.toString();
        }

        @JavascriptInterface
        public void requestPermission(final String which) {
            runOnUiThread(() -> requestPerm(which == null ? "" : which));
        }

        @JavascriptInterface
        public void vibrate(int ms) {
            Vibrator v = (Vibrator) getSystemService(Context.VIBRATOR_SERVICE);
            if (v == null || !v.hasVibrator()) return;
            int d = Math.max(10, Math.min(ms, 1500));
            v.vibrate(VibrationEffect.createOneShot(d, VibrationEffect.DEFAULT_AMPLITUDE));
        }

        @JavascriptInterface
        public void exportData(final String json, final String name) {
            runOnUiThread(() -> {
                pendingExport = json;
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("application/json")
                        .putExtra(Intent.EXTRA_TITLE, name == null ? "waqti-backup.json" : name);
                try {
                    startActivityForResult(i, REQ_EXPORT);
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "لا يوجد مدير ملفات", Toast.LENGTH_SHORT).show();
                }
            });
        }

        @JavascriptInterface
        public void importData() {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("*/*");
                try {
                    startActivityForResult(i, REQ_IMPORT);
                } catch (Exception e) {
                    Toast.makeText(MainActivity.this, "لا يوجد مدير ملفات", Toast.LENGTH_SHORT).show();
                }
            });
        }

        @JavascriptInterface
        public void setStatusBar(final String color, final boolean light) {
            runOnUiThread(() -> {
                int c;
                try {
                    c = Color.parseColor(color);
                } catch (Exception e) {
                    c = 0xFF0B0F14;
                }
                getWindow().setStatusBarColor(c);
                getWindow().setNavigationBarColor(c);
                if (web != null) web.setBackgroundColor(c);
                View decor = getWindow().getDecorView();
                int flags = decor.getSystemUiVisibility();
                if (light) flags |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
                else flags &= ~(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
                decor.setSystemUiVisibility(flags);
            });
        }

        @JavascriptInterface
        public void testAlarm() {
            try {
                JSONObject a = new JSONObject();
                String key = "test" + AlarmStore.NATIVE_SUFFIX;
                a.put("key", key);
                a.put("at", System.currentTimeMillis() + 5000L);
                a.put("title", "تجربة المنبه ⏰");
                a.put("body", "إذا سمعت الرنين ورأيت هذه الشاشة فالمنبهات تعمل بشكل صحيح.");
                a.put("mode", "alarm");
                a.put("days", 0);
                a.put("route", "settings");
                AlarmStore.putNative(MainActivity.this, key, a);
            } catch (JSONException ignored) { }
        }

        @JavascriptInterface
        public String appVersion() {
            try {
                return getPackageManager().getPackageInfo(getPackageName(), 0).versionName;
            } catch (Exception e) {
                return "1.0";
            }
        }

        @JavascriptInterface
        public void exitApp() {
            runOnUiThread(() -> moveTaskToBack(true));
        }
    }
}
