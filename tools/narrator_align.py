# Aligns the LibriVox KJV recording (Michael Armenta, public domain) to verses.
# For each section file it finds where every verse starts and ends, and writes data/narr/NNN.json:
#   {"f": file name, "v": {"b.c.v": [start, end]}, "t": {"b.c.1": [start, end]}  (Psalm titles, when read)}
# Usage: python3 tools/narrator_align.py 57 [58 ...]   (audio is cached in /tmp/narr/audio)
import json, os, re, subprocess, sys, urllib.request
import numpy as np, torch, torchaudio
from ctc_segmentation import ctc_segmentation, CtcSegmentationParameters, prepare_token_list, determine_utterance_segments

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
K = json.load(open(os.path.join(ROOT, "data/kjv.json")))
SRC = open(os.path.join(ROOT, "app.js")).read()
NAMES = json.loads(re.search(r"const NAMES=(\[[^\]]*\])", SRC).group(1))
PST = {int(k): v for k, v in json.loads(re.search(r"const PST=(\{[^}]*\})", SRC).group(1)).items()}
LV = json.load(open("/tmp/lv.json"))["books"][0]["sections"]
AUD = "/tmp/narr/audio"
B = torchaudio.pipelines.WAV2VEC2_ASR_BASE_960H
MODEL = torch.ao.quantization.quantize_dynamic(B.get_model().eval(), {torch.nn.Linear}, dtype=torch.qint8)  # about twice as fast on a CPU
LABELS = list(B.get_labels())
IDX = {c: i for i, c in enumerate(LABELS)}
torch.set_num_threads(2)

ONES = "ZERO ONE TWO THREE FOUR FIVE SIX SEVEN EIGHT NINE TEN ELEVEN TWELVE THIRTEEN FOURTEEN FIFTEEN SIXTEEN SEVENTEEN EIGHTEEN NINETEEN".split()
TENS = "_ _ TWENTY THIRTY FORTY FIFTY SIXTY SEVENTY EIGHTY NINETY".split()
def words(n):
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("" if n % 10 == 0 else " " + ONES[n % 10])
    return ONES[n // 100] + " HUNDRED" + ("" if n % 100 == 0 else " " + words(n % 100))

def norm(t):
    t = t.upper().replace("’", "'").replace("‘", "'")
    t = re.sub(r"[^A-Z']+", " ", t)
    return re.sub(r"\s+", " ", t).strip()

def section_range(title):
    # e.g. "Psalms 1 - 32", "Genesis Ch. 1 - 14", "Jude Ch. 1", "Revelation Ch.1 - 17"
    m = re.match(r"(.+?)\s*(?:Ch\.?)?\s*(\d+)(?:\s*-\s*(\d+))?\s*$", title.strip())
    name = re.sub(r"\s*\bCh\.?$", "", m.group(1).strip()).strip().rstrip(".").strip()
    alias = {"Psalm": "Psalms", "Phillipians": "Philippians", "Song of Solomon": "Song of Songs", "Song of Songs": "Song of Songs"}
    name = alias.get(name, name)
    b = NAMES.index(name)
    return b, int(m.group(2)), int(m.group(3) or m.group(2))

def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "quiet", "-i", path, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()

def emissions(x, chunk=30 * 16000):
    out = []
    with torch.inference_mode():
        for i in range(0, len(x), chunk):
            seg = x[i:i + chunk]
            if len(seg) < 400: break
            e, _ = MODEL(torch.from_numpy(seg)[None])
            out.append(torch.log_softmax(e[0], -1).numpy())
    return np.concatenate(out)

def align(sec_no):
    sec = LV[sec_no - 1]
    fname = os.path.basename(sec["listen_url"])
    path = os.path.join(AUD, fname)
    if not os.path.exists(path):
        os.makedirs(AUD, exist_ok=True)
        urllib.request.urlretrieve("https://archive.org/download/bible_kjv_complete_2001_librivox/" + fname, path)
    b, c1, c2 = section_range(sec["title"])
    x = load(path)
    lpz = emissions(x)
    frame = len(x) / 16000 / lpz.shape[0]
    # Utterances in reading order: an introduction, then for each chapter a heading, (a Psalm title), the verses.
    utts, keys = [], []
    utts.append(f"SECTION {words(sec_no)} OF THE HOLY BIBLE THE KING JAMES VERSION"); keys.append(("intro",))
    for c in range(c1, c2 + 1):
        head = words(c) if b == 18 else "CHAPTER " + words(c)
        if c == c1 and b == 18: head = words(c)
        utts.append(head); keys.append(("head", c))
        for v, text in enumerate(K[b][c - 1], 1):
            if b == 18 and v == 1 and c in PST:
                text = text[PST[c]:]  # Michael Armenta doesn't read the Psalm titles
            utts.append(norm(text)); keys.append(("v", c, v))
    def seg(lp, us):
        cfg = CtcSegmentationParameters()
        cfg.char_list = LABELS; cfg.blank = 0; cfg.space = "|"; cfg.index_duration = frame
        cfg.min_window_size = 8000
        cfg.max_window_size = 32000  # fail instead of running out of memory when text and audio disagree
        toks = [np.array([IDX["|" if ch == " " else ch] for ch in u if ch in IDX or ch == " "]) for u in us]
        gt, begins = prepare_token_list(cfg, toks)
        timings, char_probs, _ = ctc_segmentation(cfg, lp, gt)
        return determine_utterance_segments(cfg, begins, char_probs, timings, us)
    try:
        segs = seg(lpz, utts)
    except Exception as err:
        # Somewhere the reading and the text disagree too much for one pass. Go chapter by chapter
        # instead: each chapter is matched within a window of audio after the previous one, and a
        # chapter that can't be matched is left out (the app reads it with another voice).
        print(sec_no, "whole-section pass failed (", type(err).__name__, "); aligning chapter by chapter", flush=True)
        per_char = len(x) / 16000 / max(1, sum(len(u) for u in utts))
        segs = [(0.0, 0.0, -99.0)] * len(utts)
        pos = 0.0
        groups = []
        for i, k in enumerate(keys):
            if k[0] == "head": groups.append([i])
            elif groups: groups[-1].append(i)
        for g in groups:
            us = [utts[i] for i in g]
            est = sum(len(u) for u in us) * per_char
            for start, span in ((pos, est * 1.6 + 40), (max(0, pos - 30), est * 2.5 + 120)):
                a, z = int(start / frame), int(min(len(x) / 16000, start + span) / frame)
                try:
                    r = seg(lpz[a:z], us)
                except Exception:
                    continue
                for i, (s0, e0, sc) in zip(g, r):
                    segs[i] = (s0 + a * frame, e0 + a * frame, sc)
                pos = segs[g[-1]][1]
                break
            else:
                print(sec_no, "chapter", keys[g[0]][1], "could not be matched; left out", flush=True)
    out = {"f": fname, "dur": round(len(x) / 16000, 2), "v": {}, "t": {}, "q": {}}
    for k, (s, e, score) in zip(keys, segs):
        if k[0] == "v" and score <= -99: continue
        if k[0] == "v":
            out["v"][f"{b}.{k[1]}.{k[2]}"] = [round(s, 2), round(e, 2)]
            out["q"][f"{b}.{k[1]}.{k[2]}"] = round(float(score), 2)
        elif k[0] == "title":
            if score > -2: out["t"][f"{b}.{k[1]}.1"] = [round(s, 2), round(e, 2)]  # only when the title was actually read
    # Check every doubtful verse by listening to it: when the words don't match (the reader skipped or
    # changed it), mark it "not narrated" (x) so the app reads that verse with another voice.
    import difflib
    out["x"] = []
    def heard(s, e):
        a, z = int(max(0, s - .05) / frame), int((e + .1) / frame)
        ids = lpz[a:z].argmax(-1).tolist(); o = []; p = None
        for i in ids:
            if i != p and i != 0: o.append(LABELS[i])
            p = i
        return "".join(o).replace("|", " ").split()
    for k, sc in out["q"].items():
        if sc >= -3: continue
        bb, c, v = map(int, k.split("."))
        t = K[bb][c - 1][v - 1]
        if bb == 18 and v == 1 and c in PST: t = t[PST[c]:]
        r = difflib.SequenceMatcher(None, norm(t).split(), heard(*out["v"][k])).ratio()
        if r < 0.5: out["x"].append(k)
    return out

if __name__ == "__main__":
    if sys.argv[1] == "verify":
        # re-check sections aligned before the check existed: python3 narrator_align.py verify 52 57
        import difflib
        for n in map(int, sys.argv[2:]):
            pth = os.path.join(ROOT, f"data/narr/{n:03d}.json"); o = json.load(open(pth))
            path = os.path.join(AUD, o["f"])
            if not os.path.exists(path): urllib.request.urlretrieve("https://archive.org/download/bible_kjv_complete_2001_librivox/" + o["f"], path)
            x = load(path); lpz = emissions(x); frame = len(x) / 16000 / lpz.shape[0]; o["x"] = []
            for k, sc in o["q"].items():
                if sc >= -3: continue
                bb, c, v = map(int, k.split(".")); t = K[bb][c - 1][v - 1]
                if bb == 18 and v == 1 and c in PST: t = t[PST[c]:]
                s, e = o["v"][k]; a, z = int(max(0, s - .05) / frame), int((e + .1) / frame)
                ids = lpz[a:z].argmax(-1).tolist(); hh = []; pp = None
                for i in ids:
                    if i != pp and i != 0: hh.append(LABELS[i])
                    pp = i
                if difflib.SequenceMatcher(None, norm(t).split(), "".join(hh).replace("|", " ").split()).ratio() < 0.5: o["x"].append(k)
            json.dump(o, open(pth, "w"), separators=(",", ":")); print(n, "not narrated:", o["x"], flush=True)
        sys.exit()
    os.makedirs(os.path.join(ROOT, "data/narr"), exist_ok=True)
    for n in map(int, sys.argv[1:]):
        o = align(n)
        json.dump(o, open(os.path.join(ROOT, f"data/narr/{n:03d}.json"), "w"), separators=(",", ":"))
        q = sorted(o["q"].values())
        print(n, o["f"], len(o["v"]), "verses; not narrated:", o["x"], "; median score", q[len(q) // 2], flush=True)
