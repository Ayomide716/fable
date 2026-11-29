"""Generate the step schedule (src/build-<id>.json) and typing-click track for a 'build it' video.
Usage: python3 scripts/make_build.py <id>   (steps are defined in PROJECTS below)"""
import json, sys, random, wave
import numpy as np

PROJECTS = {
 "neon-text": {
  "hook": "Build this neon sign in 20 seconds 👇",
  "steps": [
   {"file":"index.html","caption":"Add the HTML","dur":1.4,"code":'<h1 class="neon">Coding Wizard</h1>'},
   {"file":"style.css","caption":"Make it big & white","dur":2.6,"code":".neon {\n  font-family: sans-serif;\n  font-size: 64px;\n  color: #fff;\n}"},
   {"file":"style.css","caption":"Add the neon glow","dur":4.2,"code":".neon {\n  text-shadow:\n    0 0 5px #fff,\n    0 0 10px #fff,\n    0 0 20px #ff00de,\n    0 0 40px #ff00de,\n    0 0 80px #ff00de;\n}"},
   {"file":"style.css","caption":"Make it flicker","dur":4.6,"code":".neon {\n  animation: flicker 3s linear infinite;\n}\n@keyframes flicker {\n  0%, 18%, 22%, 25%, 53%, 57%, 100% { opacity: 1; }\n  20%, 24%, 55% { opacity: 0.2; }\n}"},
  ],
 },
}

pid = sys.argv[1]
P = PROJECTS[pid]
t, pause, sched, clicks = 2.0, 0.55, [], []
for s in P["steps"]:
    n = len(s["code"]); start, end = t, t + s["dur"]
    sched.append({**s, "start": round(start, 3), "end": round(end, 3)})
    clicks += [start + (i + 1) / n * s["dur"] for i, ch in enumerate(s["code"]) if not ch.isspace()]
    t = end + pause
end_start = round(t + 0.7, 2)
total = round(end_start + 5.5, 2)
json.dump({"id": pid, "hook": P["hook"], "steps": sched, "typingEnd": round(t, 3), "endStart": end_start, "total": total},
          open(f"src/build-{pid}.json", "w"), indent=1)
random.seed(7); sr = 48000
buf = np.zeros(int(sr * (total + 0.5)))
for c in clicks:
    i = int(c * sr); L = int(0.018 * sr)
    env = np.exp(-np.linspace(0, 7, L)); noise = np.convolve(np.random.default_rng(int(c * 1000)).normal(0, 1, L), np.ones(6) / 6, "same")
    seg = buf[i:i + L]; seg += (noise * env * random.uniform(0.10, 0.18))[:len(seg)]
with wave.open(f"public/build/clicks-{pid}.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(buf, -1, 1) * 32767).astype(np.int16).tobytes())
print(pid, "typing ends", round(t, 2), "end card at", end_start, "total", total)
