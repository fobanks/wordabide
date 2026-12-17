package io.github.fobanks.wordabide;

import android.content.Context;
import android.content.SharedPreferences;

import org.json.JSONArray;
import org.json.JSONObject;

/**
 * What the car shows (reading plans, playlists, the promise for today), sent by the WordAbide page whenever it
 * changes, and the readings finished in the car, collected by the page the next time it opens.
 */
final class CarData {
    private CarData() { }
    private static SharedPreferences prefs(Context c) { return c.getSharedPreferences("car", Context.MODE_PRIVATE); }

    static void save(Context c, String json) {
        if (json == null || json.length() > 2_000_000) return;
        try { new JSONObject(json); } catch (Exception e) { return; }
        prefs(c).edit().putString("data", json).apply();
        CarService.dataChanged();
    }

    static JSONObject get(Context c) {
        try { return new JSONObject(prefs(c).getString("data", "{}")); } catch (Exception e) { return new JSONObject(); }
    }

    static synchronized void addDone(Context c, String plan, int day) {
        try {
            JSONArray a = new JSONArray(prefs(c).getString("done", "[]"));
            a.put(new JSONObject().put("p", plan).put("d", day));
            prefs(c).edit().putString("done", a.toString()).apply();
        } catch (Exception ignored) { }
    }

    /** Returns the finished readings and forgets them. */
    static synchronized String takeDone(Context c) {
        String s = prefs(c).getString("done", "[]");
        prefs(c).edit().putString("done", "[]").apply();
        return s;
    }
}
