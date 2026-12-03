package com.organiza.app;

import android.content.Context;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.Manifest;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Environment;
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
    // Rutas: "@app/..." = carpeta privada de la app; cualquier otra = almacenamiento del teléfono.
    boolean storageOk() {
        if (Build.VERSION.SDK_INT >= 30) return Environment.isExternalStorageManager();
        return act.checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) == PackageManager.PERMISSION_GRANTED
                || Build.VERSION.SDK_INT < 23;
    }

    File baseFor(String rel) {
        if (rel != null && (rel.equals("@app") || rel.startsWith("@app/"))) return root;
        return Environment.getExternalStorageDirectory();
    }

    File resolve(String rel) throws Exception {
        if (rel == null) rel = "";
        File base = baseFor(rel);
        if (base == root) rel = rel.length() > 4 ? rel.substring(5) : "";
        else if (!storageOk()) throw new SecurityException("Sin permiso");
        File f = new File(base, rel).getCanonicalFile();
        String r = base.getCanonicalPath();
        if (!f.getPath().equals(r) && !f.getPath().startsWith(r + File.separator))
            throw new SecurityException("Ruta fuera de la carpeta");
        return f;
    }

    boolean isBase(File f) throws Exception {
        return f.equals(root.getCanonicalFile()) || f.equals(Environment.getExternalStorageDirectory().getCanonicalFile());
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
        try {
            File f = resolve(rel);
            if (f.length() > 3 * 1024 * 1024) return null;
            return readAll(new FileInputStream(f));
        } catch (Exception e) { return null; }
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
            if (isBase(f) || !d.isDirectory()) return false;
            if (d.getPath().equals(f.getPath()) || d.getPath().startsWith(f.getPath() + File.separator)) return false;
            File t = new File(d, f.getName());
            if (t.exists()) return false;
            if (f.renameTo(t)) return true;
            copyRec(f, t);           // entre volúmenes distintos
            return deleteRec(f);
        } catch (Exception e) { return false; }
    }

    @JavascriptInterface
    public boolean copy(String rel, String destRel) {
        try {
            File f = resolve(rel);
            File t = resolve(destRel);
            if (t.exists() || isBase(f)) return false;
            copyRec(f, t);
            return true;
        } catch (Exception e) { return false; }
    }

    @JavascriptInterface
    public boolean remove(String rel) {
        try {
            File f = resolve(rel);
            if (isBase(f)) return false;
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

    /** Abre el selector del sistema para elegir un archivo de texto y lo entrega a JS (restaurar respaldo). */
    @JavascriptInterface
    public void pickText() {
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType("*/*");
        act.runOnUiThread(() -> act.startActivityForResult(i, MainActivity.REQ_RESTORE));
    }

    void finishPickText(Uri uri) {
        String out = null;
        try {
            if (uri != null) {
                InputStream in = act.getContentResolver().openInputStream(uri);
                out = readAll(in);
                if (out.length() > 20 * 1024 * 1024) out = null;
            }
        } catch (Exception ignored) { }
        act.js("window.onPickedText && window.onPickedText(" + (out == null ? "null" : JSONObject.quote(out)) + ")");
    }

    @JavascriptInterface
    public void exportFile(String rel) {
        try {
            File f = resolve(rel);
            pendingExportPath = rel;
            Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
            i.addCategory(Intent.CATEGORY_OPENABLE);
            i.setType(FilesProvider.mime(f.getName()));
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
            act.js("window.toast && window.toast(window.t ? t('exported') : 'OK')");
        } catch (Exception e) {
            act.js("window.toast && window.toast(window.t ? t('exportFail') : 'Error')");
        }
    }

    // ---------- almacenamiento / sistema ----------
    @JavascriptInterface public boolean storageGranted() { return storageOk(); }
    @JavascriptInterface public void requestStorage() { act.requestStorage(); }
    @JavascriptInterface public void requestNotifications() { act.requestNotif(); }
    @JavascriptInterface public boolean notificationsGranted() {
        return Build.VERSION.SDK_INT < 33 || act.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
    }
    @JavascriptInterface public boolean isSystemDark() { return act.isSystemDark(); }
    @JavascriptInterface public String systemLang() { return java.util.Locale.getDefault().getLanguage(); }
    @JavascriptInterface public void setBars(String hex, boolean dark) {
        try { act.setBars(android.graphics.Color.parseColor(hex), dark); } catch (Exception ignored) { }
    }

    /** URL file:// para mostrar miniaturas de imágenes */
    @JavascriptInterface
    public String fileUrl(String rel) {
        return "https://" + MainActivity.HOST + "/files/" + Uri.encode(rel == null ? "" : rel, "/@");
    }

    @JavascriptInterface
    public boolean openExternal(String rel) {
        try {
            File f = resolve(rel);
            Intent i = new Intent(Intent.ACTION_VIEW);
            i.setDataAndType(FilesProvider.uriFor(act, f), FilesProvider.mime(f.getName()));
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            act.runOnUiThread(() -> {
                try { act.startActivity(Intent.createChooser(i, f.getName())); }
                catch (Exception e) { act.js("window.toast && window.toast(window.t ? t('noApp') : 'No app')"); }
            });
            return true;
        } catch (Exception e) { return false; }
    }

    @JavascriptInterface
    public void shareFile(String rel) {
        try {
            File f = resolve(rel);
            Intent i = new Intent(Intent.ACTION_SEND);
            i.setType(FilesProvider.mime(f.getName()));
            i.putExtra(Intent.EXTRA_STREAM, FilesProvider.uriFor(act, f));
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            act.runOnUiThread(() -> act.startActivity(Intent.createChooser(i, f.getName())));
        } catch (Exception ignored) { }
    }

    // ---------- anuncios, privacidad y app ----------
    @JavascriptInterface public void startAds() { act.startAds(); }
    @JavascriptInterface public void setAdsVisible(boolean v) { act.setAdsWanted(v); }
    @JavascriptInterface public boolean privacyOptionsRequired() { return act.privacyOptionsRequired(); }
    @JavascriptInterface public void showPrivacyOptions() { act.showPrivacyOptions(); }
    @JavascriptInterface public String appVersion() { return BuildConfig.VERSION_NAME + " (" + BuildConfig.VERSION_CODE + ")"; }
    @JavascriptInterface public String packageName() { return act.getPackageName(); }
    @JavascriptInterface public void openUrl(String url) {
        if (url == null) return;
        String u = url.toLowerCase();
        if (u.startsWith("https://") || u.startsWith("mailto:") || u.startsWith("market://")) act.openExternal(url);
    }
    @JavascriptInterface public void haptic() {
        act.runOnUiThread(() -> act.web.performHapticFeedback(android.view.HapticFeedbackConstants.KEYBOARD_TAP));
    }
    @JavascriptInterface public boolean exactAlarmsAllowed() {
        if (Build.VERSION.SDK_INT < 31) return true;
        android.app.AlarmManager am = (android.app.AlarmManager) act.getSystemService(Context.ALARM_SERVICE);
        return am.canScheduleExactAlarms();
    }
    @JavascriptInterface public void requestExactAlarms() { act.requestExactAlarms(); }

    /** Borra TODOS los datos de la app (tareas, ideas, perfil, carpeta privada). No toca los archivos del teléfono. */
    @JavascriptInterface
    public void wipeAll() {
        Reminders.sync(act, "[]");
        Reminders.cancel(act, 777);
        deleteRec(dataDir);
        File[] k = root.listFiles();
        if (k != null) for (File c : k) deleteRec(c);
        dataDir.mkdirs();
        root.mkdirs();
        act.runOnUiThread(() -> {
            android.webkit.WebStorage.getInstance().deleteAllData();
            act.reload();
        });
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
