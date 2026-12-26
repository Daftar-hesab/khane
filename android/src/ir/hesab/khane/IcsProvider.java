package ir.hesab.khane;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;

/** فقط فایل تقویم و فایل اکسل را، فقط برای خواندن، به برنامه‌ای که کاربر انتخاب کند می‌دهد. */
public class IcsProvider extends ContentProvider {
    static final String FILE = "yadavar.ics";
    static final String XLS = "hesab-khane.xlsx", XLS_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    static final String BASE = "content://ir.hesab.khane.ics/";
    static final Uri URI = Uri.parse(BASE + FILE), XLS_URI = Uri.parse(BASE + XLS);
    static String name(Uri u) { return URI.equals(u) ? FILE : XLS_URI.equals(u) ? XLS : null; }

    @Override public boolean onCreate() { return true; }
    @Override public String getType(Uri u) { return XLS_URI.equals(u) ? XLS_TYPE : "text/calendar"; }

    @Override
    public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException {
        if (name(u) == null || !"r".equals(mode)) throw new FileNotFoundException();
        return ParcelFileDescriptor.open(new File(getContext().getFilesDir(), name(u)), ParcelFileDescriptor.MODE_READ_ONLY);
    }

    @Override
    public Cursor query(Uri u, String[] p, String s, String[] a, String o) {
        String f = name(u);
        if (f == null) return null;
        MatrixCursor c = new MatrixCursor(new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE});
        c.addRow(new Object[]{f, new File(getContext().getFilesDir(), f).length()});
        return c;
    }

    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
