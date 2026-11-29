// "I made the 'No' button impossible to click" — the page in the video mirrors out/runaway.html (tested in a browser).
import React, { useEffect, useState } from 'react';
import {
  AbsoluteFill,
  Audio,
  Easing,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import S from './runaway.json';

export const RUN_FPS = 30;
export const RUN_SECONDS = S.total;
const DISPLAY = 'RunDisplay';
const BOLD = 'RunBold';
const MONO = 'RunMono';

// Browser window + card geometry (canvas px)
const WIN = { x: 50, y: 330, w: 980, h: 1180 };
const BAR = 72;
const CARD = { w: 780, h: 660, x: 150, y: WIN.y + BAR + (WIN.h - BAR - 660) / 2 };
const K = 1.85; // scale of the real page (420px card -> 780px)

// Where "No" sits (left%, top% of the card) and what it says after each dodge — same labels as the real page
const NO_POS: [number, number][] = [[58, 60], [8, 24], [66, 30], [12, 76], [50, 78], [50, 40]];
const NO_LABELS = ['No', 'Are you sure?', 'Really?', 'Nope 😂', 'Try again', 'Not happening'];
const YES_POS: [number, number] = [22, 60];
const CAPTIONS = ['attempt 1', 'attempt 2', 'ok come on…', 'BRO 💀', '😭😭😭'];

const useFonts = () => {
  const [h] = useState(() => delayRender('runaway fonts'));
  useEffect(() => {
    Promise.all(
      [
        new FontFace(DISPLAY, `url(${staticFile('fonts/InterDisplay-Bold.otf')})`, { weight: '700' }),
        new FontFace(BOLD, `url(${staticFile('fonts/Inter-Bold.otf')})`, { weight: '700' }),
        new FontFace(MONO, `url(${staticFile('fonts/JetBrainsMono-Regular.woff2')})`, { weight: '400' }),
      ].map((f) => f.load().then((l) => document.fonts.add(l))),
    )
      .catch(() => undefined)
      .finally(() => continueRender(h));
  }, [h]);
};

const ease = Easing.inOut(Easing.cubic);
const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
const cardPt = (l: number, t: number, dx = 40, dy = 40) => [CARD.x + (l / 100) * CARD.w + dx, CARD.y + (t / 100) * CARD.h + dy] as const;

// How many dodges have happened by time t, and the No button's animated position (CSS transition .15s)
const dodgesAt = (t: number) => S.jumps.filter((j) => t >= j).length;
const noPos = (t: number): [number, number] => {
  const n = dodgesAt(t);
  if (n === 0) return NO_POS[0];
  const p = Math.min(1, (t - S.jumps[n - 1]) / 0.15);
  const [a, b] = [NO_POS[n - 1], NO_POS[n]];
  return [lerp(a[0], b[0], ease(p)), lerp(a[1], b[1], ease(p))];
};

// Cursor path
const START: [number, number] = [880, 1440];
const cursorAt = (t: number): [number, number] => {
  let pos: [number, number] = START;
  for (let k = 0; k < S.starts.length; k++) {
    const target = cardPt(NO_POS[k][0], NO_POS[k][1]) as unknown as [number, number];
    if (t < S.starts[k]) return pos;
    if (t <= S.jumps[k]) {
      const p = ease((t - S.starts[k]) / (S.jumps[k] - S.starts[k]));
      return [lerp(pos[0], target[0], p), lerp(pos[1], target[1], p)];
    }
    pos = target;
  }
  if (t < S.toYes) {
    // giving up: a frustrated little wiggle
    const w = (t - S.giveUp) * 30;
    return [pos[0] + Math.sin(w) * 16, pos[1] + Math.cos(w * 1.3) * 10];
  }
  const yes = cardPt(YES_POS[0], YES_POS[1], 60, 40) as unknown as [number, number];
  const p = ease(Math.min(1, (t - S.toYes) / (S.click - S.toYes)));
  return [lerp(pos[0], yes[0], p), lerp(pos[1], yes[1], p)];
};

const Cursor: React.FC<{ x: number; y: number; pressed: boolean }> = ({ x, y, pressed }) => (
  <svg width="64" height="64" viewBox="0 0 24 24" style={{ position: 'absolute', left: x, top: y, transform: `scale(${pressed ? 0.82 : 1})`, transformOrigin: '0 0', filter: 'drop-shadow(0 3px 6px rgba(0,0,0,.45))' }}>
    <path d="M3 2 L3 19 L7.5 14.8 L10.4 21.3 L13.2 20.1 L10.4 13.7 L16.5 13.7 Z" fill="white" stroke="black" strokeWidth="1.3" strokeLinejoin="round" />
  </svg>
);

const Btn: React.FC<{ label: string; left: number; top: number; bg: string; color: string; scale?: number; z?: number; opacity?: number }> = ({ label, left, top, bg, color, scale = 1, z = 1, opacity = 1 }) => (
  <div
    style={{
      position: 'absolute', left: `${left}%`, top: `${top}%`, zIndex: z, background: bg, color, borderRadius: 12 * K, whiteSpace: 'nowrap',
      fontFamily: BOLD, fontWeight: 700, fontSize: 18 * K, padding: `${12 * K}px ${28 * K}px`, transform: `scale(${scale})`, opacity,
    }}
  >
    {label}
  </div>
);

const Confetti: React.FC<{ x: number; y: number; since: number }> = ({ x, y, since }) => {
  if (since < 0 || since > 2.2) return null;
  const colors = ['#22c55e', '#facc15', '#3b82f6', '#ec4899', '#f97316'];
  return (
    <>
      {Array.from({ length: 70 }).map((_, i) => {
        const ang = random(`a${i}`) * Math.PI * 2;
        const v = 500 + random(`v${i}`) * 900;
        const px = x + Math.cos(ang) * v * since;
        const py = y + Math.sin(ang) * v * since * 0.8 + 900 * since * since;
        return (
          <div key={i} style={{ position: 'absolute', left: px, top: py, width: 16, height: 26, background: colors[i % colors.length], borderRadius: 3, transform: `rotate(${since * 720 * (random(`r${i}`) - 0.5)}deg)`, opacity: 1 - since / 2.2 }} />
        );
      })}
    </>
  );
};

const Page: React.FC<{ t: number; thanks: boolean }> = ({ t, thanks }) => {
  const n = dodgesAt(t);
  const [nl, nt] = noPos(t);
  const yesScale = 1 + n * 0.25;
  const since = t - S.click;
  const gone = interpolate(since, [0, 0.25], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', left: CARD.x, top: CARD.y, width: CARD.w, height: CARD.h, background: '#fff', borderRadius: 20 * K, overflow: 'hidden', boxShadow: '0 30px 90px rgba(0,0,0,.45)', textAlign: 'center' }}>
      <div style={{ fontFamily: BOLD, fontWeight: 700, fontSize: 26 * K, color: '#111', margin: `${48 * K}px ${20 * K}px 0`, lineHeight: 1.2 }}>
        {thanks ? 'Thanks for following! 😈' : 'Will you follow @web_wizard6? 🧙‍♂️'}
      </div>
      {(!thanks || since < 0.25) && (
        <>
          <Btn label={NO_LABELS[n]} left={nl} top={nt} bg="#e5e7eb" color="#111" opacity={thanks ? gone : 1} />
          <Btn label="Yes" left={YES_POS[0]} top={YES_POS[1]} bg="#22c55e" color="#fff" scale={yesScale * (thanks ? 1 + 0.2 * (1 - gone) : 1)} z={2} opacity={thanks ? gone : 1} />
        </>
      )}
    </div>
  );
};

// JS highlighting for the code reveal
const CODE = [
  "no.addEventListener('mouseover', () => {",
  "  no.style.left = Math.random() * 70 + '%';",
  "  no.style.top = Math.random() * 70 + 15 + '%';",
  '});',
];
const jsTokens = (line: string) => {
  const out: { t: string; c: string }[] = [];
  const re = /('[^']*')|(\d+)|(=>)|(\.?[a-zA-Z_]+)(?=\()|(\.[a-zA-Z_]+)|([a-zA-Z_]+)|(\s+)|(.)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    if (m[1]) out.push({ t: m[1], c: '#ce9178' });
    else if (m[2]) out.push({ t: m[2], c: '#b5cea8' });
    else if (m[3]) out.push({ t: m[3], c: '#569cd6' });
    else if (m[4]) out.push({ t: m[4], c: '#dcdcaa' });
    else if (m[5]) out.push({ t: m[5], c: '#9cdcfe' });
    else if (m[6]) out.push({ t: m[6], c: m[6] === 'Math' ? '#4ec9b0' : '#9cdcfe' });
    else out.push({ t: m[0], c: '#d4d4d4' });
  }
  return out;
};
const CodeView: React.FC<{ since: number }> = ({ since }) => {
  const total = CODE.join('\n').length;
  let chars = Math.round(Math.min(1, since / 1.8) * total);
  return (
    <div style={{ position: 'absolute', left: WIN.x + 40, right: 1080 - WIN.x - WIN.w + 40, top: CARD.y + 120, background: '#1e1e1e', borderRadius: 22, padding: '36px 34px', fontFamily: MONO, fontSize: 27, lineHeight: '50px', whiteSpace: 'pre', boxShadow: '0 30px 80px rgba(0,0,0,.5)' }}>
      {CODE.map((ln, i) => {
        const shown = Math.max(0, Math.min(ln.length, chars));
        chars -= ln.length + 1;
        let left = shown;
        return (
          <div key={i} style={{ minHeight: 52 }}>
            {jsTokens(ln).map((tk, j) => {
              if (left <= 0) return null;
              const part = tk.t.slice(0, left);
              left -= tk.t.length;
              return <span key={j} style={{ color: tk.c }}>{part}</span>;
            })}
          </div>
        );
      })}
    </div>
  );
};

const Title: React.FC<{ text: string; size?: number; top?: number }> = ({ text, size = 64, top = 165 }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: f, fps, config: { damping: 14, stiffness: 220 } });
  return (
    <div style={{ position: 'absolute', top, left: 50, right: 50, textAlign: 'center', fontFamily: DISPLAY, fontWeight: 700, fontSize: size, color: 'white', letterSpacing: -1.5, lineHeight: 1.1, opacity: p, transform: `scale(${0.85 + 0.15 * p})` }}>
      {text}
    </div>
  );
};

export const Runaway: React.FC = () => {
  useFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const at = (s: number) => Math.round(s * fps);
  const inCode = t >= S.codeStart && t < S.endStart;
  const thanks = t >= S.click;
  const [cx, cy] = cursorAt(t);
  const pressed = t >= S.click - 0.05 && t < S.click + 0.12;
  const yesCenter = cardPt(YES_POS[0], YES_POS[1], 80, 40);
  const fadeCode = interpolate(t, [S.codeStart, S.codeStart + 0.3], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  return (
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 80% 50% at 50% 55%, #1b2333 0%, #0b0d12 70%)' }}>
      {/* browser window */}
      <div style={{ position: 'absolute', left: WIN.x, top: WIN.y, width: WIN.w, height: WIN.h, borderRadius: 28, overflow: 'hidden', background: '#0f1117', boxShadow: '0 40px 100px rgba(0,0,0,.6), 0 0 0 2px rgba(255,255,255,.06)' }}>
        <div style={{ height: BAR, background: '#1f2330', display: 'flex', alignItems: 'center', gap: 12, padding: '0 26px' }}>
          {['#ff5f57', '#febc2e', '#28c840'].map((c) => <div key={c} style={{ width: 20, height: 20, borderRadius: 10, background: c }} />)}
          <div style={{ marginLeft: 26, flex: 1, height: 42, borderRadius: 21, background: '#11141c', color: '#9aa3b2', fontFamily: BOLD, fontSize: 24, display: 'flex', alignItems: 'center', paddingLeft: 24 }}>web-wizard.dev</div>
        </div>
      </div>
      {!inCode && <Page t={t} thanks={thanks} />}
      {inCode && (
        <div style={{ opacity: fadeCode }}>
          <CodeView since={t - S.codeStart} />
        </div>
      )}
      {!inCode && t < S.codeStart && <Confetti x={yesCenter[0]} y={yesCenter[1]} since={t - S.click} />}
      {t < S.codeStart && <Cursor x={cx} y={cy} pressed={pressed} />}

      {/* captions */}
      <Sequence durationInFrames={at(S.starts[0])}>
        <Title text="I made the “No” button impossible to click 😈" size={66} />
      </Sequence>
      {S.starts.map((s, i) => (
        <Sequence key={i} from={at(s)} durationInFrames={at((S.starts[i + 1] ?? S.giveUp) - s)}>
          <Title text={CAPTIONS[i]} size={i >= 3 ? 84 : 70} />
        </Sequence>
      ))}
      <Sequence from={at(S.giveUp)} durationInFrames={at(S.click - S.giveUp)}>
        <Title text="fine." size={84} />
      </Sequence>
      <Sequence from={at(S.click)} durationInFrames={at(S.codeStart - S.click)}>
        <Title text="😈" size={110} />
      </Sequence>
      <Sequence from={at(S.codeStart)} durationInFrames={at(S.endStart - S.codeStart)}>
        <Title text="The whole trick: 4 lines of JavaScript 🤫" />
      </Sequence>
      <Sequence from={at(S.endStart)}>
        <Title text="Follow me. You don't have a choice 😈" />
        <Title text="Comment “CODE” for the full code 👇" size={42} top={1600} />
      </Sequence>

      <Audio src={staticFile('build/runaway-sfx.wav')} />
    </AbsoluteFill>
  );
};
