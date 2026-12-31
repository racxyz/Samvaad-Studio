package in.samvaad.rcstudio.preview;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;

/** Shows the web app bundled in assets. The origin must never change: saved recordings belong to it. */
public class Studio extends Activity {
    static final String ORIGIN = "https://appassets.androidplatform.net";
    static final String HOME = ORIGIN + "/index.html";
    private static final int ASK_MEDIA = 12, PICK_LOGO = 71;

    private WebView web;
    private Bridge bridge;
    private PermissionRequest pending;
    private ValueCallback<Uri[]> logoPicker;

    @Override
    public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        setContentView(web);
        web.setBackgroundColor(0);
        web.setOnApplyWindowInsetsListener((view, insets) -> {
            view.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                    insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets;
        });
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        web.setWebViewClient(new Pages());
        web.setWebChromeClient(new Chrome());
        bridge = new Bridge(this);
        web.addJavascriptInterface(bridge, "Native");
        web.loadUrl(HOME);
    }

    private static boolean ours(Uri uri) {
        return "https".equals(uri.getScheme()) && "appassets.androidplatform.net".equals(uri.getAuthority());
    }

    private class Pages extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (!ours(uri)) return null;
            String name = uri.getLastPathSegment();
            if (name == null) name = "index.html";
            if (name.matches("[a-z0-9.-]+")) {
                try {
                    return new WebResourceResponse(type(name), "UTF-8", getAssets().open(name));
                } catch (IOException missing) {
                    // Falls through to 404.
                }
            }
            return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", null, null);
        }

        private String type(String name) {
            if (name.endsWith(".js")) return "application/javascript";
            if (name.endsWith(".css")) return "text/css";
            if (name.endsWith(".png")) return "image/png";
            if (name.endsWith(".webmanifest")) return "application/manifest+json";
            if (name.endsWith(".txt")) return "text/plain";
            return "text/html";
        }

        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri = request.getUrl();
            if (ours(uri)) {
                String path = String.valueOf(uri.getPath());
                if (path.equals("/") || path.endsWith(".html")) return false;
                // The download page is not bundled.
                uri = Uri.parse(Updater.SITE + path.substring(1));
            }
            // Other sites open in the browser, never inside the app with its bridge.
            if ("https".equals(uri.getScheme()) && request.hasGesture()) {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri));
                } catch (ActivityNotFoundException ignored) {
                    // No browser installed.
                }
            }
            return true;
        }
    }

    private class Chrome extends WebChromeClient {
        @Override
        public void onPermissionRequest(PermissionRequest request) {
            if (pending != null || !ours(request.getOrigin())) {
                request.deny();
                return;
            }
            List<String> missing = new ArrayList<>();
            for (String resource : request.getResources()) {
                String permission;
                if (resource.equals(PermissionRequest.RESOURCE_VIDEO_CAPTURE)) permission = Manifest.permission.CAMERA;
                else if (resource.equals(PermissionRequest.RESOURCE_AUDIO_CAPTURE)) permission = Manifest.permission.RECORD_AUDIO;
                else {
                    request.deny();
                    return;
                }
                if (checkSelfPermission(permission) != PackageManager.PERMISSION_GRANTED) missing.add(permission);
            }
            if (missing.isEmpty()) request.grant(request.getResources());
            else {
                pending = request;
                requestPermissions(missing.toArray(new String[0]), ASK_MEDIA);
            }
        }

        @Override
        public void onPermissionRequestCanceled(PermissionRequest request) {
            if (pending == request) pending = null;
        }

        @Override
        public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
            if (logoPicker != null) return false;
            Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*");
            intent.putExtra(Intent.EXTRA_MIME_TYPES, new String[] {"image/png", "image/jpeg", "image/webp"});
            logoPicker = callback;
            try {
                startActivityForResult(intent, PICK_LOGO);
            } catch (ActivityNotFoundException none) {
                logoPicker = null;
                callback.onReceiveValue(null);
            }
            return true;
        }
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] names, int[] results) {
        if (code != ASK_MEDIA || pending == null) return;
        PermissionRequest request = pending;
        pending = null;
        boolean granted = results.length > 0;
        for (int result : results) granted &= result == PackageManager.PERMISSION_GRANTED;
        if (granted) request.grant(request.getResources());
        else request.deny();
    }

    @Override
    protected void onActivityResult(int code, int result, Intent data) {
        super.onActivityResult(code, result, data);
        if (code != PICK_LOGO || logoPicker == null) return;
        Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
        ValueCallback<Uri[]> callback = logoPicker;
        logoPicker = null;
        callback.onReceiveValue(uri != null && "content".equals(uri.getScheme()) ? new Uri[] {uri} : null);
    }

    @Override
    public void onBackPressed() {
        String url = web.getUrl();
        if (url != null && url.contains("guide.html") && web.canGoBack()) {
            web.goBack();
            return;
        }
        web.evaluateJavascript("window.appBack ? window.appBack() : false", handled -> {
            if (!"true".equals(handled)) finish();
        });
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        bridge.cancel();
        super.onDestroy();
    }
}
