# Merges data/narr/NNN.json (from narrator_align.py) into data/narrator.json, which the app loads.
# Format: {"base": url, "s": {sec: [file, bytes, seconds, book, firstChapter, lastChapter]}, "v": {book: {chapter: [sec, start, end] per verse}}}
# After changing data/narrator.json, raise "narrator" in DV in sw.js so phones fetch the new copy.
import json, os, re, glob, urllib.request
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = "https://archive.org/download/bible_kjv_complete_2001_librivox/"
LV = json.load(open("/tmp/lv.json"))["books"][0]["sections"]
SZ = "/tmp/narr/sizes.json"
sizes = json.load(open(SZ)) if os.path.exists(SZ) else {}
import sys; sys.path.insert(0, os.path.join(ROOT, "tools"))
src = open(os.path.join(ROOT, "app.js")).read()
NAMES = json.loads(re.search(r"const NAMES=(\[[^\]]*\])", src).group(1))
out = {"base": BASE, "reader": "Michael Armenta", "s": {}, "v": {}}
for p in sorted(glob.glob(os.path.join(ROOT, "data/narr/*.json"))):
    n = int(os.path.basename(p)[:3]); d = json.load(open(p))
    if d["f"] not in sizes:
        req = urllib.request.Request(BASE + d["f"], method="HEAD"); sizes[d["f"]] = int(urllib.request.urlopen(req).headers["Content-Length"])
    keys = sorted(d["v"], key=lambda k: tuple(map(int, k.split("."))))
    b = int(keys[0].split(".")[0]); cs = sorted({int(k.split(".")[1]) for k in keys})
    out["s"][str(n)] = [d["f"], sizes[d["f"]], round(d["dur"]), b, cs[0], cs[-1]]
    for k in keys:
        bb, c, v = map(int, k.split("."))
        ch = out["v"].setdefault(str(bb), {}).setdefault(str(c), [])
        while len(ch) < v: ch.append(None)
        if k in d.get("x", []): continue  # the reader skipped this verse; the app uses another voice
        s, e = d["v"][k]; ch[v - 1] = [n, s, e]
json.dump(sizes, open(SZ, "w"))
json.dump(out, open(os.path.join(ROOT, "data/narrator.json"), "w"), separators=(",", ":"))
books = sorted({int(b) for b in out["v"]})
print(len(out["s"]), "sections,", sum(len(c) for b in out["v"].values() for c in b.values()), "verses,", len(books), "books:", ", ".join(NAMES[b] for b in books))
