package io.github.fobanks.wordabide;

import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;

import java.util.ArrayList;

/**
 * Hears a verse said from memory, with the phone's own speech recognition, for Memorise. What was heard goes
 * to the page as "heard-part" (while speaking), then "heard" (the final words) or "heard-err".
 */
final class Listen {
    private Listen() { }
    private static SpeechRecognizer rec;

    static void start(Context c) {
        stop();
        if (!SpeechRecognizer.isRecognitionAvailable(c)) { MainActivity.event("heard-err", "unavailable"); return; }
        rec = SpeechRecognizer.createSpeechRecognizer(c);
        rec.setRecognitionListener(new RecognitionListener() {
            @Override public void onReadyForSpeech(Bundle b) { }
            @Override public void onBeginningOfSpeech() { }
            @Override public void onRmsChanged(float v) { }
            @Override public void onBufferReceived(byte[] b) { }
            @Override public void onEndOfSpeech() { }
            @Override public void onEvent(int t, Bundle b) { }
            @Override public void onPartialResults(Bundle b) { String s = best(b); if (s != null && !s.isEmpty()) MainActivity.event("heard-part", s); }
            @Override public void onResults(Bundle b) { String s = best(b); MainActivity.event("heard", s == null ? "" : s); release(); }
            @Override public void onError(int e) {
                String w = e == SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS ? "perm" : e == SpeechRecognizer.ERROR_NO_MATCH || e == SpeechRecognizer.ERROR_SPEECH_TIMEOUT ? "none"
                        : e == SpeechRecognizer.ERROR_NETWORK || e == SpeechRecognizer.ERROR_NETWORK_TIMEOUT ? "network" : "err" + e;
                MainActivity.event("heard-err", w); release();
            }
        });
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                .putExtra(RecognizerIntent.EXTRA_LANGUAGE, "en-GB")
                .putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
                .putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1)
                // a verse can be long: wait for a proper pause before deciding you've finished
                .putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, 3000L)
                .putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, 3000L)
                .putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_MINIMUM_LENGTH_MILLIS, 5000L)
                .putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, c.getPackageName());
        try { rec.startListening(i); } catch (Exception e) { MainActivity.event("heard-err", "err"); release(); }
    }

    private static String best(Bundle b) {
        ArrayList<String> r = b == null ? null : b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
        return r == null || r.isEmpty() ? null : r.get(0);
    }

    /** Done: stops listening; the final words still arrive as "heard". */
    static void finish() { if (rec != null) try { rec.stopListening(); } catch (Exception ignored) { } }

    static void stop() { if (rec != null) { try { rec.cancel(); } catch (Exception ignored) { } release(); } }

    private static void release() { if (rec != null) { try { rec.destroy(); } catch (Exception ignored) { } rec = null; } }
}
