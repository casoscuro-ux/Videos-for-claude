package com.organiza.app;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import android.webkit.MimeTypeMap;

import java.io.File;
import java.io.FileNotFoundException;

/** Proveedor mínimo para abrir archivos con otras apps (sin androidx). */
public class FilesProvider extends ContentProvider {
    static final String AUTH = "com.organiza.app.files";

    static Uri uriFor(File f) {
        return new Uri.Builder().scheme("content").authority(AUTH).path(f.getAbsolutePath()).build();
    }

    static String mime(String name) {
        int dot = name.lastIndexOf('.');
        String ext = dot >= 0 ? name.substring(dot + 1).toLowerCase() : "";
        String m = MimeTypeMap.getSingleton().getMimeTypeFromExtension(ext);
        if (m == null) {
            if (ext.equals("md") || ext.equals("log") || ext.equals("csv")) m = "text/plain";
            else m = "application/octet-stream";
        }
        return m;
    }

    File fileOf(Uri uri) throws FileNotFoundException {
        try {
            File f = new File(uri.getPath()).getCanonicalFile();
            String p = f.getPath();
            String ext = android.os.Environment.getExternalStorageDirectory().getCanonicalPath();
            String own = getContext().getFilesDir().getCanonicalPath();
            if (p.startsWith(ext + "/") || p.startsWith(own + "/")) return f;
        } catch (Exception ignored) { }
        throw new FileNotFoundException();
    }

    @Override public boolean onCreate() { return true; }

    @Override
    public ParcelFileDescriptor openFile(Uri uri, String mode) throws FileNotFoundException {
        int m = mode.contains("w") ? ParcelFileDescriptor.MODE_READ_WRITE : ParcelFileDescriptor.MODE_READ_ONLY;
        return ParcelFileDescriptor.open(fileOf(uri), m);
    }

    @Override
    public Cursor query(Uri uri, String[] proj, String sel, String[] args, String sort) {
        try {
            File f = fileOf(uri);
            MatrixCursor c = new MatrixCursor(new String[]{OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE});
            c.addRow(new Object[]{f.getName(), f.length()});
            return c;
        } catch (Exception e) { return null; }
    }

    @Override public String getType(Uri uri) { return mime(uri.getLastPathSegment() == null ? "" : uri.getLastPathSegment()); }
    @Override public Uri insert(Uri uri, ContentValues v) { return null; }
    @Override public int delete(Uri uri, String s, String[] a) { return 0; }
    @Override public int update(Uri uri, ContentValues v, String s, String[] a) { return 0; }
}
