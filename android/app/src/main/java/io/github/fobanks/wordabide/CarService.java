package io.github.fobanks.wordabide;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaDescription;
import android.media.MediaMetadata;
import android.media.MediaPlayer;
import android.media.browse.MediaBrowser.MediaItem;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.service.media.MediaBrowserService;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Car mode: WordAbide in Android Auto (and for Bluetooth controls). It offers your reading plans, playlists,
 * the promise for today and every chapter of the Bible, all read by the human narrator (Michael Armenta,
 * LibriVox, public domain). The recordings stream from archive.org; which part of a recording is which verse
 * comes from WordAbide's narrator index.
 */
public class CarService extends MediaBrowserService {
    private static final String HOME = "https://fobanks.github.io/wordabide/";
    private static final String CH = "car";
    private static CarService inst;
    private static JSONObject ix; // the narrator index
    private final Handler main = new Handler(Looper.getMainLooper());
    private final ExecutorService bg = Executors.newSingleThreadExecutor();
    private MediaSession session;
    private MediaPlayer mp;
    private AudioManager am;
    private AudioFocusRequest focus;
    private PowerManager.WakeLock wake;
    private boolean resumeOnGain;

    /** One thing to play: a reading-plan day, a playlist, a chapter. */
    static final class Item {
        String title, sub, plan; int day = -1; List<String> refs = new ArrayList<>();
        List<double[]> segs; // [section, start, end] in seconds
    }
    private List<Item> items = new ArrayList<>();
    private int ii = -1, si = 0;
    private String curUrl;
    private boolean prepared, playingNow;

    // ---------- the narrator index ----------
    private static synchronized JSONObject index(Context c) {
        if (ix != null) return ix;
        File f = new File(c.getFilesDir(), "narrator.json");
        try {
            boolean fresh = f.exists() && System.currentTimeMillis() - f.lastModified() < 3 * 86400_000L;
            if (!fresh) {
                try {
                    byte[] b = fetch(HOME + "data/narrator.json");
                    new JSONObject(new String(b, StandardCharsets.UTF_8));
                    try (FileOutputStream o = new FileOutputStream(f)) { o.write(b); }
                } catch (Exception e) { if (!f.exists()) return null; }
            }
            ix = new JSONObject(new String(Files.readAllBytes(f.toPath()), StandardCharsets.UTF_8));
        } catch (Exception e) { return null; }
        return ix;
    }

    private static byte[] fetch(String u) throws Exception {
        HttpURLConnection h = (HttpURLConnection) new URL(u).openConnection();
        h.setConnectTimeout(15000); h.setReadTimeout(30000);
        try (InputStream in = h.getInputStream(); ByteArrayOutputStream o = new ByteArrayOutputStream()) {
            byte[] buf = new byte[16384]; int n;
            while ((n = in.read(buf)) > 0) { o.write(buf, 0, n); if (o.size() > 8_000_000) throw new Exception("too big"); }
            return o.toByteArray();
        } finally { h.disconnect(); }
    }

    /** Verses of a reference such as "18.23.1-18.23.6" (book from 0, chapter and verse from 1). */
    static List<int[]> verses(JSONObject ix, String ref) {
        List<int[]> out = new ArrayList<>();
        try {
            String r = ref.replaceAll("~.*$", "");
            String[] ab = r.split("-");
            int[] s = p(ab[0]), e = ab.length > 1 ? p(ab[1]) : s;
            JSONObject v = ix.getJSONObject("v");
            int b = s[0], c = s[1], vv = s[2];
            for (int guard = 0; guard < 3000; guard++) {
                JSONArray ch = chapter(v, b, c);
                if (ch != null && vv <= ch.length()) out.add(new int[]{b, c, vv});
                if (b == e[0] && c == e[1] && vv == e[2]) break;
                vv++;
                if (ch == null || vv > ch.length()) { vv = 1; c++; if (chapter(v, b, c) == null && !(b == e[0] && c <= e[1])) { c = 1; b++; if (b > 65) break; } }
            }
        } catch (Exception ignored) { }
        return out;
    }
    private static int[] p(String x) { String[] a = x.split("\\."); return new int[]{Integer.parseInt(a[0]), Integer.parseInt(a[1]), Integer.parseInt(a[2])}; }
    private static JSONArray chapter(JSONObject v, int b, int c) {
        JSONObject bk = v.optJSONObject(String.valueOf(b));
        return bk == null ? null : bk.optJSONArray(String.valueOf(c));
    }

    /** Turns verses into continuous stretches of recording, so a chapter plays without a break between verses. */
    static List<double[]> segments(JSONObject ix, List<String> refs) {
        List<double[]> out = new ArrayList<>();
        JSONObject v = ix.optJSONObject("v");
        if (v == null) return out;
        for (String ref : refs) for (int[] x : verses(ix, ref)) {
            JSONArray ch = chapter(v, x[0], x[1]);
            JSONArray t = ch == null ? null : ch.optJSONArray(x[2] - 1);
            if (t == null) continue; // a verse the narrator didn't read
            double sec = t.optDouble(0), s = t.optDouble(1), e = t.optDouble(2);
            double[] last = out.isEmpty() ? null : out.get(out.size() - 1);
            if (last != null && last[0] == sec && s >= last[2] - 1 && s - last[2] < 90) last[2] = e;
            else out.add(new double[]{sec, Math.max(0, s - 0.1), e});
        }
        for (double[] g : out) g[2] += 0.25;
        return out;
    }

    private String url(int sec) {
        JSONArray s = ix.optJSONObject("s").optJSONArray(String.valueOf(sec));
        return ix.optString("base") + s.optString(0);
    }

    // ---------- browsing ----------
    @Override public void onCreate() {
        super.onCreate();
        inst = this;
        session = new MediaSession(this, "WordAbide");
        session.setCallback(new MediaSession.Callback() {
            @Override public void onPlay() { resume(); }
            @Override public void onPause() { pause(); }
            @Override public void onStop() { stopAll(); }
            @Override public void onSkipToNext() { if (ii + 1 < items.size()) start(ii + 1); }
            @Override public void onSkipToPrevious() {
                if (mp != null && prepared && ii >= 0 && items.get(ii).segs != null && !items.get(ii).segs.isEmpty()
                        && mp.getCurrentPosition() / 1000.0 - items.get(ii).segs.get(0)[1] > 5) start(ii);
                else if (ii > 0) start(ii - 1); else if (ii == 0) start(0);
            }
            @Override public void onPlayFromMediaId(String id, Bundle extras) { playId(id); }
            @Override public void onPlayFromSearch(String q, Bundle extras) { playSearch(q); }
        });
        session.setFlags(MediaSession.FLAG_HANDLES_MEDIA_BUTTONS | MediaSession.FLAG_HANDLES_TRANSPORT_CONTROLS);
        Intent open = new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        session.setSessionActivity(PendingIntent.getActivity(this, 5, open, PendingIntent.FLAG_IMMUTABLE));
        setSessionToken(session.getSessionToken());
        state(PlaybackState.STATE_NONE, "");
        session.setActive(true);
    }

    static void dataChanged() { CarService s = inst; if (s != null) s.main.post(() -> { s.notifyChildrenChanged("root"); s.notifyChildrenChanged("plans"); s.notifyChildrenChanged("lists"); }); }

    /** Only the car, the phone's own media controls, Bluetooth and the Assistant may browse your plans and playlists. */
    private static final java.util.Set<String> ALLOWED = new java.util.HashSet<>(java.util.Arrays.asList(
            "com.google.android.projection.gearhead", "com.google.android.carassistant", "com.android.systemui",
            "com.android.bluetooth", "com.google.android.googlequicksearchbox", "com.google.android.wearable.app",
            "com.google.android.apps.automotive.media", "com.android.car.media"));

    @Override public BrowserRoot onGetRoot(String pkg, int uid, Bundle hints) {
        if (!ALLOWED.contains(pkg) && !getPackageName().equals(pkg) && uid != android.os.Process.SYSTEM_UID) return null;
        Bundle ex = new Bundle();
        ex.putBoolean("android.media.browse.CONTENT_STYLE_SUPPORTED", true);
        ex.putInt("android.media.browse.CONTENT_STYLE_BROWSABLE_HINT", 1); // lists
        ex.putInt("android.media.browse.CONTENT_STYLE_PLAYABLE_HINT", 1);
        ex.putBoolean("android.media.browse.SEARCH_SUPPORTED", true);
        return new BrowserRoot("root", ex);
    }

    @Override public void onLoadChildren(String parent, Result<List<MediaItem>> result) {
        result.detach();
        bg.execute(() -> {
            List<MediaItem> out = new ArrayList<>();
            try { children(parent, out); } catch (Exception ignored) { }
            main.post(() -> result.sendResult(out));
        });
    }

    private void children(String parent, List<MediaItem> out) throws Exception {
        JSONObject d = CarData.get(this);
        JSONArray names = d.optJSONArray("names");
        if (parent.equals("root")) {
            JSONArray plans = d.optJSONArray("plans");
            if (plans != null && plans.length() > 0) {
                JSONObject p0 = plans.getJSONObject(0);
                JSONObject it = p0.getJSONArray("items").getJSONObject(0);
                out.add(item("plan|" + p0.getString("id") + "|" + it.getInt("day"), "Today's reading", it.getString("label"), true));
                out.add(item("plans", "Reading plans", plans.length() == 1 ? p0.getString("n") : plans.length() + " plans", false));
            }
            JSONObject pr = d.optJSONObject("promise");
            if (pr != null) out.add(item("promise", "Promise for today", pr.optString("label"), true));
            JSONArray lists = d.optJSONArray("lists");
            if (lists != null && lists.length() > 0) out.add(item("lists", "Playlists", lists.length() + " playlist" + (lists.length() == 1 ? "" : "s"), false));
            out.add(item("ot", "Old Testament", "Genesis to Malachi", false));
            out.add(item("nt", "New Testament", "Matthew to Revelation", false));
        } else if (parent.equals("plans")) {
            JSONArray plans = d.optJSONArray("plans");
            for (int i = 0; plans != null && i < plans.length(); i++) {
                JSONObject p = plans.getJSONObject(i);
                JSONArray its = p.getJSONArray("items");
                for (int j = 0; j < its.length(); j++) {
                    JSONObject it = its.getJSONObject(j);
                    out.add(item("plan|" + p.getString("id") + "|" + it.getInt("day"), it.getString("label"), p.getString("n"), true));
                }
            }
        } else if (parent.equals("lists")) {
            JSONArray lists = d.optJSONArray("lists");
            for (int i = 0; lists != null && i < lists.length(); i++) {
                JSONObject l = lists.getJSONObject(i);
                int n = l.optJSONArray("refs") == null ? 0 : l.getJSONArray("refs").length();
                out.add(item("list|" + i, l.optString("name"), n + " passage" + (n == 1 ? "" : "s"), true));
            }
        } else if (parent.equals("ot") || parent.equals("nt")) {
            int a = parent.equals("ot") ? 0 : 39, z = parent.equals("ot") ? 38 : 65;
            for (int b = a; b <= z; b++) out.add(item("book|" + b, bookName(names, b), "", false));
        } else if (parent.startsWith("book|")) {
            int b = Integer.parseInt(parent.substring(5));
            JSONObject ix = index(this);
            JSONObject bk = ix == null ? null : ix.getJSONObject("v").optJSONObject(String.valueOf(b));
            int n = 0;
            if (bk != null) { java.util.Iterator<String> k = bk.keys(); while (k.hasNext()) n = Math.max(n, Integer.parseInt(k.next())); }
            for (int c = 1; c <= n; c++) out.add(item("ch|" + b + "|" + c, bookName(names, b) + " " + c, "", true));
        }
    }

    private static final String[] NAMES = {"Genesis","Exodus","Leviticus","Numbers","Deuteronomy","Joshua","Judges","Ruth","1 Samuel","2 Samuel","1 Kings","2 Kings","1 Chronicles","2 Chronicles","Ezra","Nehemiah","Esther","Job","Psalms","Proverbs","Ecclesiastes","Song of Songs","Isaiah","Jeremiah","Lamentations","Ezekiel","Daniel","Hosea","Joel","Amos","Obadiah","Jonah","Micah","Nahum","Habakkuk","Zephaniah","Haggai","Zechariah","Malachi","Matthew","Mark","Luke","John","Acts","Romans","1 Corinthians","2 Corinthians","Galatians","Ephesians","Philippians","Colossians","1 Thessalonians","2 Thessalonians","1 Timothy","2 Timothy","Titus","Philemon","Hebrews","James","1 Peter","2 Peter","1 John","2 John","3 John","Jude","Revelation"};
    private static String bookName(JSONArray names, int b) { return names != null && b < names.length() ? names.optString(b, NAMES[b]) : NAMES[b]; }

    private MediaItem item(String id, String title, String sub, boolean playable) {
        MediaDescription.Builder b = new MediaDescription.Builder().setMediaId(id).setTitle(title);
        if (sub != null && !sub.isEmpty()) b.setSubtitle(sub);
        return new MediaItem(b.build(), playable ? MediaItem.FLAG_PLAYABLE : MediaItem.FLAG_BROWSABLE);
    }

    // ---------- choosing what to play ----------
    private void playId(String id) {
        bg.execute(() -> {
            List<Item> q = new ArrayList<>(); int at = 0;
            try {
                JSONObject d = CarData.get(this);
                JSONArray names = d.optJSONArray("names");
                if (id.startsWith("plan|")) {
                    String[] a = id.split("\\|");
                    JSONArray plans = d.optJSONArray("plans");
                    for (int i = 0; plans != null && i < plans.length(); i++) {
                        JSONObject p = plans.getJSONObject(i);
                        if (!p.getString("id").equals(a[1])) continue;
                        JSONArray its = p.getJSONArray("items");
                        for (int j = 0; j < its.length(); j++) {
                            JSONObject it = its.getJSONObject(j);
                            if (it.getInt("day") < Integer.parseInt(a[2])) continue;
                            Item x = new Item(); x.title = it.getString("label"); x.sub = p.getString("n"); x.plan = a[1]; x.day = it.getInt("day");
                            JSONArray r = it.getJSONArray("refs"); for (int k = 0; k < r.length(); k++) x.refs.add(r.getString(k));
                            q.add(x);
                            break; // one day at a time
                        }
                    }
                } else if (id.equals("promise")) {
                    JSONObject pr = d.optJSONObject("promise");
                    if (pr != null) { Item x = new Item(); x.title = pr.optString("label"); x.sub = "Promise for today"; x.refs.add(pr.optString("ref")); q.add(x); }
                } else if (id.startsWith("list|")) {
                    JSONObject l = d.getJSONArray("lists").getJSONObject(Integer.parseInt(id.substring(5)));
                    Item x = new Item(); x.title = l.optString("name"); x.sub = "Playlist";
                    JSONArray r = l.getJSONArray("refs"); for (int k = 0; k < r.length(); k++) x.refs.add(r.getString(k));
                    q.add(x);
                } else if (id.startsWith("ch|")) {
                    String[] a = id.split("\\|"); int b = Integer.parseInt(a[1]), c0 = Integer.parseInt(a[2]);
                    JSONObject ix = index(this);
                    JSONObject bk = ix.getJSONObject("v").getJSONObject(String.valueOf(b));
                    int last = 0; java.util.Iterator<String> ks = bk.keys(); while (ks.hasNext()) last = Math.max(last, Integer.parseInt(ks.next()));
                    // the chosen chapter, then the rest of the book
                    for (int c = c0; c <= last; c++) {
                        JSONArray ch = bk.optJSONArray(String.valueOf(c));
                        if (ch == null) continue;
                        Item x = new Item(); x.title = bookName(names, b) + " " + c; x.sub = "Read by Michael Armenta";
                        x.refs.add(b + "." + c + ".1-" + b + "." + c + "." + ch.length()); q.add(x);
                    }
                }
            } catch (Exception ignored) { }
            main.post(() -> setQueue(q, 0));
        });
    }

    private void playSearch(String q) {
        // "Play Psalm 23", "play John 3": a book and chapter; anything else plays today's reading
        bg.execute(() -> {
            String s = q == null ? "" : q.toLowerCase().replaceAll("[^a-z0-9 ]", " ").replaceAll("\\s+", " ").trim();
            String id = null;
            for (int b = NAMES.length - 1; b >= 0 && id == null; b--) {
                String n = NAMES[b].toLowerCase(), n2 = n.replace("psalms", "psalm");
                for (String nm : new String[]{n, n2}) {
                    if (s.startsWith(nm)) {
                        String rest = s.substring(nm.length()).trim().split(" ")[0];
                        int c = 1; try { c = Integer.parseInt(rest); } catch (Exception ignored) { }
                        id = "ch|" + b + "|" + c; break;
                    }
                }
            }
            if (id == null) {
                JSONArray plans = CarData.get(this).optJSONArray("plans");
                try { if (plans != null && plans.length() > 0) id = "plan|" + plans.getJSONObject(0).getString("id") + "|" + plans.getJSONObject(0).getJSONArray("items").getJSONObject(0).getInt("day"); } catch (Exception ignored) { }
            }
            if (id == null) id = "promise";
            String f = id; main.post(() -> playId(f));
        });
    }

    private void setQueue(List<Item> q, int at) {
        if (q.isEmpty()) { state(PlaybackState.STATE_ERROR, "Nothing to play here yet. Open WordAbide on your phone first."); return; }
        items = q; start(at);
    }

    // ---------- playing ----------
    private void start(int i) {
        ii = i; si = 0;
        Item it = items.get(i);
        MediaMetadata.Builder m = new MediaMetadata.Builder()
                .putString(MediaMetadata.METADATA_KEY_TITLE, it.title)
                .putString(MediaMetadata.METADATA_KEY_DISPLAY_TITLE, it.title)
                .putString(MediaMetadata.METADATA_KEY_ARTIST, it.sub)
                .putString(MediaMetadata.METADATA_KEY_DISPLAY_SUBTITLE, it.sub)
                .putString(MediaMetadata.METADATA_KEY_ALBUM, "WordAbide");
        session.setMetadata(m.build());
        state(PlaybackState.STATE_BUFFERING, null);
        bg.execute(() -> {
            JSONObject x = index(this);
            if (x != null && it.segs == null) it.segs = segments(x, it.refs);
            main.post(() -> {
                if (ii != i) return;
                if (x == null) { state(PlaybackState.STATE_ERROR, "Couldn't load the narrator. Check the phone's internet connection."); return; }
                if (it.segs.isEmpty()) { next(); return; }
                if (!grabFocus()) { state(PlaybackState.STATE_PAUSED, null); return; }
                MainActivity.event("ctrl", "pause"); // only one thing reads at a time
                Speech.stop();
                foreground(true);
                playSeg();
            });
        });
    }

    private void playSeg() {
        Item it = items.get(ii);
        double[] g = it.segs.get(si);
        String u = url((int) g[0]);
        if (mp != null && prepared && u.equals(curUrl) && Math.abs(mp.getCurrentPosition() / 1000.0 - g[1]) < 1.5) {
            playingNow = true; if (!mp.isPlaying()) mp.start(); state(PlaybackState.STATE_PLAYING, null); tick(); return;
        }
        if (mp == null) {
            mp = new MediaPlayer();
            mp.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build());
            mp.setWakeMode(this, PowerManager.PARTIAL_WAKE_LOCK);
            mp.setOnErrorListener((p, w, e) -> { prepared = false; state(PlaybackState.STATE_ERROR, "Couldn't play the recording. Check the phone's internet connection."); return true; });
            mp.setOnCompletionListener(p -> segDone());
        } else mp.reset();
        prepared = false; curUrl = u;
        try {
            mp.setDataSource(u);
            mp.setOnPreparedListener(p -> {
                prepared = true;
                p.setOnSeekCompleteListener(q -> { q.setOnSeekCompleteListener(null); playingNow = true; q.start(); state(PlaybackState.STATE_PLAYING, null); tick(); });
                if (Build.VERSION.SDK_INT >= 26) p.seekTo((long) (g[1] * 1000), MediaPlayer.SEEK_CLOSEST); else p.seekTo((int) (g[1] * 1000));
            });
            state(PlaybackState.STATE_BUFFERING, null);
            mp.prepareAsync();
        } catch (Exception e) { state(PlaybackState.STATE_ERROR, "Couldn't play the recording."); }
    }

    private final Runnable ticker = this::tick;
    private void tick() {
        main.removeCallbacks(ticker);
        if (mp == null || !prepared || !playingNow || ii < 0) return;
        double[] g = items.get(ii).segs.get(si);
        if (mp.getCurrentPosition() / 1000.0 >= g[2]) { segDone(); return; }
        main.postDelayed(ticker, 150);
    }

    private void segDone() {
        main.removeCallbacks(ticker);
        if (ii < 0) return;
        Item it = items.get(ii);
        if (si + 1 < it.segs.size()) { si++; playSeg(); return; }
        if (it.plan != null && it.day >= 0) { CarData.addDone(this, it.plan, it.day); MainActivity.event("car-done", ""); }
        next();
    }

    private void next() {
        if (ii + 1 < items.size()) { start(ii + 1); return; }
        if (mp != null && mp.isPlaying()) mp.pause();
        playingNow = false;
        state(PlaybackState.STATE_STOPPED, null);
        foreground(false);
    }

    private void resume() {
        if (ii < 0 || items.isEmpty()) { playSearch(""); return; }
        if (mp != null && prepared) {
            if (!grabFocus()) return;
            MainActivity.event("ctrl", "pause"); Speech.stop();
            foreground(true);
            playingNow = true; mp.start(); state(PlaybackState.STATE_PLAYING, null); tick();
        } else start(ii);
    }

    private void pause() {
        main.removeCallbacks(ticker);
        playingNow = false;
        if (mp != null && prepared && mp.isPlaying()) mp.pause();
        state(PlaybackState.STATE_PAUSED, null);
        foreground(false);
    }

    /** The WordAbide page started reading: the car's playback pauses. */
    static void pauseExternal() { CarService s = inst; if (s != null) s.main.post(() -> { if (s.playingNow) s.pause(); }); }

    private void stopAll() {
        main.removeCallbacks(ticker);
        playingNow = false;
        if (mp != null) { mp.release(); mp = null; prepared = false; curUrl = null; }
        state(PlaybackState.STATE_STOPPED, null);
        letGoFocus();
        foreground(false);
    }

    private void state(int st, String err) {
        long pos = mp != null && prepared ? mp.getCurrentPosition() : PlaybackState.PLAYBACK_POSITION_UNKNOWN;
        PlaybackState.Builder b = new PlaybackState.Builder()
                .setActions(PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_STOP
                        | PlaybackState.ACTION_SKIP_TO_NEXT | PlaybackState.ACTION_SKIP_TO_PREVIOUS | PlaybackState.ACTION_PLAY_FROM_MEDIA_ID
                        | PlaybackState.ACTION_PLAY_FROM_SEARCH)
                .setState(st, pos, st == PlaybackState.STATE_PLAYING ? 1f : 0f);
        if (err != null && !err.isEmpty()) b.setErrorMessage(err);
        session.setPlaybackState(b.build());
    }

    // ---------- sound focus, staying awake, the notification ----------
    private boolean grabFocus() {
        PlayService.noResume();
        if (Build.VERSION.SDK_INT < 26) return true;
        if (am == null) am = (AudioManager) getSystemService(AUDIO_SERVICE);
        if (focus == null) focus = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                .setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
                .setWillPauseWhenDucked(true)
                .setOnAudioFocusChangeListener(ch -> main.post(() -> {
                    if (ch == AudioManager.AUDIOFOCUS_LOSS) { resumeOnGain = false; pause(); }
                    else if (ch == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT || ch == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT_CAN_DUCK) { if (playingNow) { resumeOnGain = true; pause(); } }
                    else if (ch == AudioManager.AUDIOFOCUS_GAIN && resumeOnGain) { resumeOnGain = false; resume(); }
                })).build();
        return am.requestAudioFocus(focus) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED;
    }
    private void letGoFocus() { if (am != null && focus != null && Build.VERSION.SDK_INT >= 26) am.abandonAudioFocusRequest(focus); }

    private boolean fg;
    private void foreground(boolean on) {
        if (on) {
            if (wake == null) { wake = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "WordAbide:car"); wake.setReferenceCounted(false); }
            if (!wake.isHeld()) wake.acquire(4 * 60 * 60 * 1000L);
            try {
                if (!fg) { Intent i = new Intent(this, CarService.class); if (Build.VERSION.SDK_INT >= 26) startForegroundService(i); else startService(i); }
                Notification n = note();
                if (Build.VERSION.SDK_INT >= 29) startForeground(2, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK); else startForeground(2, n);
                fg = true;
            } catch (Exception ignored) { }
        } else {
            if (wake != null && wake.isHeld()) wake.release();
            if (fg) { stopForeground(STOP_FOREGROUND_DETACH); fg = false; }
            try { getSystemService(NotificationManager.class).notify(2, note()); } catch (Exception ignored) { }
        }
    }

    @Override public int onStartCommand(Intent i, int flags, int id) {
        if (!fg) try {
            Notification n = note();
            if (Build.VERSION.SDK_INT >= 29) startForeground(2, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK); else startForeground(2, n);
            fg = true;
            if (!playingNow) { stopForeground(STOP_FOREGROUND_DETACH); fg = false; }
        } catch (Exception ignored) { }
        return START_NOT_STICKY;
    }

    private Notification note() {
        NotificationManager nm = getSystemService(NotificationManager.class);
        if (Build.VERSION.SDK_INT >= 26 && nm.getNotificationChannel(CH) == null) {
            NotificationChannel ch = new NotificationChannel(CH, "Car mode", NotificationManager.IMPORTANCE_LOW);
            ch.setShowBadge(false); nm.createNotificationChannel(ch);
        }
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CH) : new Notification.Builder(this);
        String t = ii >= 0 && ii < items.size() ? items.get(ii).title : "WordAbide";
        b.setSmallIcon(playingNow ? android.R.drawable.ic_media_play : android.R.drawable.ic_media_pause)
                .setContentTitle(t).setContentText(playingNow ? "Read by Michael Armenta" : "Paused")
                .setOngoing(playingNow).setShowWhen(false).setVisibility(Notification.VISIBILITY_PUBLIC)
                .setContentIntent(session.getController().getSessionActivity())
                .setStyle(new Notification.MediaStyle().setMediaSession(session.getSessionToken()));
        return b.build();
    }

    @Override public void onDestroy() {
        stopAll();
        try { getSystemService(NotificationManager.class).cancel(2); } catch (Exception ignored) { }
        session.release();
        bg.shutdownNow();
        if (inst == this) inst = null;
        super.onDestroy();
    }
}
