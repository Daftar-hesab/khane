package ir.hesab.khane;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;

/** تشخیص پیامک بانک، بدون وابستگی به اندروید. فقط همین پیامک‌ها به صفحه‌ی برنامه می‌رسند. */
final class BankSms {
    static final int NO = 0, UNKNOWN = 1, BANK = 2;
    // فهرست فرستنده‌ها از پروژه‌ی bank-sms-ir (MIT)؛ متن مجوز در NOTICE
    private static final String[] SENDERS = {
            "Bank Mellat", "6104", "6037", "09830009417", "+98700717", "98700719", "+989830009419", "BankSaderat",
            "09999920000", "+989820000", "9820000", "6219", "09999987641", "90000258", "+9890000258", "98300087641", "com.samanpr.blu",
            "100031", "100032", "Refah Bank", "RefahBank", "B.Pasargad", "ENBank", "+98500015", "+98200050",
            "20004861", "+9820004861", "+989820004860", "ResalatBank", "PARSIANBANK", "+98300054", "+98300055", "+9850001099",
            "Day Bank", "DayBank", "+982000266", "+982000766", "TejaratBank", "SEPAH BANK", "KESHAVARZI", "POSTBANK", "+9850004940",
            "Bank Maskan", "B.QMEHRIRAN", "+989810008528", "TTBANK"};
    private static final Set<String> KNOWN = new HashSet<>();
    static { for (String s : SENDERS) KNOWN.add(key(s)); }

    private static final Pattern MOBILE = Pattern.compile("9[0-9]{9}");
    private static final Pattern BALANCE = Pattern.compile("مانده|موجود[یيى]");
    private static final Pattern MOVE = Pattern.compile("واریز|وار[يى]ز|برداشت|انتقال|خر[یيى]د");
    private static final Pattern MONEY = Pattern.compile("[0-9۰-۹٠-٩][.,٬،][0-9۰-۹٠-٩]{3}");
    // «رمز» داخل «کارمزد» هم هست؛ فقط کلمه‌ی جدا یعنی رمز پویا
    private static final Pattern OTP = Pattern.compile("(?<!\\p{L})رمز(?!\\p{L})|یک ?بار ?مصرف|[کك]د تا[یيئ]ید|(?i:\\botp\\b)");

    static String key(String s) {
        s = s.trim();
        for (int i = 0; i < s.length(); i++) if (Character.isLetter(s.charAt(i))) return s.replaceAll("\\s+", " ").toLowerCase(Locale.ROOT);
        String d = s.replaceAll("[^0-9]", "");
        if (d.length() == 14 && d.startsWith("0098")) return d.substring(4);
        if (d.length() == 12 && d.startsWith("98")) return d.substring(2);
        if (d.length() == 11 && d.startsWith("0")) return d.substring(1);
        return d;
    }

    static int check(String sender, String body) {
        if (sender == null || body == null || OTP.matcher(body).find() || !MONEY.matcher(body).find()) return NO;
        String k = key(sender);
        boolean balance = BALANCE.matcher(body).find();
        if (KNOWN.contains(k)) return balance || MOVE.matcher(body).find() ? BANK : NO;
        if (!balance) return NO;
        // شماره‌ی موبایل شخصی هیچ‌وقت پیامک بانک نیست
        return k.isEmpty() || MOBILE.matcher(k).matches() ? NO : UNKNOWN;
    }
}
