// "How does TikTok decide what you see?" — explainer built on TikTok's own published description
// (TikTok Newsroom "How TikTok recommends videos #ForYou", 2020; TikTok Transparency Center).
// Voice: Kokoro (am_michael); word timings from Whisper (src/algo.json).
import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Heart, Share2, MessageCircle, UserPlus, Music2, Hash, Type, Globe, Play, Check, Eye, Plus } from 'lucide-react';
import A from './algo.json';
import { Backdrop, C, F, Grain, useKitFonts } from './kit';

export const ALGO_FPS = 30;
export const ALGO_SECONDS = A.total;
type W = { w: string; s: number; e: number };
const LINES = A.lines as { i: number; text: string; start: number; end: number; words: W[] }[];
const ease = Easing.out(Easing.cubic);
const clamp = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };
const sceneStart = (i: number) => (i === 0 ? 0 : LINES[i].start - 0.25);
const sceneEnd = (i: number) => (i === LINES.length - 1 ? A.total : LINES[i + 1].start - 0.25);
// time (s, absolute) when a word in line i is spoken (first match containing `key`)
const wordAt = (i: number, key: string) => LINES[i].words.find((w) => w.w.toLowerCase().includes(key))?.s ?? LINES[i].start;

// Scenes render inside <Sequence>, where frames are local. This context carries the scene's start so useT() is always absolute video time.
const Offset = React.createContext(0);
const useT = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return f / fps + React.useContext(Offset);
};

// ── shared pieces ──
const Phone: React.FC<{ children: React.ReactNode; tilt?: number; scale?: number }> = ({ children, tilt = 0, scale = 1 }) => (
  <div style={{ perspective: 1800 }}>
    <div style={{ width: 380, height: 780, borderRadius: 56, padding: 12, background: 'linear-gradient(145deg,#2b2f38,#0c0d10 45%,#1c1f25)', boxShadow: '0 0 0 2px rgba(255,255,255,.07), 0 50px 120px rgba(0,0,0,.6)', transform: `rotateY(${tilt}deg) rotateX(4deg) scale(${scale})` }}>
      <div style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 46, overflow: 'hidden', background: '#0b0d12' }}>{children}</div>
    </div>
  </div>
);

const CARD_COLORS = ['#2563eb', '#7c3aed', '#db2777', '#0891b2', '#ea580c', '#16a34a'];
const FeedCard: React.FC<{ i: number; h?: number; color?: string }> = ({ i, h = 756, color }) => (
  <div style={{ height: h, background: `linear-gradient(160deg, ${color ?? CARD_COLORS[i % CARD_COLORS.length]}, #0b0d12 85%)`, position: 'relative', borderBottom: '2px solid #000' }}>
    <Play size={64} color="rgba(255,255,255,.75)" style={{ position: 'absolute', left: '50%', top: '42%', transform: 'translate(-50%,-50%)' }} />
    <div style={{ position: 'absolute', left: 22, bottom: 70, width: 180, height: 14, borderRadius: 7, background: 'rgba(255,255,255,.55)' }} />
    <div style={{ position: 'absolute', left: 22, bottom: 44, width: 120, height: 12, borderRadius: 6, background: 'rgba(255,255,255,.3)' }} />
    <div style={{ position: 'absolute', right: 18, bottom: 120, display: 'flex', flexDirection: 'column', gap: 26 }}>
      <Heart size={34} color="white" /><MessageCircle size={34} color="white" /><Share2 size={34} color="white" />
    </div>
  </div>
);

const Orb: React.FC<{ glow?: number; label?: string }> = ({ glow = 1, label = 'FOR YOU' }) => {
  const t = useT();
  const pulse = 1 + Math.sin(t * 4) * 0.03;
  return (
    <div style={{ width: 300, height: 300, borderRadius: '50%', display: 'grid', placeItems: 'center', transform: `scale(${pulse})`,
      background: 'radial-gradient(circle at 40% 35%, #b9e6ff, #2BA8E8 40%, #3b2a9e 75%, #120d2e)', boxShadow: `0 0 ${80 * glow}px ${20 * glow}px rgba(43,168,232,.45), inset 0 0 60px rgba(255,255,255,.25)` }}>
      <div style={{ fontFamily: F.head, fontSize: 40, color: 'white', letterSpacing: 2, textShadow: '0 2px 12px rgba(0,0,0,.5)' }}>{label}</div>
    </div>
  );
};

// ── scenes ──
const S1Hook: React.FC = () => {
  const t = useT();
  const scroll = t * 900; // fast feed scroll
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
      <Phone tilt={Math.sin(t * 1.2) * 14}>
        <div style={{ transform: `translateY(${-(scroll % (756 * 6))}px)` }}>
          {Array.from({ length: 8 }).map((_, i) => <FeedCard key={i} i={i} />)}
        </div>
      </Phone>
    </AbsoluteFill>
  );
};

const S2Watching: React.FC = () => {
  const t = useT() - sceneStart(1);
  const scanY = ((t * 0.9) % 1) * 760;
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ position: 'absolute', left: 120 }}>
        <Phone tilt={18} scale={0.85}>
          <FeedCard i={1} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: scanY, height: 4, background: '#7ee0ff', boxShadow: '0 0 30px 8px rgba(126,224,255,.7)' }} />
        </Phone>
      </div>
      <div style={{ position: 'absolute', right: 80, top: 360 }}><Orb glow={0.8} /></div>
      {Array.from({ length: 22 }).map((_, i) => {
        const p = ((t * 0.8 + random(`d${i}`)) % 1);
        const x = 430 + p * 330, y = 620 + Math.sin(p * Math.PI) * -120 + (random(`dy${i}`) - 0.5) * 160;
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: 10, height: 10, borderRadius: 5, background: '#9fe3ff', opacity: Math.sin(p * Math.PI), boxShadow: '0 0 12px #2BA8E8' }} />;
      })}
      {['scroll', 'pause', 'rewatch', 'skip'].map((c, i) => {
        const a = interpolate(t, [0.4 + i * 0.35, 0.7 + i * 0.35], [0, 1], clamp);
        return <div key={c} style={{ position: 'absolute', left: 560 + (i % 2) * 190, top: 900 + Math.floor(i / 2) * 80, opacity: a, transform: `translateY(${(1 - a) * 20}px)`, fontFamily: F.mono, fontSize: 28, color: C.ink, padding: '8px 18px', borderRadius: 999, border: '1px solid rgba(255,255,255,.2)', background: 'rgba(255,255,255,.05)' }}>{c}</div>;
      })}
    </AbsoluteFill>
  );
};

const S3WatchTime: React.FC = () => {
  const t = useT();
  const s = wordAt(2, 'end') - 1.6;
  const p = interpolate(t, [s, s + 1.6], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const done = p >= 0.999;
  const burst = interpolate(t, [s + 1.6, s + 2.1], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ fontFamily: F.mono, fontSize: 30, letterSpacing: 6, color: C.soft, marginBottom: 40 }}>WATCH TIME</div>
      <div style={{ position: 'relative', width: 820, height: 54, borderRadius: 27, background: 'rgba(255,255,255,.08)', overflow: 'hidden' }}>
        <div style={{ width: `${p * 100}%`, height: '100%', borderRadius: 27, background: 'linear-gradient(90deg,#2BA8E8,#8B7CF6)', boxShadow: '0 0 40px rgba(43,168,232,.6)' }} />
      </div>
      <div style={{ marginTop: 40, fontFamily: F.head, fontSize: 150, color: C.ink, display: 'flex', alignItems: 'center', gap: 30 }}>
        {Math.round(p * 100)}%
        {done && <div style={{ width: 120, height: 120, borderRadius: 60, background: '#22c55e', display: 'grid', placeItems: 'center', transform: `scale(${0.6 + 0.4 * burst})`, boxShadow: `0 0 ${60 * burst}px rgba(34,197,94,.7)` }}><Check size={78} color="white" strokeWidth={3} /></div>}
      </div>
      <div style={{ marginTop: 30, padding: '12px 28px', borderRadius: 999, background: 'rgba(245,184,75,.14)', border: '1px solid rgba(245,184,75,.5)', fontFamily: F.bodySemi, fontSize: 32, color: C.warm, opacity: interpolate(t, [LINES[2].start + 0.2, LINES[2].start + 0.6], [0, 1], clamp) }}>
        the biggest signal
      </div>
    </AbsoluteFill>
  );
};

const S4Interactions: React.FC = () => {
  const t = useT();
  const items: [string, typeof Heart, string][] = [['like', Heart, '#f43f5e'], ['share', Share2, '#22c55e'], ['comment', MessageCircle, '#38bdf8'], ['follow', UserPlus, '#a78bfa']];
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ position: 'absolute', top: 520, left: 390 }}><Orb glow={1.2} /></div>
      {items.map(([k, Icon, col], i) => {
        const at = wordAt(3, k);
        const ang = (-90 + i * 90) * (Math.PI / 180);
        const pop = interpolate(t, [at - 0.05, at + 0.25], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
        const fly = interpolate(t, [at + 0.9, at + 1.4], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
        const r = 330 * (1 - fly);
        const cx = 540 + Math.cos(ang) * r, cy = 670 + Math.sin(ang) * r;
        return (
          <div key={k} style={{ position: 'absolute', left: cx - 70, top: cy - 70, width: 140, height: 140, borderRadius: 70, display: 'grid', placeItems: 'center', background: `${col}22`, border: `2px solid ${col}`, boxShadow: `0 0 40px ${col}66`, transform: `scale(${pop * (1 - fly * 0.7)})`, opacity: 1 - fly * 0.9 }}>
            <Icon size={64} color={col} strokeWidth={2.2} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const S5VideoInfo: React.FC = () => {
  const t = useT();
  const chip = (k: string, Icon: typeof Hash, label: string) => {
    const at = wordAt(4, k);
    const on = interpolate(t, [at - 0.05, at + 0.2], [0, 1], clamp);
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '18px 26px', borderRadius: 22, background: on > 0.5 ? 'rgba(43,168,232,.18)' : 'rgba(255,255,255,.04)', border: `2px solid ${on > 0.5 ? '#2BA8E8' : 'rgba(255,255,255,.1)'}`, transform: `scale(${1 + 0.08 * Math.sin(on * Math.PI)})`, boxShadow: on > 0.5 ? '0 0 40px rgba(43,168,232,.35)' : 'none' }}>
        <Icon size={46} color={on > 0.5 ? '#7ee0ff' : C.faint} />
        <div style={{ fontFamily: F.mono, fontSize: 32, color: on > 0.5 ? C.ink : C.faint }}>{label}</div>
      </div>
    );
  };
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', gap: 34, flexDirection: 'column' }}>
      <div style={{ width: 760, padding: 30, borderRadius: 30, background: 'rgba(255,255,255,.03)', border: '1px solid rgba(255,255,255,.08)', display: 'flex', flexDirection: 'column', gap: 26 }}>
        {chip('caption', Type, '"how I fixed my sleep"')}
        {chip('sound', Music2, '♪ original sound')}
        {chip('hashtag', Hash, '#productivity #fyp')}
      </div>
    </AbsoluteFill>
  );
};

const S6Weights: React.FC = () => {
  const t = useT();
  const s = LINES[5].start;
  const bars: [string, number, string][] = [['Watch time', 1, '#2BA8E8'], ['Likes, shares, follows', 0.82, '#8B7CF6'], ['Caption, sound, hashtags', 0.78, '#38bdf8'], ['Language & location', 0.18, 'rgba(255,255,255,.35)']];
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ width: 860, display: 'flex', flexDirection: 'column', gap: 46 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontFamily: F.mono, fontSize: 28, color: C.soft, letterSpacing: 4 }}><Globe size={40} color={C.soft} /> HOW MUCH EACH SIGNAL COUNTS</div>
        {bars.map(([label, v, col], i) => {
          const g = interpolate(t, [s + 0.1 + i * 0.25, s + 0.8 + i * 0.25], [0, 1], { ...clamp, easing: ease });
          const last = i === 3;
          const hi = last ? interpolate(t, [wordAt(5, 'little') - 0.2, wordAt(5, 'little') + 0.2], [0, 1], clamp) : 0;
          return (
            <div key={label}>
              <div style={{ fontFamily: F.bodySemi, fontSize: 34, color: last ? (hi > 0.5 ? C.warm : C.soft) : C.ink, marginBottom: 12 }}>{label}</div>
              <div style={{ height: 26, borderRadius: 13, background: 'rgba(255,255,255,.06)' }}>
                <div style={{ width: `${v * g * 100}%`, height: '100%', borderRadius: 13, background: last && hi > 0.5 ? C.warm : col }} />
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const S7Twist: React.FC = () => {
  const t = useT();
  const goAt = wordAt(6, 'viral') - 0.6;
  const n = Math.round(interpolate(t, [goAt, goAt + 1.6], [0, 1_000_000], { ...clamp, easing: Easing.in(Easing.quad) }));
  const strike = interpolate(t, [wordAt(6, 'direct') - 0.1, wordAt(6, 'direct') + 0.3], [0, 1], clamp);
  const shake = t > goAt + 1.5 && t < goAt + 1.8 ? (random(`k${Math.floor(t * 30)}`) - 0.5) * 24 : 0;
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', transform: `translateX(${shake}px)` }}>
      <div style={{ width: 780, padding: '40px 46px', borderRadius: 34, background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ width: 110, height: 110, borderRadius: 55, background: 'linear-gradient(135deg,#334155,#1e293b)', display: 'grid', placeItems: 'center', fontFamily: F.head, fontSize: 48, color: C.soft }}>?</div>
          <div>
            <div style={{ fontFamily: F.bodySemi, fontSize: 40, color: C.ink }}>@brand_new_account</div>
            <div style={{ position: 'relative', display: 'inline-block', fontFamily: F.mono, fontSize: 32, color: C.soft }}>
              0 followers
              <div style={{ position: 'absolute', left: 0, top: '52%', height: 4, width: `${strike * 100}%`, background: '#f43f5e' }} />
            </div>
          </div>
        </div>
        <div style={{ marginTop: 40, display: 'flex', alignItems: 'center', gap: 20 }}>
          <Eye size={64} color={C.accent} />
          <div style={{ fontFamily: F.head, fontSize: 116, color: C.ink, letterSpacing: '-0.03em' }}>{n.toLocaleString('en-US')}{n >= 1_000_000 ? '+' : ''}</div>
        </div>
        <div style={{ fontFamily: F.mono, fontSize: 28, color: C.faint }}>views</div>
      </div>
    </AbsoluteFill>
  );
};

const S8Mix: React.FC = () => {
  const t = useT();
  const s = LINES[7].start;
  const flipAt = [s + 1.0, s + 2.2, s + 3.2];
  const flipIdx = [4, 1, 8];
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 230px)', gap: 22 }}>
        {Array.from({ length: 9 }).map((_, i) => {
          const k = flipIdx.indexOf(i);
          const flip = k >= 0 ? interpolate(t, [flipAt[k], flipAt[k] + 0.4], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : 0;
          const newColor = ['#ea580c', '#16a34a', '#db2777'][Math.max(0, k)];
          return (
            <div key={i} style={{ height: 330, borderRadius: 24, overflow: 'hidden', transform: `rotateY(${flip * 180}deg)`, boxShadow: flip > 0.5 ? `0 0 50px ${newColor}88` : 'none' }}>
              <div style={{ transform: flip > 0.5 ? 'scaleX(-1)' : 'none', height: '100%' }}>
                <FeedCard i={0} h={330} color={flip > 0.5 ? newColor : '#2563eb'} />
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const S9Meta: React.FC = () => {
  const t = useT();
  const p = t / A.total;
  const glitch = Math.abs(t - wordAt(8, 'taught')) < 0.12;
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ fontFamily: F.mono, fontSize: 30, letterSpacing: 6, color: C.soft, marginBottom: 36 }}>THIS VIDEO</div>
      <div style={{ width: 860, height: 40, borderRadius: 20, background: 'rgba(255,255,255,.08)', overflow: 'hidden', transform: glitch ? 'translateX(12px)' : 'none' }}>
        <div style={{ width: `${p * 100}%`, height: '100%', background: 'linear-gradient(90deg,#2BA8E8,#8B7CF6,#f43f5e)', boxShadow: '0 0 50px rgba(139,124,246,.7)' }} />
      </div>
      <div style={{ marginTop: 34, fontFamily: F.head, fontSize: 120, color: C.ink }}>{Math.min(99, Math.round(p * 100))}%</div>
      {glitch && <AbsoluteFill style={{ background: 'rgba(255,255,255,.18)', mixBlendMode: 'overlay' }} />}
    </AbsoluteFill>
  );
};

const S10Follow: React.FC = () => {
  const t = useT();
  const s = LINES[9].start;
  const press = interpolate(t, [s + 0.25, s + 0.4, s + 0.55], [1, 0.9, 1], clamp);
  const done = t > s + 0.45;
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '30px 64px', borderRadius: 999, background: done ? 'rgba(255,255,255,.08)' : '#f43f5e', border: done ? '2px solid rgba(255,255,255,.2)' : 'none', transform: `scale(${press})`, fontFamily: F.head, fontSize: 66, color: 'white', boxShadow: done ? 'none' : '0 0 70px rgba(244,63,94,.5)' }}>
        {done ? <Check size={64} /> : <Plus size={64} />} {done ? 'Following' : 'Follow'}
      </div>
      <div style={{ marginTop: 50, fontFamily: F.bodyMed, fontSize: 36, color: C.soft }}>Part 2: how to beat the algorithm</div>
      <div style={{ position: 'absolute', bottom: 150, fontFamily: F.body, fontSize: 22, color: C.faint }}>Source: TikTok Newsroom & Transparency Center</div>
    </AbsoluteFill>
  );
};

const SCENES = [S1Hook, S2Watching, S3WatchTime, S4Interactions, S5VideoInfo, S6Weights, S7Twist, S8Mix, S9Meta, S10Follow];

const SceneWrap: React.FC<{ dur: number; children: React.ReactNode }> = ({ dur, children }) => {
  const f = useCurrentFrame();
  const a = interpolate(f, [0, 8, dur - 6, dur], [0, 1, 1, 0], clamp);
  const sc = interpolate(f, [0, 10], [1.06, 1], { ...clamp, easing: ease });
  return <AbsoluteFill style={{ opacity: a, transform: `scale(${sc})` }}>{children}</AbsoluteFill>;
};

// ── word-synced captions ──
const Captions: React.FC = () => {
  const t = useT();
  const line = LINES.find((l) => t >= l.start - 0.1 && t <= l.end + 0.35);
  if (!line) return null;
  // show ~5 words at a time around the current word
  const idx = Math.max(0, line.words.findIndex((w) => t < w.e + 0.05));
  const chunk = Math.floor(idx / 5) * 5;
  const words = line.words.slice(chunk, chunk + 5);
  return (
    <div style={{ position: 'absolute', top: 1380, left: 70, right: 70, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 18px' }}>
      {words.map((w, i) => {
        const active = t >= w.s - 0.03 && t < w.e + 0.05;
        const said = t >= w.s;
        return (
          <span key={i} style={{ fontFamily: F.head, fontSize: 66, lineHeight: 1.15, color: active ? '#7ee0ff' : said ? C.ink : 'rgba(244,246,251,.35)', transform: `scale(${active ? 1.08 : 1})`, display: 'inline-block', textShadow: active ? '0 0 24px rgba(43,168,232,.6)' : 'none' }}>
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

const ProgressBar: React.FC = () => {
  const t = useT();
  return (
    <div style={{ position: 'absolute', left: 0, bottom: 0, height: 8, width: `${(t / A.total) * 100}%`, background: 'linear-gradient(90deg,#2BA8E8,#8B7CF6)', boxShadow: '0 0 18px rgba(139,124,246,.8)' }} />
  );
};

export const AlgoExplainer: React.FC = () => {
  useKitFonts();
  const { fps } = useVideoConfig();
  const fr = (x: number) => Math.round(x * fps);
  return (
    <AbsoluteFill>
      <Backdrop tint="rgba(139,124,246,.12)" />
      {SCENES.map((Scene, i) => {
        const from = fr(sceneStart(i));
        const dur = fr(sceneEnd(i)) - from;
        return (
          <Sequence key={i} from={from} durationInFrames={dur}>
            <Offset.Provider value={from / fps}>
              <SceneWrap dur={dur}><div style={{ position: 'absolute', inset: '-80px 0 0 0' }}><Scene /></div></SceneWrap>
            </Offset.Provider>
          </Sequence>
        );
      })}
      <Captions />
      <ProgressBar />
      <Grain />
      <Audio src={staticFile('algo/vo.wav')} />
      <Audio src={staticFile('algo/sfx.wav')} />
    </AbsoluteFill>
  );
};
