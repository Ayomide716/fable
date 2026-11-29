"""Timing schedule (src/runaway.json) + sound effects (public/build/runaway-sfx.wav) for the runaway-button video."""
import json, wave
import numpy as np

approach = [1.1, 0.9, 0.7, 0.55, 0.45]   # cursor gets faster and more desperate
t = 1.6; jumps = []; starts = []
for d in approach:
    starts.append(round(t, 3)); t += d; jumps.append(round(t, 3)); t += 0.15
give_up = round(t, 3); t += 0.55              # cursor wiggles: "ugh"
to_yes = round(t, 3); t += 0.65
click = round(t, 3); t += 1.7
code_start = round(t, 3); t += 4.6
end_start = round(t, 3); total = round(t + 3.0, 2)
sched = {"starts": starts, "jumps": jumps, "giveUp": give_up, "toYes": to_yes, "click": click,
         "codeStart": code_start, "endStart": end_start, "total": total}
json.dump(sched, open("src/runaway.json", "w"), indent=1)

sr = 48000; buf = np.zeros(int(sr * (total + 0.5))); rng = np.random.default_rng(3)
def add(at, sig):
    i = int(at * sr); seg = buf[i:i + len(sig)]; seg += sig[:len(seg)]
def whoosh(d=0.24, amp=0.32):
    n = int(sr * d); x = rng.normal(0, 1, n); y = np.empty(n)
    for s in range(0, n, 256):
        k = max(2, int(36 - 32 * s / n)); w = np.ones(k) / k
        y[s:s + 256] = np.convolve(x[max(0, s - k):s + 256 + k], w, "same")[min(s, k):min(s, k) + len(y[s:s + 256])]
    env = np.sin(np.linspace(0, np.pi, n)) ** 2
    return y * env * amp / (np.abs(y).max() + 1e-9)
def click_snd(amp=0.45):
    n = int(sr * 0.03); return rng.normal(0, 1, n) * np.exp(-np.linspace(0, 9, n)) * amp
def sparkle():
    n = int(sr * 1.0); tt = np.arange(n) / sr; s = np.zeros(n)
    for f, st in [(1568, 0), (2093, 0.06), (2637, 0.12), (3136, 0.18)]:
        m = tt >= st; s[m] += np.sin(2 * np.pi * f * (tt[m] - st)) * np.exp(-(tt[m] - st) * 6) * 0.12
    return s
for j in jumps: add(j - 0.06, whoosh())
add(click, click_snd()); add(click + 0.03, sparkle())
add(code_start, whoosh(0.35, 0.25)); add(end_start, whoosh(0.35, 0.25))
with wave.open("public/build/runaway-sfx.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes((np.clip(buf, -1, 1) * 32767).astype(np.int16).tobytes())
print(json.dumps(sched))
