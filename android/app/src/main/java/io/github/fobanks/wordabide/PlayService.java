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
import android.os.IBinder;
import android.os.PowerManager;

/**
 * Runs while WordAbide is reading. As a media "foreground service" it keeps the app alive with the screen
 * off or another app open, shows the playback notification (with Previous, Play/Pause and Next), keeps the
 * processor awake between verses, and holds the phone's audio focus so a call or another app's sound
 * pauses WordAbide.
 */
public class PlayService extends Service {
    private static final String CH = "playback";
    private static PlayService inst;
    private PowerManager.WakeLock wake;
    private AudioManager am;
    private AudioFocusRequest focus;
    private boolean fg;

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
        Notification n = build(title, sub, on);
        if (on) {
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
                .setContentTitle(title).setContentText(on ? sub : "Paused")
                .setContentIntent(open).setOngoing(on).setOnlyAlertOnce(true).setShowWhen(false)
                .setVisibility(Notification.VISIBILITY_PUBLIC)
                .addAction(action(android.R.drawable.ic_media_previous, "Previous", "prev", 1))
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

    private void holdOn() {
        if (wake == null) {
            PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
            wake = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "WordAbide:reading");
            wake.setReferenceCounted(false);
        }
        if (!wake.isHeld()) wake.acquire(3 * 60 * 60 * 1000L); // at most 3 hours, in case it is never released
        if (focus == null && Build.VERSION.SDK_INT >= 26) {
            am = (AudioManager) getSystemService(AUDIO_SERVICE);
            focus = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                    .setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA)
                            .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
                    .setOnAudioFocusChangeListener(ch -> {
                        if (ch == AudioManager.AUDIOFOCUS_LOSS || ch == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) MainActivity.event("focus", "loss");
                    })
                    .build();
            am.requestAudioFocus(focus);
        }
    }

    private void letGo() {
        if (wake != null && wake.isHeld()) wake.release();
        if (am != null && focus != null && Build.VERSION.SDK_INT >= 26) am.abandonAudioFocusRequest(focus);
        focus = null;
    }

    @Override public void onDestroy() {
        letGo();
        getSystemService(NotificationManager.class).cancel(1);
        if (inst == this) inst = null;
        super.onDestroy();
    }
}
