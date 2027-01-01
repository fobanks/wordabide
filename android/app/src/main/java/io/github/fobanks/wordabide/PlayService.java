package io.github.fobanks.wordabide;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;

/**
 * Runs while WordAbide is reading. As a media "foreground service" it keeps the app alive with the screen
 * off or another app open, shows the playback notification (with Previous, Play/Pause and Next), keeps the
 * processor awake between verses, and holds the phone's audio focus so a call or another app's sound
 * pauses WordAbide. When that interruption ends, it tells the page to carry on reading.
 */
public class PlayService extends Service {
    private static final String CH = "playback";
    private static PlayService inst;
    private PowerManager.WakeLock wake;
    private AudioManager am;
    private AudioFocusRequest focus;
    private boolean fg;

    // ---- carrying on after an interruption ----
    private static final int NONE = 0, SHORT = 1, LONG = 2, BACK = 3;
    private static final long TICK = 700, MAX_WAIT = 60 * 60 * 1000L;
    private final Handler main = new Handler(Looper.getMainLooper());
    /** How the sound was lost: SHORT = a call and the like (Android says when it ends), LONG = another app took over
     *  for good (Android says nothing more, so we watch for its sound to stop), BACK = it has just been given back. */
    private int lost = NONE;
    private boolean waiting, noWait, heard;
    private int quiet;
    private long since;
    private String wTitle = "WordAbide";

    /** The page paused because of a call or another sound, and wants to carry on afterwards. */
    static void interrupted(Context c, String title) {
        PlayService s = inst;
        if (s == null || !s.fg || s.noWait || s.lost == NONE) { show(c, title, "", false); return; }
        s.startWait(title);
    }

    /** Car mode is taking over the reading, so the phone must not start again when the car pauses. */
    static void noResume() {
        PlayService s = inst;
        if (s == null) return;
        s.noWait = true;
        if (s.waiting) s.update(s.wTitle, "", false);
    }

    private void startWait(String title) {
        wTitle = title; waiting = true; heard = false; quiet = 0; since = now();
        startForegroundSafe(build(title, "", false)); // stay a running service, or Android would not let us start again
        main.removeCallbacks(tick);
        main.postDelayed(tick, 1500); // time for WordAbide's own sound to fade out first
    }

    private static long now() { return android.os.SystemClock.elapsedRealtime(); }

    private final Runnable tick = this::check;
    private void check() {
        if (!waiting) return;
        boolean call = am.getMode() != AudioManager.MODE_NORMAL;
        if (lost == BACK) {
            if (call) { main.postDelayed(tick, TICK); return; } // the call is still closing
            carryOn();
            return;
        }
        if (lost == LONG) {
            if (now() - since > MAX_WAIT) { update(wTitle, "", false); return; } // too long ago: stay paused
            if (call || am.isMusicActive()) { heard = true; quiet = 0; }
            // three quiet checks (about 2 seconds), so a gap between two songs isn't taken for the end
            else if (++quiet >= (heard ? 3 : 12)) {
                quiet = 0;
                if (askFocus()) { carryOn(); return; }
            }
        }
        main.postDelayed(tick, TICK);
    }

    private void carryOn() {
        waiting = false; lost = NONE;
        stayAwake();
        MainActivity.event("focus", "gain");
        main.removeCallbacks(settle);
        main.postDelayed(settle, 6000);
    }
    /** The page didn't start again (it was closed or stopped meanwhile), so show it as paused. */
    private final Runnable settle = () -> update(wTitle, "", false);

    private void endWait() {
        waiting = false; lost = NONE;
        main.removeCallbacks(tick); main.removeCallbacks(settle);
    }

    /** on = reading now (keeps running in the background); off = paused (notification stays, with Play). */
    static void show(Context c, String title, String sub, boolean on) {
        PlayService s = inst;
        if (s != null && (s.fg || !on)) { s.update(title, sub, on); return; }
        Intent i = new Intent(c, PlayService.class).setAction("show").putExtra("t", title).putExtra("s", sub).putExtra("on", on);
        try { if (Build.VERSION.SDK_INT >= 26 && on) c.startForegroundService(i); else c.startService(i); } catch (Exception ignored) { }
    }

    static void hide(Context c) { try { c.stopService(new Intent(c, PlayService.class)); } catch (Exception ignored) { } }

    @Override public void onCreate() { super.onCreate(); inst = this; }

    @Override public IBinder onBind(Intent i) { return null; }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        String a = intent != null ? intent.getAction() : null;
        if (a != null && a.startsWith("ctrl:")) {
            if (waiting && a.equals("ctrl:pause")) { // "Stay paused"
                MainActivity.event("ctrl", "pause");
                update(wTitle, "", false);
                return START_NOT_STICKY;
            }
            MainActivity.event("ctrl", a.substring(5));
            if (!fg) startForegroundSafe(build("WordAbide", "", true)); // a started foreground service must show itself promptly
            return START_NOT_STICKY;
        }
        String t = intent != null && intent.getStringExtra("t") != null ? intent.getStringExtra("t") : "WordAbide";
        String s = intent != null && intent.getStringExtra("s") != null ? intent.getStringExtra("s") : "";
        boolean on = intent == null || intent.getBooleanExtra("on", true);
        update(t, s, on);
        return START_NOT_STICKY;
    }

    private void update(String title, String sub, boolean on) {
        endWait();
        Notification n = build(title, sub, on);
        if (on) {
            noWait = false;
            startForegroundSafe(n);
            holdOn();
        } else {
            letGo();
            if (fg) { stopForeground(STOP_FOREGROUND_DETACH); fg = false; }
            getSystemService(NotificationManager.class).notify(1, n);
        }
    }

    private void startForegroundSafe(Notification n) {
        try {
            if (Build.VERSION.SDK_INT >= 29) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
            else startForeground(1, n);
            fg = true;
        } catch (Exception e) {
            getSystemService(NotificationManager.class).notify(1, n);
        }
    }

    private Notification build(String title, String sub, boolean on) {
        NotificationManager nm = getSystemService(NotificationManager.class);
        if (Build.VERSION.SDK_INT >= 26 && nm.getNotificationChannel(CH) == null) {
            NotificationChannel ch = new NotificationChannel(CH, "Playback", NotificationManager.IMPORTANCE_LOW);
            ch.setShowBadge(false);
            nm.createNotificationChannel(ch);
        }
        PendingIntent open = PendingIntent.getActivity(this, 0, new Intent(this, MainActivity.class)
                .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CH) : new Notification.Builder(this);
        b.setSmallIcon(on ? android.R.drawable.ic_media_play : android.R.drawable.ic_media_pause)
                .setContentTitle(title).setContentText(on ? sub : waiting ? "Paused. Carries on when the other sound ends." : "Paused")
                .setContentIntent(open).setOngoing(on).setOnlyAlertOnce(true).setShowWhen(false)
                .setVisibility(Notification.VISIBILITY_PUBLIC)
                .addAction(waiting ? action(android.R.drawable.ic_media_pause, "Stay paused", "pause", 2)
                                   : action(android.R.drawable.ic_media_previous, "Previous", "prev", 1))
                .addAction(on ? action(android.R.drawable.ic_media_pause, "Pause", "pause", 2)
                              : action(android.R.drawable.ic_media_play, "Play", "play", 4))
                .addAction(action(android.R.drawable.ic_media_next, "Next", "next", 3));
        b.setStyle(new Notification.MediaStyle().setShowActionsInCompactView(0, 1, 2));
        return b.build();
    }

    private Notification.Action action(int icon, String label, String what, int req) {
        PendingIntent pi = PendingIntent.getService(this, req, new Intent(this, PlayService.class).setAction("ctrl:" + what),
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        return new Notification.Action.Builder(android.graphics.drawable.Icon.createWithResource(this, icon), label, pi).build();
    }

    private void stayAwake() {
        if (wake == null) {
            PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
            wake = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "WordAbide:reading");
            wake.setReferenceCounted(false);
        }
        if (!wake.isHeld()) wake.acquire(3 * 60 * 60 * 1000L); // at most 3 hours, in case it is never released
    }

    private void holdOn() {
        stayAwake();
        if (focus == null) askFocus();
    }

    /** Asks Android for the sound. False while something that can't be interrupted, such as a call, has it. */
    private boolean askFocus() {
        if (am == null) am = (AudioManager) getSystemService(AUDIO_SERVICE);
        if (focus != null) am.abandonAudioFocusRequest(focus);
        final AudioFocusRequest[] mine = new AudioFocusRequest[1];
        mine[0] = focus = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                .setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
                .setOnAudioFocusChangeListener(ch -> { if (focus == mine[0]) focusChanged(ch); }, main)
                .build();
        if (am.requestAudioFocus(focus) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED) return true;
        focus = null; // ask again at the next verse
        return false;
    }

    private void focusChanged(int ch) {
        if (ch == AudioManager.AUDIOFOCUS_LOSS || ch == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) {
            lost = ch == AudioManager.AUDIOFOCUS_LOSS ? LONG : SHORT;
            if (waiting) { heard = false; quiet = 0; since = now(); }
            else MainActivity.event("focus", "loss");
        } else if (ch == AudioManager.AUDIOFOCUS_GAIN && lost != NONE) {
            lost = waiting ? BACK : lost;
            if (waiting) { main.removeCallbacks(tick); main.postDelayed(tick, 400); }
            else main.postDelayed(() -> { if (waiting && lost != NONE) lost = BACK; else if (!waiting) lost = NONE; }, 1000);
        }
    }

    private void letGo() {
        if (wake != null && wake.isHeld()) wake.release();
        if (am != null && focus != null) am.abandonAudioFocusRequest(focus);
        focus = null;
    }

    @Override public void onDestroy() {
        endWait();
        letGo();
        getSystemService(NotificationManager.class).cancel(1);
        if (inst == this) inst = null;
        super.onDestroy();
    }
}
