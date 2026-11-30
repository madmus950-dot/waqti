package com.waqti.app;

import android.app.Activity;
import android.app.KeyguardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.widget.LinearLayout;
import android.widget.TextView;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;

/** شاشة المنبه الكاملة: تظهر فوق شاشة القفل مع أزرار تم / غفوة / إيقاف. */
public class AlarmActivity extends Activity {
    private Intent src;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        if (Build.VERSION.SDK_INT >= 27) {
            setShowWhenLocked(true);
            setTurnScreenOn(true);
        } else {
            getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED
                    | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
        }
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        getWindow().setStatusBarColor(0xFF0B0F14);
        getWindow().setNavigationBarColor(0xFF0B0F14);
        build(getIntent());
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        setIntent(intent);
        build(intent);
    }

    private int dp(float v) {
        return (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics());
    }

    private TextView text(String s, float sp, int color, boolean bold) {
        TextView t = new TextView(this);
        t.setText(s);
        t.setTextSize(TypedValue.COMPLEX_UNIT_SP, sp);
        t.setTextColor(color);
        t.setGravity(Gravity.CENTER);
        if (bold) t.setTypeface(Typeface.DEFAULT_BOLD);
        return t;
    }

    private TextView button(String label, int bg, int fg, View.OnClickListener l) {
        TextView b = text(label, 18, fg, true);
        GradientDrawable d = new GradientDrawable();
        d.setColor(bg);
        d.setCornerRadius(dp(18));
        b.setBackground(d);
        b.setPadding(dp(12), dp(16), dp(12), dp(16));
        b.setClickable(true);
        b.setFocusable(true);
        b.setOnClickListener(l);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT);
        lp.topMargin = dp(10);
        b.setLayoutParams(lp);
        return b;
    }

    private void build(Intent i) {
        src = i;
        String title = i.getStringExtra("title");
        String body = i.getStringExtra("body");
        boolean isTask = i.getBooleanExtra("task", false);

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER);
        root.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);
        root.setPadding(dp(28), dp(40), dp(28), dp(32));
        GradientDrawable bg = new GradientDrawable(GradientDrawable.Orientation.TOP_BOTTOM, new int[]{0xFF1A1A12, 0xFF0B0F14, 0xFF0B0F14});
        root.setBackground(bg);

        String now = new SimpleDateFormat("h:mm", new Locale("ar", "YE", "")).format(new Date());
        String nowLatin = new SimpleDateFormat("h:mm", Locale.US).format(new Date());
        TextView clock = text(nowLatin, 72, Color.WHITE, true);
        clock.setContentDescription(now);
        root.addView(clock);

        TextView brand = text("⏳  منبّه وقتي", 15, 0xFFE3AA3E, true);
        brand.setPadding(0, dp(4), 0, dp(26));
        root.addView(brand);

        TextView t = text(title == null ? "وقتي" : title, 26, Color.WHITE, true);
        t.setPadding(0, 0, 0, dp(10));
        root.addView(t);

        if (body != null && body.length() > 0) {
            TextView b = text(body, 15, 0xFF9DAAB7, false);
            b.setLineSpacing(0, 1.3f);
            b.setPadding(0, 0, 0, dp(36));
            root.addView(b);
        }

        if (isTask) {
            root.addView(button("تم ✓  أنجزتها", 0xFF3FB68B, Color.WHITE, v -> act(AlarmReceiver.ACTION_DONE)));
        }
        root.addView(button("غفوة " + AlarmStore.snoozeMinutes(this) + " دقائق", 0xFFE3AA3E, 0xFF1B1406, v -> act(AlarmReceiver.ACTION_SNOOZE)));
        root.addView(button("إيقاف", 0xFF1A232E, Color.WHITE, v -> act(AlarmReceiver.ACTION_DISMISS)));

        TextView open = text("فتح التطبيق", 14, 0xFF9DAAB7, false);
        open.setPadding(0, dp(18), 0, 0);
        open.setOnClickListener(v -> {
            act(AlarmReceiver.ACTION_DISMISS);
            Intent m = new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
            String route = src.getStringExtra("route");
            if (route != null) m.putExtra("route", route);
            if (Build.VERSION.SDK_INT >= 26) {
                KeyguardManager km = (KeyguardManager) getSystemService(Context.KEYGUARD_SERVICE);
                if (km != null) km.requestDismissKeyguard(this, null);
            }
            startActivity(m);
        });
        root.addView(open);

        setContentView(root);
    }

    private void act(String action) {
        Intent i = new Intent(this, AlarmReceiver.class)
                .setAction(action)
                .putExtra("key", src.getStringExtra("key"))
                .putExtra("title", src.getStringExtra("title"))
                .putExtra("body", src.getStringExtra("body"))
                .putExtra("mode", src.getStringExtra("mode"))
                .putExtra("route", src.getStringExtra("route"))
                .putExtra("at", src.getLongExtra("at", 0L));
        new AlarmReceiver().onReceive(getApplicationContext(), i);
        finish();
    }

    @Override
    public void onBackPressed() {
        act(AlarmReceiver.ACTION_DISMISS);
    }
}
