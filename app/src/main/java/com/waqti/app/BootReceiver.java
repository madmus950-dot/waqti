package com.waqti.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** يعيد ضبط كل المنبهات بعد إعادة تشغيل الهاتف أو تحديث التطبيق أو تغيير الوقت أو منح إذن المنبهات الدقيقة. */
public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent i) {
        AlarmReceiver.ensureChannels(c);
        AlarmStore.rescheduleAll(c);
    }
}
