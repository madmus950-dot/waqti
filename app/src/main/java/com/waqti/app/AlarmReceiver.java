package com.waqti.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.graphics.drawable.Icon;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.net.Uri;

import org.json.JSONObject;

/** يستقبل رنين المنبه وأزرار الإشعار (تم / غفوة / إيقاف). */
public class AlarmReceiver extends BroadcastReceiver {
    static final String ACTION_FIRE = "com.waqti.app.action.FIRE";
    static final String ACTION_DONE = "com.waqti.app.action.DONE";
    static final String ACTION_SNOOZE = "com.waqti.app.action.SNOOZE";
    static final String ACTION_DISMISS = "com.waqti.app.action.DISMISS";

    static final String CH_ALARM = "waqti_alarm_v1";
    static final String CH_NOTIFY = "waqti_notify_v1";

    @Override
    public void onReceive(Context c, Intent i) {
        String action = i.getAction();
        String key = i.getStringExtra("key");
        if (action == null || key == null) return;
        switch (action) {
            case ACTION_FIRE: {
                JSONObject a = AlarmStore.onFired(c, key);
                if (a != null) showNotification(c, key, a);
                break;
            }
            case ACTION_DONE:
                AlarmStore.pushAction(c, "done", key, i.getLongExtra("at", 0L));
                cancelNotification(c, key);
                break;
            case ACTION_SNOOZE:
                AlarmStore.snooze(c, key, i.getStringExtra("title"), i.getStringExtra("body"),
                        i.getStringExtra("mode"), i.getStringExtra("route"), i.getLongExtra("at", 0L));
                cancelNotification(c, key);
                break;
            case ACTION_DISMISS:
                cancelNotification(c, key);
                break;
            default:
                break;
        }
    }

    static int notificationId(Context c, String key) {
        return AlarmStore.idFor(c, AlarmStore.baseKey(key));
    }

    static void cancelNotification(Context c, String key) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm != null) nm.cancel(notificationId(c, key));
    }

    static void ensureChannels(Context c) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        if (nm.getNotificationChannel(CH_ALARM) == null) {
            NotificationChannel ch = new NotificationChannel(CH_ALARM, "منبهات المهام", NotificationManager.IMPORTANCE_HIGH);
            ch.setDescription("رنين متكرر لمواعيد المهام وجلسات التركيز حتى تضغط تم أو غفوة");
            Uri sound = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM);
            if (sound == null) sound = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE);
            AudioAttributes aa = new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                    .build();
            ch.setSound(sound, aa);
            ch.enableVibration(true);
            ch.setVibrationPattern(new long[]{0, 700, 500, 700, 500, 700});
            ch.enableLights(true);
            ch.setLightColor(0xFFE3AA3E);
            ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            nm.createNotificationChannel(ch);
        }
        if (nm.getNotificationChannel(CH_NOTIFY) == null) {
            NotificationChannel ch = new NotificationChannel(CH_NOTIFY, "تذكيرات", NotificationManager.IMPORTANCE_HIGH);
            ch.setDescription("تذكيرات هادئة: التخطيط المسائي، انطلاقة الصباح، المراجعة الأسبوعية");
            ch.enableVibration(true);
            ch.setVibrationPattern(new long[]{0, 250, 150, 250});
            ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            nm.createNotificationChannel(ch);
        }
    }

    private static PendingIntent actionPI(Context c, String act, String key, int nid, JSONObject a, int slot) {
        Intent i = new Intent(c, AlarmReceiver.class)
                .setAction(act)
                .putExtra("key", key)
                .putExtra("title", a.optString("title"))
                .putExtra("body", a.optString("body"))
                .putExtra("mode", a.optString("mode"))
                .putExtra("route", a.optString("route"))
                .putExtra("at", a.optLong("orig", a.optLong("at")));
        return PendingIntent.getBroadcast(c, nid * 4 + slot, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static Notification.Action action(Context c, int icon, String label, PendingIntent pi) {
        return new Notification.Action.Builder(Icon.createWithResource(c, icon), label, pi).build();
    }

    static void showNotification(Context c, String key, JSONObject a) {
        ensureChannels(c);
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        int nid = notificationId(c, key);
        boolean alarm = "alarm".equals(a.optString("mode", "alarm"));
        String title = a.optString("title", "وقتي");
        String body = a.optString("body", "");
        String route = a.optString("route", "home");
        long at = a.optLong("orig", a.optLong("at", System.currentTimeMillis()));
        boolean isTask = AlarmStore.baseKey(key).startsWith("t:");

        Intent open = new Intent(c, MainActivity.class)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP)
                .putExtra("route", route);
        PendingIntent contentPI = PendingIntent.getActivity(c, nid, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        Notification.Builder b = new Notification.Builder(c, alarm ? CH_ALARM : CH_NOTIFY)
                .setSmallIcon(R.drawable.ic_stat_alarm)
                .setContentTitle(title)
                .setContentText(body)
                .setStyle(new Notification.BigTextStyle().bigText(body))
                .setContentIntent(contentPI)
                .setDeleteIntent(actionPI(c, ACTION_DISMISS, key, nid, a, 3))
                .setAutoCancel(true)
                .setColor(0xFFE3AA3E)
                .setCategory(alarm ? Notification.CATEGORY_ALARM : Notification.CATEGORY_REMINDER)
                .setVisibility(Notification.VISIBILITY_PUBLIC)
                .setShowWhen(true)
                .setWhen(System.currentTimeMillis());

        if (isTask) b.addAction(action(c, R.drawable.ic_done, "تم ✓", actionPI(c, ACTION_DONE, key, nid, a, 1)));
        b.addAction(action(c, R.drawable.ic_snooze, "غفوة " + AlarmStore.snoozeMinutes(c) + " د", actionPI(c, ACTION_SNOOZE, key, nid, a, 2)));

        if (alarm) {
            b.addAction(action(c, R.drawable.ic_close, "إيقاف", actionPI(c, ACTION_DISMISS, key, nid, a, 3)));
            Intent full = new Intent(c, AlarmActivity.class)
                    .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_NO_USER_ACTION | Intent.FLAG_ACTIVITY_CLEAR_TOP)
                    .putExtra("key", key)
                    .putExtra("title", title)
                    .putExtra("body", body)
                    .putExtra("mode", a.optString("mode"))
                    .putExtra("route", route)
                    .putExtra("at", at)
                    .putExtra("task", isTask);
            PendingIntent fullPI = PendingIntent.getActivity(c, nid + 700000, full, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            b.setFullScreenIntent(fullPI, true);
            b.setTimeoutAfter(10L * 60L * 1000L);
        }

        Notification n = b.build();
        if (alarm) n.flags |= Notification.FLAG_INSISTENT;
        try {
            nm.notify(nid, n);
        } catch (SecurityException ignored) {
            // إذن الإشعارات غير ممنوح
        }
    }
}
