# Builds data/promises.json from tools/promises_src.py, checking every reference against data/kjv.json.
import json, re, sys, os
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here)
sys.path.insert(0, here); from promises_src import P
src = open(os.path.join(root, "app.js")).read()
NAMES = json.loads(re.search(r"const NAMES=(\[[^\]]*\])", src).group(1))
ALIAS = {"Psalm": "Psalms", "Song of Solomon": "Song of Songs"}
K = json.load(open(os.path.join(root, "data/kjv.json")))
def book(n):
    n = ALIAS.get(n, n)
    return NAMES.index(n)
def parse(r):
    m = re.fullmatch(r"(.+?) (\d+):(\d+)(?:-(\d+))?", r.strip())
    if not m: raise ValueError("bad ref " + r)
    b = book(m.group(1)); c = int(m.group(2)); v = int(m.group(3)); e = int(m.group(4) or v)
    ch = K[b][c - 1]
    if not (1 <= v <= e <= len(ch)): raise ValueError("out of range " + r)
    return (f"{b}.{c}.{v}" + (f"-{b}.{c}.{e}" if e != v else "")), " ".join(ch[v - 1:e])
out = []; n = 0; show = "-v" in sys.argv
for cat, desc, subs in P:
    S = []
    for title, refs in subs:
        rr = []
        for r in refs.split(";"):
            ref, text = parse(r); rr.append(ref); n += 1
            if show: print(f"[{cat} / {title}] {r.strip()}: {text}")
        assert len(rr) == len(set(rr)), (cat, title)
        S.append({"t": title, "r": rr})
    out.append({"c": cat, "d": desc, "s": S})
json.dump(out, open(os.path.join(root, "data/promises.json"), "w"), separators=(",", ":"))
print(f"{len(out)} categories, {sum(len(c['s']) for c in out)} subjects, {n} promises", file=sys.stderr)
