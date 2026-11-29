// "Tech facts that sound fake (but are 100% true)".
// Sources: Apollo Guidance Computer specs (Wikipedia / NASA history: 2,048 words erasable ≈ 3.8 KB);
// Harvard Mark II logbook, 9 Sep 1947 (Smithsonian); Trojan Room coffee pot, Cambridge 1991;
// email 1971 (Ray Tomlinson) vs public World Wide Web 1991; Shannon number ~10^120 vs ~10^80 atoms.
import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Bug, Coffee, Mail, Globe, Crown, Atom } from 'lucide-react';
import T from './facts.json';
import { Backdrop, C, F, Grain, Kinetic, useKitFonts } from './kit';

export const FACTS_FPS = 30;
export const FACTS_SECONDS = T.total;
const out = (x: number) => Easing.out(Easing.cubic)(Math.min(1, Math.max(0, x)));

const Moon: React.FC = () => {
  const f = useCurrentFrame();
  const n = Math.round(2_000_000 * out((f - 8) / 40));
  return (
    <div style={{ position: 'relative', width: 1080, height: 640, display: 'grid', placeItems: 'center' }}>
      <div style={{ position: 'absolute', width: 440, height: 440, borderRadius: '50%', transform: `translateY(${Math.sin(f / 25) * 8}px)`,
        background: 'radial-gradient(circle at 35% 30%, #e9e7e2, #a8a49c 55%, #5f5b55 100%)', boxShadow: '0 0 120px rgba(255,255,255,.12)', opacity: 0.35 }}>
        {[[30, 40, 60], [60, 25, 40], [55, 62, 70], [25, 70, 34]].map(([x, y, s], i) => (
          <div key={i} style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, width: s, height: s, borderRadius: '50%', background: 'rgba(0,0,0,.18)', boxShadow: 'inset 4px 4px 8px rgba(0,0,0,.25)' }} />
        ))}
      </div>
      <div style={{ fontFamily: F.head, fontSize: 168, letterSpacing: '-0.04em', background: `linear-gradient(135deg, #8fdcff, ${C.accent} 50%, ${C.accent2})`, WebkitBackgroundClip: 'text', color: 'transparent' }}>
        {n.toLocaleString('en-US')}×
      </div>
    </div>
  );
};

const Logbook: React.FC = () => {
  const f = useCurrentFrame();
  const land = out((f - 6) / 22);
  return (
    <div style={{ position: 'relative', width: 1080, height: 640, display: 'grid', placeItems: 'center' }}>
      <div style={{ width: 760, padding: '46px 54px', background: '#efe6cf', borderRadius: 8, transform: `rotate(-3deg) translateY(${(1 - out(f / 14)) * 40}px)`, opacity: out(f / 10),
        boxShadow: '0 40px 80px rgba(0,0,0,.5)', fontFamily: F.mono, color: '#2b2a26', fontSize: 30, lineHeight: 1.6 }}>
        <div style={{ opacity: 0.55, fontSize: 24 }}>9/9 · 1947</div>
        <div>1545  Relay #70 Panel F</div>
        <div>(moth) in relay.</div>
        <div style={{ marginTop: 18, fontStyle: 'italic' }}>First actual case of bug being found.</div>
        <div style={{ position: 'absolute', right: 70, top: 40, transform: `translate(${(1 - land) * 260}px, ${(1 - land) * -220}px) rotate(${(1 - land) * 60 + 20}deg)` }}>
          <Bug size={130} color="#5b4a2f" strokeWidth={1.6} />
        </div>
        <div style={{ position: 'absolute', right: 40, top: 30, width: 190, height: 46, background: 'rgba(255,255,255,.55)', transform: 'rotate(18deg)', opacity: land > 0.98 ? 1 : 0 }} />
      </div>
    </div>
  );
};

const Webcam: React.FC = () => {
  const f = useCurrentFrame();
  const blink = Math.floor(f / 12) % 2 === 0;
  return (
    <div style={{ position: 'relative', width: 1080, height: 640, display: 'grid', placeItems: 'center' }}>
      <div style={{ position: 'relative', width: 520, height: 520, background: '#222', overflow: 'hidden', borderRadius: 10, filter: 'grayscale(1) contrast(1.1)', opacity: out(f / 10), boxShadow: '0 30px 80px rgba(0,0,0,.6)' }}>
        <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', transform: 'scale(1.0)' }}>
          {/* drawn tiny, then scaled up = chunky pixels */}
          <div style={{ width: 64, height: 64, display: 'grid', placeItems: 'center', transform: 'scale(6.5)', imageRendering: 'pixelated' }}>
            <Coffee size={40} color="#ddd" strokeWidth={2.2} />
          </div>
        </div>
        <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(0deg, rgba(0,0,0,.25) 0 4px, transparent 4px 8px)' }} />
      </div>
      <div style={{ position: 'absolute', top: 70, left: 300, fontFamily: F.mono, fontSize: 26, color: '#ff4d4d', opacity: blink ? 1 : 0.25 }}>● REC</div>
      <div style={{ position: 'absolute', bottom: 70, right: 300, fontFamily: F.mono, fontSize: 24, color: C.faint }}>128 × 128 · 1991</div>
    </div>
  );
};

const Timeline: React.FC = () => {
  const f = useCurrentFrame();
  const p = out((f - 10) / 34);
  const L = 160, R = 920;
  return (
    <div style={{ position: 'relative', width: 1080, height: 640 }}>
      <div style={{ position: 'absolute', left: L, top: 330, width: (R - L) * p, height: 4, borderRadius: 2, background: `linear-gradient(90deg, ${C.accent}, ${C.accent2})` }} />
      {[{ x: L, y: '1971', label: 'Email', Icon: Mail, at: 0 }, { x: R, y: '1991', label: 'World Wide Web', Icon: Globe, at: 1 }].map((d, i) => {
        const a = i === 0 ? out(f / 10) : out((p - 0.95) * 20);
        return (
          <div key={i} style={{ position: 'absolute', left: d.x - 150, width: 300, top: 160, textAlign: 'center', opacity: a, transform: `translateY(${(1 - a) * 20}px)` }}>
            <d.Icon size={84} color={i === 0 ? C.accent : C.accent2} strokeWidth={1.6} />
            <div style={{ margin: '24px auto 0', width: 30, height: 30, borderRadius: 15, background: i === 0 ? C.accent : C.accent2, boxShadow: '0 0 30px rgba(43,168,232,.6)' }} />
            <div style={{ marginTop: 30, fontFamily: F.head, fontSize: 64, color: C.ink }}>{d.y}</div>
            <div style={{ fontFamily: F.bodyMed, fontSize: 30, color: C.soft }}>{d.label}</div>
          </div>
        );
      })}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 250, textAlign: 'center', fontFamily: F.mono, fontSize: 30, color: C.faint, opacity: out((p - 0.5) * 3) }}>+20 years</div>
    </div>
  );
};

const Cosmos: React.FC = () => {
  const f = useCurrentFrame();
  const pw = (base: string, exp: string, Icon: typeof Crown, label: string, delay: number, color: string) => {
    const a = out((f - delay) / 16);
    return (
      <div style={{ textAlign: 'center', opacity: a, transform: `scale(${0.8 + 0.2 * a})` }}>
        <Icon size={70} color={color} strokeWidth={1.6} />
        <div style={{ fontFamily: F.head, fontSize: 150, color: C.ink, letterSpacing: '-0.04em', lineHeight: 1 }}>
          {base}<sup style={{ fontSize: 76, color }}>{exp}</sup>
        </div>
        <div style={{ fontFamily: F.bodyMed, fontSize: 30, color: C.soft }}>{label}</div>
      </div>
    );
  };
  return (
    <div style={{ position: 'relative', width: 1080, height: 640, display: 'flex', alignItems: 'center', justifyContent: 'space-evenly' }}>
      {Array.from({ length: 90 }).map((_, i) => (
        <div key={i} style={{ position: 'absolute', left: random(`sx${i}`) * 1080, top: random(`sy${i}`) * 640, width: 3, height: 3, borderRadius: 2, background: '#fff',
          opacity: 0.15 + 0.5 * Math.abs(Math.sin(f / 20 + i)) }} />
      ))}
      {pw('10', '120', Crown, 'possible chess games', 4, C.warm)}
      <div style={{ fontFamily: F.head, fontSize: 80, color: C.faint, opacity: out((f - 18) / 10) }}>&gt;</div>
      {pw('10', '80', Atom, 'atoms in the universe', 22, C.accent)}
    </div>
  );
};

const FACTS = [
  { V: Moon, head: 'Your phone has 2,000,000×\nmore memory than the\nApollo 11 computer.', sub: 'Apollo 11: ~4 KB of memory. Your phone: ~8 GB.' },
  { V: Logbook, head: 'In 1947, a real moth\ngot stuck inside a computer.', sub: 'Engineers taped it into the logbook. Computer “bugs” have been a thing ever since.' },
  { V: Webcam, head: 'The first webcam\nwas pointed at…\na coffee pot.', sub: 'Cambridge, 1991 — so researchers could check if the pot was empty.' },
  { V: Timeline, head: 'Email is 20 years\nolder than the web.', sub: 'First email: 1971. World Wide Web goes public: 1991.' },
  { V: Cosmos, head: 'There are more possible\nchess games than atoms\nin the universe.', sub: '≈10¹²⁰ possible games vs ≈10⁸⁰ atoms.' },
];

const Scene: React.FC<{ i: number; dur: number }> = ({ i, dur }) => {
  const f = useCurrentFrame();
  const { V, head, sub } = FACTS[i];
  const exit = interpolate(f, [dur - 8, dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic) });
  const enter = out(f / 10);
  return (
    <AbsoluteFill style={{ opacity: enter * (1 - exit), transform: `scale(${1 + 0.04 * exit}) translateY(${(1 - enter) * 30}px)` }}>
      <div style={{ position: 'absolute', top: 230, left: 0, right: 0, textAlign: 'center', fontFamily: F.mono, fontSize: 28, color: C.faint, letterSpacing: '0.2em' }}>
        {String(i + 1).padStart(2, '0')} / 05
      </div>
      <div style={{ position: 'absolute', top: 320, left: 0 }}><V /></div>
      <div style={{ position: 'absolute', top: 1010, left: 60, right: 60 }}>
        <Kinetic text={head} size={68} delay={8} stagger={2} />
      </div>
      <div style={{ position: 'absolute', top: 1330, left: 110, right: 110, textAlign: 'center', fontFamily: F.body, fontSize: 34, lineHeight: 1.4, color: C.soft, opacity: out((f - 30) / 12) }}>{sub}</div>
    </AbsoluteFill>
  );
};

export const Facts: React.FC = () => {
  useKitFonts();
  const { fps } = useVideoConfig();
  const s = (x: number) => Math.round(x * fps);
  return (
    <AbsoluteFill>
      <Backdrop tint="rgba(139,124,246,.10)" />
      <Sequence durationInFrames={s(T.hook)}>
        <AbsoluteFill style={{ justifyContent: 'center' }}>
          <div style={{ marginTop: -120 }}>
            <Kinetic text={'Tech facts that\nsound fake'} size={110} out={s(T.hook) - 10} />
            <div style={{ marginTop: 30 }}><Kinetic text="(but they're 100% true)" size={44} font={F.bodyMed} color={C.soft} delay={12} out={s(T.hook) - 10} /></div>
          </div>
        </AbsoluteFill>
      </Sequence>
      {T.starts.map((st, i) => {
        const dur = s((T.starts[i + 1] ?? T.end) - st);
        return (
          <Sequence key={i} from={s(st)} durationInFrames={dur}>
            <Scene i={i} dur={dur} />
          </Sequence>
        );
      })}
      <Sequence from={s(T.end)}>
        <AbsoluteFill style={{ justifyContent: 'center' }}>
          <div style={{ marginTop: -120 }}>
            <Kinetic text={'Which one did\nyou not know?'} size={100} />
            <div style={{ marginTop: 34 }}><Kinetic text="Follow for more" size={44} font={F.bodyMed} color={C.soft} delay={10} /></div>
          </div>
        </AbsoluteFill>
      </Sequence>
      <Grain />
      <Audio src={staticFile('build/facts-sfx.wav')} />
    </AbsoluteFill>
  );
};
