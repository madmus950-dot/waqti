package com.waqti.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.HashSet;
import java.util.Iterator;
import java.util.List;
import java.util.Set;

/**
 * مخزن المنبهات وجدولتها عبر AlarmManager.
 * كل منبه له مفتاح نصي (مثل t:abc أو sys:plan) ورقم ثابت يُستخدم لـ PendingIntent والإشعار.
 * المفاتيح المنتهية بـ #s (الغفوة والتجربة) يديرها الجانب الأصلي فقط ولا تلغيها المزامنة.
 */
final class AlarmStore {
    private static final String PREFS = "waqti_alarms";
    private static final String K_ALARMS = "alarms";
    private static final String K_IDS = "ids";
    private static final String K_NEXT = "next_id";
    private static final String K_SNOOZE = "snooze";
    private static final String K_ACTIONS = "actions";
    static final String NATIVE_SUFFIX = "#s";

    private AlarmStore() { }

    private static SharedPreferences prefs(Context c) {
        return c.getApplicationContext().getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }

    static synchronized JSONObject all(Context c) {
        try {
            return new JSONObject(prefs(c).getString(K_ALARMS, "{}"));
        } catch (JSONException e) {
            return new JSONObject();
        }
    }

    private static synchronized void saveAll(Context c, JSONObject o) {
        prefs(c).edit().putString(K_ALARMS, o.toString()).commit();
    }

    static String baseKey(String key) {
        return key != null && key.endsWith(NATIVE_SUFFIX) ? key.substring(0, key.length() - NATIVE_SUFFIX.length()) : key;
    }

    /** رقم ثابت لكل مفتاح. */
    static synchronized int idFor(Context c, String key) {
        SharedPreferences p = prefs(c);
        JSONObject ids;
        try {
            ids = new JSONObject(p.getString(K_IDS, "{}"));
        } catch (JSONException e) {
            ids = new JSONObject();
        }
        if (ids.has(key)) return ids.optInt(key, 1000);
        int next = p.getInt(K_NEXT, 1000);
        try {
            ids.put(key, next);
        } catch (JSONException ignored) { }
        p.edit().putString(K_IDS, ids.toString()).putInt(K_NEXT, next + 1).commit();
        return next;
    }

    static int snoozeMinutes(Context c) {
        return Math.max(1, prefs(c).getInt(K_SNOOZE, 10));
    }

    static boolean canExact(Context c) {
        if (Build.VERSION.SDK_INT >= 31) {
            AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
            return am != null && am.canScheduleExactAlarms();
        }
        return true;
    }

    private static PendingIntent firePI(Context c, String key, int id) {
        Intent i = new Intent(c, AlarmReceiver.class)
                .setAction(AlarmReceiver.ACTION_FIRE)
                .setData(Uri.parse("waqti://alarm/" + id))
                .putExtra("key", key);
        return PendingIntent.getBroadcast(c, id, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** يضبط منبهاً واحداً. يعيد true إذا ضُبط بدقة. */
    static boolean schedule(Context c, String key, JSONObject a) {
        long at = a.optLong("at", 0);
        if (at <= System.currentTimeMillis()) return false;
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return false;
        int id = idFor(c, baseKey(key)) * 2 + (key.endsWith(NATIVE_SUFFIX) ? 1 : 0);
        PendingIntent fire = firePI(c, key, id);
        boolean alarmMode = "alarm".equals(a.optString("mode", "alarm"));
        try {
            if (canExact(c)) {
                if (alarmMode) {
                    Intent show = new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
                    PendingIntent showPI = PendingIntent.getActivity(c, id, show, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
                    am.setAlarmClock(new AlarmManager.AlarmClockInfo(at, showPI), fire);
                } else {
                    am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, fire);
                }
                return true;
            }
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, fire);
            return false;
        } catch (SecurityException se) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, fire);
            return false;
        }
    }

    static void cancel(Context c, String key) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        int id = idFor(c, baseKey(key)) * 2 + (key.endsWith(NATIVE_SUFFIX) ? 1 : 0);
        am.cancel(firePI(c, key, id));
    }

    /** المزامنة الكاملة: الواجهة ترسل القائمة المطلوبة كاملة، ونحن نلغي ما سواها. */
    static synchronized String sync(Context c, String payload) {
        JSONObject res = new JSONObject();
        try {
            JSONObject p = new JSONObject(payload);
            prefs(c).edit().putInt(K_SNOOZE, p.optInt("snooze", 10)).commit();
            JSONArray arr = p.optJSONArray("alarms");
            JSONObject old = all(c);
            JSONObject next = new JSONObject();
            Set<String> wanted = new HashSet<>();
            if (arr != null) {
                for (int i = 0; i < arr.length(); i++) {
                    JSONObject a = arr.getJSONObject(i);
                    String key = a.getString("key");
                    wanted.add(key);
                    next.put(key, a);
                }
            }
            long now = System.currentTimeMillis();
            List<String> oldKeys = new ArrayList<>();
            Iterator<String> it = old.keys();
            while (it.hasNext()) oldKeys.add(it.next());
            for (String k : oldKeys) {
                if (k.endsWith(NATIVE_SUFFIX)) {
                    JSONObject a = old.optJSONObject(k);
                    if (a != null && a.optLong("at") > now) next.put(k, a);
                } else if (!wanted.contains(k)) {
                    cancel(c, k);
                }
            }
            int n = 0;
            List<String> keys = new ArrayList<>();
            Iterator<String> it2 = next.keys();
            while (it2.hasNext()) keys.add(it2.next());
            for (String k : keys) {
                if (schedule(c, k, next.getJSONObject(k))) n++;
            }
            saveAll(c, next);
            res.put("ok", true);
            res.put("count", n);
            res.put("exact", canExact(c));
        } catch (Exception e) {
            try {
                res.put("ok", false);
                res.put("error", String.valueOf(e));
            } catch (JSONException ignored) { }
        }
        return res.toString();
    }

    /** يضيف منبهاً يديره الجانب الأصلي (غفوة أو تجربة). */
    static synchronized void putNative(Context c, String key, JSONObject a) {
        try {
            JSONObject o = all(c);
            o.put(key, a);
            saveAll(c, o);
        } catch (JSONException ignored) { }
        schedule(c, key, a);
    }

    /** الموعد التالي لمنبه متكرر بعد لحظة معينة، أو 0 إن لم يوجد. */
    static long nextOccurrence(JSONObject a, long after) {
        int days = a.optInt("days", 0);
        String hm = a.optString("hm", "");
        if (days == 0 || hm.indexOf(':') < 0) return 0;
        String[] p = hm.split(":");
        int h, m;
        try {
            h = Integer.parseInt(p[0].trim());
            m = Integer.parseInt(p[1].trim());
        } catch (NumberFormatException e) {
            return 0;
        }
        long lead = a.optInt("lead", 0) * 60000L;
        Calendar cal = Calendar.getInstance();
        cal.setTimeInMillis(after);
        cal.set(Calendar.HOUR_OF_DAY, h);
        cal.set(Calendar.MINUTE, m);
        cal.set(Calendar.SECOND, 0);
        cal.set(Calendar.MILLISECOND, 0);
        for (int i = 0; i < 10; i++) {
            int dow = cal.get(Calendar.DAY_OF_WEEK) - 1; // 0 = الأحد
            if ((days & (1 << dow)) != 0) {
                long t = cal.getTimeInMillis() - lead;
                if (t > after + 1000) return t;
            }
            cal.add(Calendar.DAY_OF_MONTH, 1);
        }
        return 0;
    }

    /** عند رنين المنبه: يعيد بياناته، ويعيد جدولة المتكرر أو يحذف غير المتكرر. */
    static synchronized JSONObject onFired(Context c, String key) {
        JSONObject o = all(c);
        JSONObject a = o.optJSONObject(key);
        if (a == null) return null;
        JSONObject copy;
        try {
            copy = new JSONObject(a.toString());
        } catch (JSONException e) {
            copy = a;
        }
        long now = System.currentTimeMillis();
        long nxt = key.endsWith(NATIVE_SUFFIX) ? 0 : nextOccurrence(a, Math.max(now, a.optLong("at", now)));
        try {
            if (nxt > 0) {
                a.put("at", nxt);
                o.put(key, a);
                saveAll(c, o);
                schedule(c, key, a);
            } else {
                o.remove(key);
                saveAll(c, o);
            }
        } catch (JSONException ignored) { }
        return copy;
    }

    /** بعد إعادة التشغيل أو تغيير الوقت أو منح الإذن. */
    static synchronized void rescheduleAll(Context c) {
        JSONObject o = all(c);
        long now = System.currentTimeMillis();
        List<String> keys = new ArrayList<>();
        Iterator<String> it = o.keys();
        while (it.hasNext()) keys.add(it.next());
        for (String k : keys) {
            JSONObject a = o.optJSONObject(k);
            if (a == null) {
                o.remove(k);
                continue;
            }
            long at = a.optLong("at", 0);
            if (at <= now) {
                long nxt = k.endsWith(NATIVE_SUFFIX) ? 0 : nextOccurrence(a, now);
                if (nxt <= 0) {
                    o.remove(k);
                    continue;
                }
                try {
                    a.put("at", nxt);
                    o.put(k, a);
                } catch (JSONException ignored) { }
            }
            schedule(c, k, a);
        }
        saveAll(c, o);
    }

    /* ---------- أفعال من الإشعار تُسلَّم للواجهة عند فتحها ---------- */
    static synchronized void pushAction(Context c, String type, String key, long at) {
        JSONArray arr;
        try {
            arr = new JSONArray(prefs(c).getString(K_ACTIONS, "[]"));
        } catch (JSONException e) {
            arr = new JSONArray();
        }
        try {
            JSONObject o = new JSONObject();
            o.put("type", type);
            o.put("key", baseKey(key));
            o.put("at", at);
            o.put("time", System.currentTimeMillis());
            arr.put(o);
        } catch (JSONException ignored) { }
        prefs(c).edit().putString(K_ACTIONS, arr.toString()).commit();
    }

    static synchronized String consumeActions(Context c) {
        String s = prefs(c).getString(K_ACTIONS, "[]");
        prefs(c).edit().remove(K_ACTIONS).commit();
        return s;
    }

    /** غفوة: منبه جديد بعد عدد الدقائق المحدد في الإعدادات. */
    static void snooze(Context c, String key, String title, String body, String mode, String route, long orig) {
        try {
            JSONObject a = new JSONObject();
            String k = baseKey(key) + NATIVE_SUFFIX;
            a.put("key", k);
            a.put("at", System.currentTimeMillis() + snoozeMinutes(c) * 60000L);
            a.put("title", title == null ? "وقتي" : title);
            String b = body == null ? "" : body;
            a.put("body", b.startsWith("غفوة · ") ? b : "غفوة · " + b);
            a.put("mode", mode == null || mode.length() == 0 ? "alarm" : mode);
            a.put("route", route == null ? "home" : route);
            a.put("days", 0);
            a.put("orig", orig);
            putNative(c, k, a);
        } catch (JSONException ignored) { }
    }
}
