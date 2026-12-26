package ir.hesab.khane;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.provider.Telephony;
import android.telephony.SmsMessage;

/** پیامک بانک که آمد خبر می‌دهد. متن پیامک ذخیره یا فرستاده نمی‌شود. */
public class SmsReceiver extends BroadcastReceiver {
    static final int ID = 1;
    static final String CHANNEL = "sms";

    @Override
    public void onReceive(Context c, Intent i) {
        if (!Telephony.Sms.Intents.SMS_RECEIVED_ACTION.equals(i.getAction()) || !MainActivity.smsOn(c)) return;
        SmsMessage[] parts = Telephony.Sms.Intents.getMessagesFromIntent(i);
        if (parts == null || parts.length == 0 || parts[0] == null) return;
        StringBuilder b = new StringBuilder();
        for (SmsMessage m : parts) if (m != null && m.getMessageBody() != null) b.append(m.getMessageBody());
        if (BankSms.check(parts[0].getOriginatingAddress(), b.toString()) == BankSms.NO) return;
        MainActivity a = MainActivity.visible;
        if (a != null) a.smsArrived(); else notify(c);
    }

    static void notify(Context c) {
        NotificationManager n = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            n.createNotificationChannel(new NotificationChannel(CHANNEL, "پیامک بانک", NotificationManager.IMPORTANCE_DEFAULT));
            b = new Notification.Builder(c, CHANNEL);
        } else b = new Notification.Builder(c);
        PendingIntent p = PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class).putExtra("sms", true)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        n.notify(ID, b.setSmallIcon(icon(c)).setColor(0xFF2456E0).setContentTitle("پیامک بانک رسید")
                .setContentText("برای دیدن و ثبت تراکنش بزنید").setContentIntent(p).setAutoCancel(true).build());
    }

    private static int icon(Context c) { return c.getResources().getIdentifier("ic_sms", "drawable", c.getPackageName()); }
}
