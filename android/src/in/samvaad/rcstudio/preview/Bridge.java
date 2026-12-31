package in.samvaad.rcstudio.preview;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import java.io.IOException;
import java.io.OutputStream;

/** The "Native" object that app.js and updates.js call. */
public class Bridge {
    private final Activity app;
    private final Updater updater;
    private Uri item;
    private OutputStream out;
    private long written;

    Bridge(Activity app) {
        this.app = app;
        this.updater = new Updater(app);
    }

    // Updates

    @JavascriptInterface
    public int versionCode() {
        return (int) updater.installedCode();
    }

    @JavascriptInterface
    public void update() {
        updater.start();
    }

    @JavascriptInterface
    public String updateState() {
        return Updater.state;
    }

    // Sharing

    @JavascriptInterface
    public void copy(String text) {
        app.runOnUiThread(() -> app.getSystemService(ClipboardManager.class)
                .setPrimaryClip(ClipData.newPlainText("Samvaad", text)));
    }

    @JavascriptInterface
    public void share(String text) {
        Intent send = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text);
        app.runOnUiThread(() -> app.startActivity(Intent.createChooser(send, null)));
    }

    // Export to Downloads: begin, write in pieces, finish with the expected size

    @JavascriptInterface
    public synchronized boolean begin(String name, String mime) {
        if (item != null || !name.matches("Samvaad-[0-9]+[.](webm|mp4|m4a)") || !mime.matches("(audio|video)/(webm|mp4)"))
            return false;
        try {
            ContentValues values = new ContentValues();
            values.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
            values.put(MediaStore.MediaColumns.MIME_TYPE, mime);
            values.put(MediaStore.MediaColumns.IS_PENDING, 1);
            item = app.getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
            written = 0;
            out = app.getContentResolver().openOutputStream(item);
            if (out != null) return true;
        } catch (Exception e) {
            // Falls through to cancel.
        }
        cancel();
        return false;
    }

    @JavascriptInterface
    public synchronized boolean write(String base64) {
        try {
            byte[] bytes = Base64.decode(base64, Base64.DEFAULT);
            out.write(bytes);
            written += bytes.length;
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    @JavascriptInterface
    public synchronized boolean finish(long size) {
        if (out == null || written != size || written <= 0) return false;
        try {
            out.flush();
            out.close();
            out = null;
            try (ParcelFileDescriptor file = app.getContentResolver().openFileDescriptor(item, "r")) {
                if (file == null || (file.getStatSize() >= 0 && file.getStatSize() != size)) return false;
            }
            ContentValues values = new ContentValues();
            values.put(MediaStore.MediaColumns.IS_PENDING, 0);
            if (app.getContentResolver().update(item, values, null, null) != 1) return false;
            item = null;
            return true;
        } catch (Exception e) {
            return false;
        }
    }

    @JavascriptInterface
    public synchronized void cancel() {
        try {
            if (out != null) out.close();
        } catch (IOException ignored) {
            // The unfinished file is deleted below.
        }
        try {
            if (item != null) app.getContentResolver().delete(item, null, null);
        } catch (Exception ignored) {
            // Android removes pending files later.
        }
        out = null;
        item = null;
    }
}
