package com.organiza.app;

import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.VibrationEffect;
import android.os.Vibrator;
import android.provider.OpenableColumns;
import android.webkit.JavascriptInterface;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public class Bridge {
    final MainActivity act;
    final File root;
    final File dataDir;
    String pendingImportDir = "";
    String pendingExportPath = null;

    Bridge(MainActivity a) {
        act = a;
        root = new File(a.getFilesDir(), "Archivos");
        dataDir = new File(a.getFilesDir(), "data");
        root.mkdirs();
        dataDir.mkdirs();
    }

    // ---------- helpers ----------
    File resolve(String rel) throws Exception {
        if (rel == null) rel = "";
        File f = new File(root, rel).getCanonicalFile();
        String r = root.getCanonicalPath();
        if (!f.getPath().equals(r) && !f.getPath().startsWith(r + File.separator))
            throw new SecurityException("Ruta fuera de la carpeta");
        return f;
    }

    static String readAll(InputStream in) throws Exception {
        ByteArrayOutputStream bo = new ByteArrayOutputStream();
        byte[] buf = new byte[8192];
        int n;
        while ((n = in.read(buf)) > 0) bo.write(buf, 0, n);
        in.close();
        return bo.toString("UTF-8");
    }

    static void writeAll(File f, String s) throws Exception {
        FileOutputStream o = new FileOutputStream(f);
        o.write(s.getBytes(StandardCharsets.UTF_8));
        o.close();
    }

    static boolean deleteRec(File f) {
        if (f.isDirectory()) {
            File[] k = f.listFiles();
            if (k != null) for (File c : k) deleteRec(c);
        }
        return f.delete();
    }

    static void copyRec(File src, File dst) throws Exception {
        if (src.isDirectory()) {
            dst.mkdirs();
            File[] k = src.listFiles();
            if (k != null) for (File c : k) copyRec(c, new File(dst, c.getName()));
        } else {
            InputStream in = new FileInputStream(src);
            OutputStream out = new FileOutputStream(dst);
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
            in.close();
            out.close();
        }
    }

    static String validName(String n) {
        if (n == null) return null;
        n = n.trim();
        if (n.isEmpty() || n.equals(".") || n.equals("..") || n.contains("/") || n.contains("\\")) return null;
        return n;
    }

    // ---------- data (tareas, ideas, etc.) ----------
    @JavascriptInterface
    public String loadData(String key) {
        try {
            File f = new File(dataDir, key.replaceAll("[^a-zA-Z0-9_]", "") + ".json");
            if (!f.exists()) return null;
            return readAll(new FileInputStream(f));
        } catch (Exception e) { return null; }
    }

    @JavascriptInterface
    public void saveData(String key, String json) {
        try {
            File f = new File(dataDir, key.replaceAll("[^a-zA-Z0-9_]", "") + ".json");
            File tmp = new File(dataDir, f.getName() + ".tmp");
            writeAll(tmp, json);
            tmp.renameTo(f);
        } catch (Exception ignored) { }
    }

    // ---------- archivos ----------
    @JavascriptInterface
    public String list(String rel) {
        JSONArray arr = new JSONArray();
        try {
            File d = resolve(rel);
            File[] k = d.listFiles();
            if (k != null) for (File c : k) {
                JSONObject o = new JSONObject();
                o.put("name", c.getName());
                o.put("dir", c.isDirectory());
                o.put("size", c.isDirectory() ? (c.list() == null ? 0 : c.list().length) : c.length());
                o.put("modified", c.lastModified());
                arr.put(o);
            }
        } catch (Exception ignored) { }
        return arr.toString();
    }

    @JavascriptInterface
    public String read(String rel) {
        try { return readAll(new FileInputStream(resolve(rel))); } catch (Exception e) { return null; }
    }

    @JavascriptInterface
    public boolean write(String rel, String content) {
        try {
            File f = resolve(rel);
            f.getParentFile().mkdirs();
            writeAll(f, content == null ? "" : content);
            return true;
        } catch (Exception e) { return false; }
    }

    @JavascriptInterface
    public boolean exists(String rel) {
        try { return resolve(rel).exists(); } catch (Exception e) { return false; }
    }

    @JavascriptInterface
    public boolean mkdir(String rel) {
        try { File f = resolve(rel); return !f.exists() && f.mkdirs(); } catch (Exception e) { return false; }
    }

    @JavascriptInterface
    public boolean rename(String rel, String newName) {
        try {
            String n = validName(newName);
            if (n == null) return false;
            File f = resolve(rel);
            File t = new File(f.getParentFile(), n);
            if (t.exists()) return false;
            return f.renameTo(t);
        } catch (Exception e) { return false; }
    }

    @JavascriptInterface
    public boolean move(String rel, String destDir) {
        try {
            File f = resolve(rel);
            File d = resolve(destDir);
            if (f.equals(root) || !d.isDirectory()) return false;
            if (d.getPath().equals(f.getPath()) || d.getPath().startsWith(f.getPath() + File.separator)) return false;
            File t = new File(d, f.getName());
            if (t.exists()) return false;
            return f.renameTo(t);
        } catch (Exception e) { return false; }
    }

    @JavascriptInterface
    public boolean copy(String rel, String destRel) {
        try {
            File f = resolve(rel);
            File t = resolve(destRel);
            if (t.exists() || f.equals(root)) return false;
            copyRec(f, t);
            return true;
        } catch (Exception e) { return false; }
    }

    @JavascriptInterface
    public boolean remove(String rel) {
        try {
            File f = resolve(rel);
            if (f.equals(root.getCanonicalFile())) return false;
            return deleteRec(f);
        } catch (Exception e) { return false; }
    }

    @JavascriptInterface
    public void share(String title, String text) {
        Intent i = new Intent(Intent.ACTION_SEND);
        i.setType("text/plain");
        i.putExtra(Intent.EXTRA_SUBJECT, title);
        i.putExtra(Intent.EXTRA_TEXT, text);
        act.runOnUiThread(() -> act.startActivity(Intent.createChooser(i, "Compartir")));
    }

    @JavascriptInterface
    public void importFile(String destDir) {
        pendingImportDir = destDir == null ? "" : destDir;
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType("*/*");
        i.putExtra(Intent.EXTRA_MIME_TYPES, new String[]{"text/*", "application/json", "application/xml", "application/octet-stream"});
        act.runOnUiThread(() -> act.startActivityForResult(i, MainActivity.REQ_IMPORT));
    }

    void finishImport(Uri uri) {
        if (uri == null) { act.js("window.onImported && window.onImported(null)"); return; }
        try {
            String name = "importado.txt";
            Cursor c = act.getContentResolver().query(uri, null, null, null, null);
            if (c != null) {
                int idx = c.getColumnIndex(OpenableColumns.DISPLAY_NAME);
                if (c.moveToFirst() && idx >= 0) name = c.getString(idx);
                c.close();
            }
            name = validName(name);
            if (name == null) name = "importado.txt";
            File dir = resolve(pendingImportDir);
            File t = new File(dir, name);
            int k = 1;
            String base = name, ext = "";
            int dot = name.lastIndexOf('.');
            if (dot > 0) { base = name.substring(0, dot); ext = name.substring(dot); }
            while (t.exists()) t = new File(dir, base + " (" + (k++) + ")" + ext);
            InputStream in = act.getContentResolver().openInputStream(uri);
            OutputStream out = new FileOutputStream(t);
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
            in.close();
            out.close();
            act.js("window.onImported && window.onImported(" + JSONObject.quote(t.getName()) + ")");
        } catch (Exception e) {
            act.js("window.onImported && window.onImported(null)");
        }
    }

    @JavascriptInterface
    public void exportFile(String rel) {
        try {
            File f = resolve(rel);
            pendingExportPath = rel;
            Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
            i.addCategory(Intent.CATEGORY_OPENABLE);
            i.setType("text/plain");
            i.putExtra(Intent.EXTRA_TITLE, f.getName());
            act.runOnUiThread(() -> act.startActivityForResult(i, MainActivity.REQ_EXPORT));
        } catch (Exception ignored) { }
    }

    void finishExport(Uri uri) {
        if (uri == null || pendingExportPath == null) return;
        try {
            InputStream in = new FileInputStream(resolve(pendingExportPath));
            OutputStream out = act.getContentResolver().openOutputStream(uri, "wt");
            byte[] buf = new byte[8192];
            int n;
            while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
            in.close();
            out.close();
            act.js("window.toast && window.toast('Archivo exportado')");
        } catch (Exception e) {
            act.js("window.toast && window.toast('No se pudo exportar')");
        }
    }

    // ---------- extras ----------
    @JavascriptInterface
    public void vibrate(int ms) {
        try {
            Vibrator v = (Vibrator) act.getSystemService(Context.VIBRATOR_SERVICE);
            if (v == null) return;
            if (Build.VERSION.SDK_INT >= 26) v.vibrate(VibrationEffect.createOneShot(ms, VibrationEffect.DEFAULT_AMPLITUDE));
            else v.vibrate(ms);
        } catch (Exception ignored) { }
    }

    /** json: [{id:int, at:long, title:"", text:""}] — reemplaza todos los recordatorios de tareas */
    @JavascriptInterface
    public void syncReminders(String json) {
        Reminders.sync(act, json);
    }

    @JavascriptInterface
    public void scheduleOne(int id, double at, String title, String text) {
        Reminders.schedule(act, id, (long) at, title, text);
    }

    @JavascriptInterface
    public void cancelOne(int id) {
        Reminders.cancel(act, id);
    }
}
