package io.github.fobanks.wordabide;

import android.Manifest;
import android.app.Activity;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/**
 * WordAbide for Android: shows the WordAbide website (so it updates itself exactly as before) and adds what a
 * web page can't do on its own: phone voices that keep reading in the background, a playback notification,
 * pausing for calls, and saving files.
 */
public class MainActivity extends Activity {
    static final String HOME = "https://fobanks.github.io/wordabide/";
    private static MainActivity inst;
    private static final Handler main = new Handler(Looper.getMainLooper());
    private WebView web;
    /** True only while the main page is WordAbide itself; the bridge refuses everything otherwise. */
    private static volatile boolean trusted = false;

    static boolean ours(Uri u) {
        if (u == null || !"https".equals(u.getScheme()) || !"fobanks.github.io".equals(u.getHost())) return false;
        String p = u.getPath();
        return p != null && (p.equals("/wordabide") || p.startsWith("/wordabide/")) && !p.endsWith(".apk");
    }
    private ValueCallback<Uri[]> fileCb;
    private PermissionRequest micReq;

    /** Sends an event to the page: window.WordAbideNativeEvent(type, data). Safe to call from any thread. */
    static void event(String type, String data) {
        main.post(() -> {
            MainActivity a = inst;
            if (a == null || a.web == null) return;
            a.web.evaluateJavascript("window.WordAbideNativeEvent&&window.WordAbideNativeEvent(" + JSONObject.quote(type) + "," + JSONObject.quote(data) + ")", null);
        });
    }

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        inst = this;
        Speech.init(this);
        web = new WebView(this);
        web.setBackgroundColor(0xFFFFFFFF);
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setSupportMultipleWindows(false);
        s.setJavaScriptCanOpenWindowsAutomatically(true);
        s.setAllowFileAccess(false);
        s.setUserAgentString(s.getUserAgentString() + " WordAbideApp/1.4");
        // Keep the page running at full priority even when the app isn't on screen, so reading carries on.
        if (Build.VERSION.SDK_INT >= 26) web.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false);
        web.addJavascriptInterface(new Bridge(), "WordAbideNative");
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (ours(u)) return false;
                openOutside(u);
                return true;
            }
            @Override public void onPageStarted(WebView v, String url, android.graphics.Bitmap f) { trusted = ours(Uri.parse(url)); super.onPageStarted(v, url, f); }
            @Override public void doUpdateVisitedHistory(WebView v, String url, boolean reload) { trusted = ours(Uri.parse(url)); super.doUpdateVisitedHistory(v, url, reload); }
        });
        web.setWebChromeClient(new WebChromeClient() {
            /** The microphone, for recording verses in your own voice: only for WordAbide's own page, and only sound. */
            @Override public void onPermissionRequest(PermissionRequest r) {
                runOnUiThread(() -> {
                    boolean onlyAudio = r.getResources().length > 0;
                    for (String x : r.getResources()) if (!PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(x)) onlyAudio = false;
                    Uri o = r.getOrigin();
                    if (!onlyAudio || !trusted || o == null || !"https".equals(o.getScheme()) || !"fobanks.github.io".equals(o.getHost())) { r.deny(); return; }
                    if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) r.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                    else { if (micReq != null) micReq.deny(); micReq = r; requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 2); }
                });
            }
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (fileCb != null) fileCb.onReceiveValue(null);
                fileCb = cb;
                try { startActivityForResult(p.createIntent(), 7); } catch (Exception e) { fileCb = null; return false; }
                return true;
            }
        });
        if (b != null) web.restoreState(b);
        else web.loadUrl(startUrl(getIntent()));
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED)
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 1);
    }

    private String startUrl(Intent i) {
        Uri d = i != null ? i.getData() : null;
        if (ours(d)) return d.toString();
        return HOME;
    }

    @Override protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        Uri d = i.getData();
        if (d != null) web.loadUrl(startUrl(i));
    }

    @Override protected void onSaveInstanceState(Bundle b) { super.onSaveInstanceState(b); web.saveState(b); }

    // Deliberately no web.onPause(): the page must keep running in the background to move from verse to verse.

    @Override public void onBackPressed() {
        if (web.canGoBack()) web.goBack(); else moveTaskToBack(true);
    }

    @Override public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        if (code == 3) {
            if (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED) Listen.start(this);
            else event("heard-err", "perm");
            return;
        }
        if (code == 2 && micReq != null) {
            if (res.length > 0 && res[0] == PackageManager.PERMISSION_GRANTED) micReq.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
            else micReq.deny();
            micReq = null;
        } else super.onRequestPermissionsResult(code, perms, res);
    }

    @Override protected void onActivityResult(int req, int res, Intent data) {
        if (req == 7 && fileCb != null) { fileCb.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(res, data)); fileCb = null; }
        else super.onActivityResult(req, res, data);
    }

    @Override protected void onDestroy() {
        Speech.stop();
        Listen.stop();
        PlayService.hide(this);
        if (inst == this) inst = null;
        if (web != null) { web.destroy(); web = null; }
        super.onDestroy();
    }

    private void openOutside(Uri u) {
        String sc = u == null ? "" : String.valueOf(u.getScheme()).toLowerCase();
        if (!sc.equals("https") && !sc.equals("http") && !sc.equals("mailto")) return;
        try { startActivity(new Intent(Intent.ACTION_VIEW, u).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Exception ignored) { }
    }

    /** What the page can ask the app to do, as window.WordAbideNative. */
    final class Bridge {
        @JavascriptInterface public boolean available() { return true; }
        @JavascriptInterface public String version() { return "1.4"; }
        @JavascriptInterface public boolean voicesReady() { return Speech.isReady(); }
        @JavascriptInterface public String voices() { return Speech.voicesJson(); }
        @JavascriptInterface public void speak(String id, String text, String rate, String pitch, String voice) {
            if (!trusted) return;
            float r = 1f, p = 1f;
            try { r = Float.parseFloat(rate); } catch (Exception ignored) { }
            try { p = Float.parseFloat(pitch); } catch (Exception ignored) { }
            Speech.speak(id, text, r, p, voice);
        }
        @JavascriptInterface public void stopSpeech() { Speech.stop(); }
        /** Shows or removes the playback notification; while shown, the app keeps running in the background. */
        @JavascriptInterface public void playing(boolean on, String title, String sub) {
            if (!trusted) return;
            if (on) CarService.pauseExternal();
            main.post(() -> PlayService.show(MainActivity.this, title, sub, on));
        }
        /** Paused by a call or another sound: wait for it to end, then send the "focus gain" event. */
        @JavascriptInterface public void interrupted(String title) { if (!trusted) return; main.post(() -> PlayService.interrupted(MainActivity.this, title)); }
        /** What car mode (Android Auto) offers: reading plans, playlists, the promise for today. */
        @JavascriptInterface public void carData(String json) { if (!trusted) return; CarData.save(MainActivity.this, json); }
        /** Readings finished in the car since the page last asked, as [{"p":plan,"d":day}]. */
        @JavascriptInterface public String carDone() { return trusted ? CarData.takeDone(MainActivity.this) : "[]"; }
        /** Memorise: listen for a verse said aloud, with the phone's speech recognition. */
        @JavascriptInterface public void listen() {
            if (!trusted) return;
            main.post(() -> {
                if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) Listen.start(MainActivity.this);
                else requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 3);
            });
        }
        /** Done speaking: the words heard so far are checked. */
        @JavascriptInterface public void stopListen() { main.post(Listen::finish); }
        /** Removes the notification altogether (the Stop button). */
        @JavascriptInterface public void idle() { main.post(() -> PlayService.hide(MainActivity.this)); }
        /** A timer that isn't slowed down in the background, for the pauses between verses. */
        @JavascriptInterface public void later(String id, int ms) { if (!trusted) return; main.postDelayed(() -> event("later", id), Math.max(0, ms)); }
        @JavascriptInterface public void share(String text) {
            if (!trusted) return;
            main.post(() -> {
                Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text);
                startActivity(Intent.createChooser(i, "Share WordAbide"));
            });
        }
        /** Saves a file to Downloads and returns its address, or "" if it couldn't be saved. */
        @JavascriptInterface public String saveFile(String name, String mime, String content) {
            if (!trusted || name == null || content == null) return "";
            name = name.replaceAll("[^A-Za-z0-9 ._-]", "_").replaceAll("^[.]+", "");
            if (name.isEmpty()) name = "WordAbide.txt";
            if (name.length() > 80) name = name.substring(name.length() - 80);
            if (mime == null || !mime.matches("(application/json|text/calendar|text/plain)")) mime = "text/plain";
            try {
                byte[] bytes = content.getBytes(StandardCharsets.UTF_8);
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues v = new ContentValues();
                    v.put(MediaStore.Downloads.DISPLAY_NAME, name);
                    v.put(MediaStore.Downloads.MIME_TYPE, mime);
                    v.put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                    Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                    if (u == null) return "";
                    try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(bytes); }
                    return u.toString();
                } else {
                    File f = new File(getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), name);
                    try (FileOutputStream o = new FileOutputStream(f)) { o.write(bytes); }
                    return Uri.fromFile(f).toString();
                }
            } catch (Exception e) { return ""; }
        }
        @JavascriptInterface public void openFile(String uri, String mime) {
            if (!trusted || uri == null) return;
            Uri fu = Uri.parse(uri);
            boolean okUri = "content".equals(fu.getScheme()) && "media".equals(fu.getAuthority())
                    || "file".equals(fu.getScheme()) && fu.getPath() != null && fu.getPath().startsWith(String.valueOf(getExternalFilesDir(null)));
            if (!okUri) return;
            main.post(() -> {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(Uri.parse(uri), mime)
                            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK));
                } catch (Exception ignored) { }
            });
        }
        @JavascriptInterface public void openUrl(String url) { if (!trusted || url == null) return; main.post(() -> openOutside(Uri.parse(url))); }
    }
}
