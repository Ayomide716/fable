"""Sound effects for the explainer videos, timed from src/<name>.json. Usage: python3 scripts/make_sfx.py comparison|facts"""
import json, sys, wave
import numpy as np
sr = 48000; rng = np.random.default_rng(11)
def whoosh(d=0.35, amp=0.28):
    n = int(sr * d); x = rng.normal(0, 1, n); y = np.empty(n)
    for s in range(0, n, 256):
        k = max(2, int(40 - 34 * s / n)); w = np.ones(k) / k
        seg = np.convolve(x[max(0, s - k):s + 256 + k], w, 'same'); off = min(s, k); y[s:s + 256] = seg[off:off + len(y[s:s + 256])]
    return y * np.sin(np.linspace(0, np.pi, n)) ** 2 * amp / (np.abs(y).max() + 1e-9)
def impact(amp=0.6):
    n = int(sr * 1.2); t = np.arange(n) / sr
    boom = np.sin(2 * np.pi * (55 * t + 40 * (1 - np.exp(-t * 8)) / 8)) * np.exp(-t * 3.2)
    hit = rng.normal(0, 1, n) * np.exp(-t * 40) * 0.4
    return (boom + hit) * amp
def riser(d=1.0, amp=0.18):
    n = int(sr * d); t = np.arange(n) / sr
    noise = np.convolve(rng.normal(0, 1, n), np.ones(20) / 20, 'same'); tone = np.sin(2 * np.pi * np.cumsum(200 + t / d * 900) / sr) * 0.4
    return (noise * 0.6 + tone) * (t / d) ** 2 * amp
def pop(amp=0.25):
    n = int(sr * 0.12); t = np.arange(n) / sr
    return np.sin(2 * np.pi * (900 - 2500 * t) * t) * np.exp(-t * 35) * amp
def tick(amp=0.12):
    n = int(sr * 0.02); return rng.normal(0, 1, n) * np.exp(-np.linspace(0, 10, n)) * amp
name = sys.argv[1]; T = json.load(open(f'src/{name}.json'))
buf = np.zeros(int(sr * (T['total'] + 1)))
def add(at, sig):
    i = int(at * sr); seg = buf[i:i + len(sig)]; seg += sig[:len(seg)]
if name == 'comparison':
    for i, s in enumerate(T['starts']):
        add(s - 0.1, whoosh())
        for k in range(10): add(s + 0.2 + k * 0.11, tick(0.06 + 0.01 * i))
    add(T['starts'][-1] - 1.0, riser()); add(T['starts'][-1] + 0.25, impact())
    add(T['punch'], whoosh(0.5, 0.3)); add(T['end'], whoosh(0.4, 0.22))
else:
    for s in T['starts']: add(s - 0.1, whoosh()); add(s + 0.55, pop())
    add(T['end'], whoosh(0.5, 0.25))
with wave.open(f'public/build/{name}-sfx.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(buf, -1, 1) * 32767).astype(np.int16).tobytes())
print('wrote', name)
