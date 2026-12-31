package in.samvaad.rcstudio.preview;

import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.os.Build;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import javax.net.ssl.HttpsURLConnection;
import org.json.JSONObject;

/**
 * Downloads the APK named in version.json and hands it to Android's installer.
 * Android itself refuses an APK that is not signed with the installed app's key.
 */
class Updater {
    static final String SITE = "https://racxyz.github.io/Samvaad-Studio/";
    private static final int MAX_BYTES = 60 * 1024 * 1024;

    /** idle, downloading:percent, installing, cancelled or failed:reason. Polled by updates.js. */
    static volatile String state = "idle";

    private final Context app;

    Updater(Context context) {
        app = context.getApplicationContext();
    }

    long installedCode() {
        try {
            return app.getPackageManager().getPackageInfo(app.getPackageName(), 0).getLongVersionCode();
        } catch (PackageManager.NameNotFoundException impossible) {
            return Long.MAX_VALUE;
        }
    }

    void start() {
        synchronized (Updater.class) {
            if (state.startsWith("downloading") || state.equals("installing")) return;
            state = "downloading:0";
        }
        new Thread(() -> {
            try {
                run();
            } catch (Exception e) {
                state = "failed:" + e.getClass().getSimpleName();
            }
        }, "update").start();
    }

    private void run() throws Exception {
        String json = new String(download(new URL(SITE + "version.json"), 0), StandardCharsets.UTF_8);
        JSONObject release = new JSONObject(json).getJSONObject("android");
        if (release.getLong("code") <= installedCode()) throw new IOException("Already installed");
        URL url = new URL(new URL(SITE), release.getString("url"));
        if (!url.toString().startsWith(SITE)) throw new IOException("Unexpected address");

        byte[] apk = download(url, release.getInt("size"));
        StringBuilder hash = new StringBuilder();
        for (byte b : MessageDigest.getInstance("SHA-256").digest(apk)) hash.append(String.format("%02x", b));
        if (!hash.toString().equals(release.getString("sha256"))) throw new IOException("Checksum mismatch");
        state = "installing";
        install(apk);
    }

    private byte[] download(URL url, int size) throws IOException {
        HttpsURLConnection connection = (HttpsURLConnection) url.openConnection();
        connection.setConnectTimeout(15000);
        connection.setReadTimeout(20000);
        connection.setUseCaches(false);
        try (InputStream in = connection.getInputStream()) {
            if (connection.getResponseCode() != 200) throw new IOException("HTTP " + connection.getResponseCode());
            ByteArrayOutputStream data = new ByteArrayOutputStream();
            byte[] buffer = new byte[32768];
            for (int n; (n = in.read(buffer)) > 0; ) {
                data.write(buffer, 0, n);
                if (data.size() > MAX_BYTES) throw new IOException("Too large");
                if (size > 0) state = "downloading:" + Math.min(100, 100L * data.size() / size);
            }
            return data.toByteArray();
        } finally {
            connection.disconnect();
        }
    }

    private void install(byte[] apk) throws IOException {
        PackageInstaller installer = app.getPackageManager().getPackageInstaller();
        PackageInstaller.SessionParams params =
                new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        params.setAppPackageName(app.getPackageName());
        params.setSize(apk.length);
        // Android 12 and later can update an app that updates itself without a second question.
        if (Build.VERSION.SDK_INT >= 31)
            params.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
        int id = installer.createSession(params);
        try (PackageInstaller.Session session = installer.openSession(id)) {
            try (OutputStream out = session.openWrite("app.apk", 0, apk.length)) {
                out.write(apk);
                session.fsync(out);
            }
            int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
            session.commit(PendingIntent.getBroadcast(app, id, new Intent(app, Result.class), flags).getIntentSender());
        }
    }

    /** Hears from the installer. Not exported, so only the system can reach it through our PendingIntent. */
    public static class Result extends BroadcastReceiver {
        @Override
        public void onReceive(Context context, Intent intent) {
            int status = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
            if (status == PackageInstaller.STATUS_PENDING_USER_ACTION) {
                Intent confirm = intent.getParcelableExtra(Intent.EXTRA_INTENT);
                if (confirm != null) context.startActivity(confirm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
            } else if (status == PackageInstaller.STATUS_FAILURE_ABORTED) state = "cancelled";
            else if (status != PackageInstaller.STATUS_SUCCESS) state = "failed:" + status;
        }
    }
}
