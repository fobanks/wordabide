#!/usr/bin/env python3
"""Composes and synthesises WordAbide's background music (original pieces, no samples or recordings used).

Every note, echo and reverb wraps round the end of the piece, so each track loops with no seam. The files hold
a little of the loop before and after it (PRE/POST) because MP3 adds padding; the app loops an exact LEN inside.
Usage: python3 tools/make_music.py   (needs numpy and ffmpeg)
"""
import numpy as np, subprocess, os, re
SR = 44100; BEAT = 1.0; BARS = 32; LEN = BARS * 4 * BEAT; N = int(SR * LEN); PRE, POST = 0.5, 1.0
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../data/music")
rng = np.random.default_rng(7)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
NOTE = {"C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
def M(s):  # "F#4" -> midi
    k = NOTE[s[0]] + (1 if "#" in s else -1 if "b" in s[1:] else 0); return k + 12 * (int(s[-1]) + 1)

def add(buf, t, sig, pan=0.0, g=1.0):
    i = (int(t * SR) + np.arange(len(sig))) % N
    a = (pan + 1) * np.pi / 4
    np.add.at(buf[0], i, sig * g * np.cos(a)); np.add.at(buf[1], i, sig * g * np.sin(a))

def piano(m, dur, vel=.6):  # soft felt piano
    f = hz(m); T = min(9.0, 3.2 + dur + (72 - m) * .05); t = np.arange(int(T * SR)) / SR; y = np.zeros_like(t)
    for k in range(1, 9):
        fk = f * k * np.sqrt(1 + 0.0004 * k * k)
        if fk > 9000: break
        amp = (1 / k ** (2.1 - .5 * vel)) * (1 if k != 7 else .3); dec = (.55 + .33 * k) * (f / 262) ** .45
        for d in (-.35, .35): y += .5 * amp * np.sin(2 * np.pi * (fk + d * .4) * t + rng.uniform(0, 6.28)) * np.exp(-dec * t)
    y *= 1 - np.exp(-t / .006); rel = dur + 1.2
    y *= np.where(t > rel, np.exp(-(t - rel) / .5), 1); y[-2000:] *= np.linspace(1, 0, 2000)
    return y * vel

def harp(m, dur, vel=.6):
    f = hz(m); T = 5.0; t = np.arange(int(T * SR)) / SR; y = np.zeros_like(t)
    for k in range(1, 11):
        if f * k > 10000: break
        amp = abs(np.sin(np.pi * k * .37)) / k ** 1.5; y += amp * np.sin(2 * np.pi * f * k * t) * np.exp(-(.75 + .42 * k) * (f / 262) ** .5 * t)
    y *= 1 - np.exp(-t / .0025); y[-4000:] *= np.linspace(1, 0, 4000); return y * vel

def env(n, a, r):
    e = np.ones(n); A, R_ = int(a * SR), int(r * SR); e[:A] = np.sin(np.linspace(0, np.pi / 2, A)) ** 2; e[-R_:] *= np.cos(np.linspace(0, np.pi / 2, R_)) ** 2; return e

def pad(m, dur, bright=3.0, a=1.6, r=2.4):  # warm string-like pad, stereo pair
    n = int((dur + r) * SR); t = np.arange(n) / SR; f = hz(m); out = []
    for side in (0, 1):
        y = np.zeros(n)
        for d in rng.uniform(-5, 5, 3):
            fd = f * 2 ** (d / 1200); vib = .0016 * np.sin(2 * np.pi * rng.uniform(.12, .3) * t + rng.uniform(0, 6)); ph = 2 * np.pi * np.cumsum(fd * (1 + vib)) / SR; p0 = rng.uniform(0, 6.28)
            for k in range(1, 9):
                if fd * k > 5000: break
                y += np.sin(k * ph + p0 * k) / k * np.exp(-(k - 1) / bright)
        out.append(y * env(n, a, r) / 3)
    return out

def flute(m, dur, vel=.6):
    n = int((dur + .5) * SR); t = np.arange(n) / SR; f = hz(m); v = .004 * np.clip((t - .5) / .8, 0, 1) * np.sin(2 * np.pi * 4.6 * t)
    ph = 2 * np.pi * np.cumsum(f * (1 + v)) / SR; y = np.sin(ph) + .22 * np.sin(2 * ph) + .07 * np.sin(3 * ph)
    return y * env(n, .16, .45) * vel

def addpad(buf, t, m, dur, g, **k):
    l, r = pad(m, dur, **k); i = (int(t * SR) + np.arange(len(l))) % N; np.add.at(buf[0], i, l * g); np.add.at(buf[1], i, r * g)

def reverb(buf, wet, rt=3.6, damp=3200):
    n = int(rt * SR * 1.2); t = np.arange(n) / SR; out = []
    for ch in range(2):
        ir = rng.standard_normal(n) * np.exp(-6.9 * t / rt) * (1 - np.exp(-t / .02)); I = np.fft.rfft(ir, N); f = np.fft.rfftfreq(N, 1 / SR)
        I *= 1 / np.sqrt(1 + (f / damp) ** 4) * (f / np.sqrt(f * f + 150 ** 2)); I /= np.sqrt(np.mean(np.abs(I) ** 2))
        src = .75 * buf[ch] + .25 * buf[1 - ch]; out.append(buf[ch] * (1 - wet * .4) + wet * np.fft.irfft(np.fft.rfft(src) * I, N))
    return np.array(out)

def finish(buf, name, lp=7500, wet=.5, rt=3.6):
    y = reverb(buf, wet, rt); f = np.fft.rfftfreq(N, 1 / SR); H = (f / np.sqrt(f * f + 45 ** 2)) / np.sqrt(1 + (f / lp) ** 6)
    y = np.array([np.fft.irfft(np.fft.rfft(c) * H, N) for c in y]); rms = np.sqrt(np.mean(y ** 2)); y *= 10 ** (-23 / 20) / rms
    y = np.tanh(y * 1.05) / 1.05; a = np.arange(-int(PRE * SR), N + int(POST * SR)) % N; w = y[:, a].T.astype("<f4")
    p = os.path.join(OUT, name + ".mp3")
    src = ["-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-"]
    r = subprocess.run(["ffmpeg", "-nostats", *src, "-af", "ebur128=framelog=quiet", "-f", "null", "-"], input=w.tobytes(), capture_output=True).stderr.decode()
    lufs = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", r)[-1]); w = (w * 10 ** ((-23 - lufs) / 20)).astype("<f4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", *src, "-af", "aresample=32000", "-b:a", "80k", "-map_metadata", "-1", p], input=w.tobytes(), check=True)
    print(name, os.path.getsize(p) // 1024, "KB, was", lufs, "LUFS, peak now", round(float(np.abs(w).max()), 2))

def melody(buf, bars, fn, g, pan=.1, swell=True):
    for b, notes in enumerate(bars):
        for (bt, nm, d) in notes:
            v = .55 + rng.uniform(-.06, .06) + (.08 if bt == 0 else 0)
            add(buf, b * 4 + bt + rng.uniform(-.018, .022), fn(M(nm), d, v), pan, g)

# 1. Still waters: felt piano, D major
def still_waters():
    b = np.zeros((2, N)); D, A, Bm, G, DF, Em, As = "D3 A3 D4 F#4", "C#3 A3 C#4 E4", "B2 F#3 A3 D4", "G2 D3 B3 D4", "F#2 D3 A3 D4", "E2 B2 G3 D4", "A2 E3 A3 D4"
    ch = [D, A, Bm, G, DF, G, Em, As, Bm, G, D, A, G, DF, Em, As, D, A, Bm, G, DF, G, Em, As, G, DF, Em, Bm, G, A, D, D]
    for i, c in enumerate(ch):
        n = [M(x) for x in c.split()]; pat = [0, 1, 2, 3, 2, 1] if i % 4 != 3 else [0, 1, 2, 3]
        for j, k in enumerate(pat): add(b, i * 4 + j * (4 / 6 if len(pat) == 6 else 1) + rng.uniform(-.015, .02), piano(n[k], 1.6 if j else 3.5, .34 if j else .46), -.25 + .12 * k, .8)
        for m in n[1:]: addpad(b, i * 4 - .6, m, 4.2, .035, bright=1.2)
    mel = [[(0, "F#5", 2), (2, "E5", 1), (3, "D5", 1)], [(0, "E5", 3)], [(0, "D5", 2), (2, "F#5", 2)], [(0, "B4", 3)], [(0, "A4", 1), (1, "D5", 1), (2, "F#5", 2)], [(0, "G5", 2), (2, "F#5", 2)], [(0, "E5", 3)], [],
           [(0, "F#5", 2), (2, "A5", 2)], [(0, "G5", 2), (2, "D5", 2)], [(0, "F#5", 3)], [(0, "E5", 2), (2, "C#5", 2)], [(0, "D5", 1), (1, "B4", 1), (2, "D5", 2)], [(0, "F#5", 2), (2, "D5", 2)], [(0, "E5", 2), (2, "G5", 1), (3, "F#5", 1)], [(0, "E5", 4)],
           [], [(2, "A4", 2)], [(0, "D5", 3)], [(2, "B4", 1), (3, "D5", 1)], [(0, "F#5", 3)], [(2, "D5", 2)], [(0, "E5", 2), (2, "B4", 2)], [(0, "D5", 2), (2, "E5", 2)],
           [(0, "G5", 2), (2, "B5", 2)], [(0, "A5", 2), (2, "F#5", 2)], [(0, "G5", 2), (2, "E5", 2)], [(0, "F#5", 3)], [(0, "D5", 1), (1, "E5", 1), (2, "G5", 2)], [(0, "F#5", 2), (2, "E5", 2)], [(0, "D5", 4)], []]
    melody(b, mel, piano, 1.0); finish(b, "still-waters", 6500, .5)

# 2. Morning light: warm strings with a soft flute, F major
def morning_light():
    b = np.zeros((2, N)); F, C, Dm, Bb, Am, Gm, Cs = "F2 C3 A3 C4 F4", "E2 C3 G3 C4 E4", "D2 A2 F3 C4 F4", "Bb2 F3 Bb3 D4 F4", "A2 E3 A3 C4 E4", "G2 D3 Bb3 D4 F4", "C3 G3 C4 F4 G4"
    ch = [F, F, C, C, Dm, Dm, Bb, Bb, F, F, Am, Am, Bb, Bb, Cs, C, Dm, Dm, Bb, Bb, F, F, C, C, Bb, Bb, Gm, Gm, Cs, C, F, F]
    i = 0
    while i < BARS:
        j = i + 1
        while j < BARS and ch[j] == ch[i]: j += 1
        for q, x in enumerate(ch[i].split()): addpad(b, i * 4 - .8, M(x), (j - i) * 4, .16 if q else .2, bright=2.4 if q > 1 else 1.4, a=2.0, r=2.8)
        i = j
    mel = [[], [(0, "C5", 2), (2, "F5", 2)], [(0, "E5", 4)], [(1, "D5", 1), (2, "C5", 2)], [(0, "D5", 2), (2, "F5", 2)], [(0, "A5", 4)], [(0, "G5", 2), (2, "F5", 2)], [(0, "D5", 3)],
           [], [(0, "F5", 2), (2, "A5", 2)], [(0, "C6", 4)], [(0, "A5", 2), (2, "G5", 2)], [(0, "F5", 4)], [(0, "D5", 2), (2, "F5", 2)], [(0, "G5", 4)], [(0, "E5", 3)],
           [], [(0, "D5", 2), (2, "E5", 2)], [(0, "F5", 4)], [(2, "D5", 2)], [(0, "C5", 4)], [(2, "A4", 2)], [(0, "C5", 2), (2, "E5", 2)], [(0, "G5", 4)],
           [(0, "F5", 2), (2, "D5", 2)], [(0, "Bb4", 4)], [(0, "D5", 2), (2, "G5", 2)], [(0, "F5", 4)], [(0, "F5", 2), (2, "G5", 2)], [(0, "E5", 4)], [(0, "F5", 4)], []]
    melody(b, mel, flute, .3, .12); finish(b, "morning-light", 6000, .55, 4.2)

# 3. Night watch: deep, slow pads with a few distant bells, no tune
def night_watch():
    b = np.zeros((2, N)); ch = ["A2 E3 A3 B3 E4", "F2 C3 A3 C4 E4", "C3 G3 C4 D4 G4", "G2 D3 G3 B3 D4", "A2 E3 G3 C4 E4", "F2 C3 G3 A3 C4", "D3 A3 C4 F4 A4", "E2 B2 G3 B3 E4"]
    for i, c in enumerate(ch):
        for q, x in enumerate(c.split()): addpad(b, i * 16 - 2.5, M(x), 16, .2 if q else .26, bright=1.3 if q < 3 else .9, a=5, r=6)
    pent = [M(x) for x in "A4 C5 D5 E5 G5 A5".split()]; tones = [[0, 3, 5], [0, 1, 3], [1, 2, 4], [2, 4, 4], [0, 1, 3], [0, 1, 1], [0, 2, 5], [3, 4, 3]]
    for i in range(16): add(b, i * 8 + rng.uniform(1.5, 5), piano(pent[tones[i // 2][rng.integers(3)]], 3, .4), rng.uniform(-.6, .6), .35)
    finish(b, "night-watch", 4500, .75, 5.5)

# 4. Psalm harp: plucked strings, G major
def psalm_harp():
    b = np.zeros((2, N)); G, C, D, Em, Am, GB = "G2 D3 G3 B3 D4 G4", "C3 G3 C4 E4 G4 C5", "D3 A3 D4 F#4 A4 D5", "E3 B3 E4 G4 B4 E5", "A2 E3 A3 C4 E4 A4", "B2 G3 B3 D4 G4 B4"
    ch = [G, Em, C, D, G, GB, C, D, Em, C, G, D, Em, C, Am, D, G, Em, C, D, G, GB, C, D, C, GB, Am, Em, C, D, G, G]
    for i, c in enumerate(ch):
        n = [M(x) for x in c.split()]; pat = [0, 1, 2, 3, 4, 3, 2, 1] if i % 8 != 7 else [0, 1, 2, 3, 4, 5]
        for j, k in enumerate(pat): add(b, i * 4 + j * .5 + rng.uniform(-.012, .015), harp(n[k], 1, .5 if j == 0 else .33 + .03 * k), -.35 + .13 * k, .8)
        addpad(b, i * 4 - .5, n[1], 4.2, .03, bright=1)
    mel = [[(0, "B4", 2), (2, "D5", 2)], [(0, "E5", 3)], [(0, "G5", 2), (2, "E5", 2)], [(0, "D5", 3)], [(0, "D5", 1), (1, "E5", 1), (2, "G5", 2)], [(0, "D5", 3)], [(0, "E5", 2), (2, "C5", 2)], [(0, "D5", 2)],
           [(0, "G5", 2), (2, "B5", 2)], [(0, "G5", 2), (2, "E5", 2)], [(0, "D5", 3)], [(0, "A4", 2), (2, "D5", 2)], [(0, "E5", 2), (2, "G5", 2)], [(0, "E5", 3)], [(0, "C5", 2), (2, "E5", 2)], [(0, "D5", 2)],
           [], [(0, "B4", 2)], [(2, "E5", 2)], [(0, "D5", 3)], [], [(0, "G5", 2)], [(0, "E5", 2), (2, "G5", 2)], [(0, "A5", 3)],
           [(0, "G5", 2), (2, "E5", 2)], [(0, "D5", 3)], [(0, "C5", 1), (1, "E5", 1), (2, "A5", 2)], [(0, "G5", 3)], [(0, "E5", 2), (2, "C5", 2)], [(0, "A4", 2), (2, "D5", 2)], [(0, "G4", 4)], []]
    melody(b, mel, harp, 1.15, .15); finish(b, "psalm-harp", 8000, .45)

os.makedirs(OUT, exist_ok=True)
for f in (still_waters, morning_light, night_watch, psalm_harp): f()
