package io.github.fobanks.wordabide;

import android.content.Context;
import android.media.AudioAttributes;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.Locale;
import java.util.Set;

/** The phone's own text-to-speech engine. Unlike the browser's, it keeps speaking with the app in the background. */
final class Speech {
    private static TextToSpeech tts;
    private static boolean ready;

    static void init(Context ctx) {
        if (tts != null) return;
        tts = new TextToSpeech(ctx.getApplicationContext(), status -> {
            ready = status == TextToSpeech.SUCCESS;
            if (!ready) return;
            tts.setAudioAttributes(new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_MEDIA)
                    .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                    .build());
            tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                @Override public void onStart(String id) { MainActivity.event("tts-start", id); }
                @Override public void onDone(String id) { MainActivity.event("tts-end", id); }
                @Override public void onStop(String id, boolean interrupted) { MainActivity.event("tts-stop", id); }
                @Override @Deprecated public void onError(String id) { MainActivity.event("tts-error", id); }
                @Override public void onError(String id, int code) { MainActivity.event("tts-error", id); }
            });
            MainActivity.event("voices-ready", "");
        });
    }

    static boolean isReady() { return ready; }

    /** Installed voices as JSON: name, language tag and whether they need the internet. */
    static String voicesJson() {
        JSONArray out = new JSONArray();
        if (!ready) return out.toString();
        try {
            Set<Voice> vs = tts.getVoices();
            if (vs == null) return out.toString();
            for (Voice v : vs) {
                Set<String> f = v.getFeatures();
                if (f != null && f.contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) continue;
                JSONObject o = new JSONObject();
                o.put("name", v.getName());
                o.put("lang", v.getLocale().toLanguageTag());
                o.put("network", v.isNetworkConnectionRequired());
                o.put("quality", v.getQuality());
                out.put(o);
            }
        } catch (Exception ignored) { }
        return out.toString();
    }

    static void speak(String id, String text, float rate, float pitch, String voiceName) {
        if (!ready) { MainActivity.event("tts-error", id); return; }
        try {
            boolean set = false;
            if (voiceName != null && !voiceName.isEmpty()) {
                Set<Voice> vs = tts.getVoices();
                if (vs != null) for (Voice v : vs) if (v.getName().equals(voiceName)) { tts.setVoice(v); set = true; break; }
            }
            if (!set) tts.setLanguage(Locale.UK);
            tts.setSpeechRate(rate);
            tts.setPitch(pitch);
            Bundle p = new Bundle();
            if (tts.speak(text, TextToSpeech.QUEUE_FLUSH, p, id) != TextToSpeech.SUCCESS) MainActivity.event("tts-error", id);
        } catch (Exception e) {
            MainActivity.event("tts-error", id);
        }
    }

    static void stop() { if (tts != null) try { tts.stop(); } catch (Exception ignored) { } }
}
