// "How much code is in everything?" — one bar per item; the scale zooms out as each bigger number arrives.
// Sources: Apollo-11 source on GitHub (counted: ~130k lines), National Academies / SLD (Shuttle ~400k),
// Heise via Tom's Hardware (Linux kernel ~40M, 2025), IEEE Spectrum (Ford F-150 ~150M), Google / CACM 2016 (~2B, 2015).
import React from 'react';
import { AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Rocket, Satellite, Terminal, Truck, Search } from 'lucide-react';
import T from './comparison.json';
import { Backdrop, C, F, Grain, Kinetic, fmt, useKitFonts } from './kit';

export const CMP_FPS = 30;
export const CMP_SECONDS = T.total;

const ITEMS = [
  { name: 'Apollo 11', sub: 'The code that landed\nhumans on the Moon', value: 130_000, Icon: Rocket },
  { name: 'Space Shuttle', sub: "NASA's Space Shuttle\nflight software", value: 400_000, Icon: Satellite },
  { name: 'Linux', sub: 'The Linux kernel —\nruns most of the world’s servers', value: 40_000_000, Icon: Terminal },
  { name: 'Ford F-150', sub: 'A Ford F-150\npickup truck', value: 150_000_000, Icon: Truck },
  { name: 'Google', sub: 'Everything Google runs\n(2015)', value: 2_000_000_000, Icon: Search },
];

const PLOT = { left: 90, right: 990, base: 1430, top: 640 };
const BAR_W = 128;
const GAP = (PLOT.right - PLOT.left - ITEMS.length * BAR_W) / (ITEMS.length - 1);
const H = PLOT.base - PLOT.top;
const ease = Easing.inOut(Easing.cubic);

const niceStep = (max: number) => {
  const raw = max / 4;
  const p = 10 ** Math.floor(Math.log10(raw));
  const m = raw / p;
  return (m < 1.5 ? 1 : m < 3.5 ? 2.5 : m < 7.5 ? 5 : 10) * p;
};

export const Comparison: React.FC = () => {
  useKitFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const shown = T.starts.filter((s) => t >= s).length; // items revealed so far
  // y-scale: zooms out so the newest bar fills ~85% of the plot
  const target = (i: number) => ITEMS[Math.max(0, i)].value / 0.85;
  let ymax = target(0);
  if (shown > 0) {
    const i = shown - 1;
    const p = ease(Math.min(1, (t - T.starts[i]) / 0.9));
    ymax = i === 0 ? target(0) : target(i - 1) + (target(i) - target(i - 1)) * p;
  }
  const dimChart = interpolate(t, [T.punch, T.punch + 0.5], [1, 0.08], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const step = niceStep(ymax);
  const grid = [1, 2, 3, 4].map((k) => k * step).filter((v) => v < ymax);
  const cur = shown > 0 ? ITEMS[shown - 1] : null;
  const push = interpolate(t, [0, T.total], [1, 1.04]);

  return (
    <AbsoluteFill>
      <Backdrop />
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        {/* title */}
        <div style={{ position: 'absolute', top: 170, left: 60, right: 60 }}>
          <Kinetic text={'How much code is\nin everything?'} size={86} />
        </div>
        {/* current item caption */}
        {cur && t < T.punch && (
          <Sequence from={Math.round(T.starts[shown - 1] * fps)} layout="none" key={shown}>
            <div style={{ position: 'absolute', top: 420, left: 60, right: 60 }}>
              <Kinetic text={cur.sub} size={40} font={F.bodyMed} color={C.soft} lh={1.25} spacing={-0.01} stagger={2} />
            </div>
          </Sequence>
        )}
        <div style={{ opacity: dimChart }}>
          {/* recessive grid */}
          {grid.map((v) => {
            const y = PLOT.base - (v / ymax) * H;
            return (
              <div key={v} style={{ position: 'absolute', left: PLOT.left, right: 1080 - PLOT.right, top: y, borderTop: '1px solid rgba(255,255,255,.07)' }}>
                <div style={{ position: 'absolute', right: 0, top: -30, fontFamily: F.mono, fontSize: 22, color: C.faint }}>{fmt(v)}</div>
              </div>
            );
          })}
          <div style={{ position: 'absolute', left: PLOT.left - 10, right: 1080 - PLOT.right - 10, top: PLOT.base, borderTop: '2px solid rgba(255,255,255,.22)' }} />
          {/* bars */}
          {ITEMS.map((it, i) => {
            if (i >= shown) return null;
            const s = T.starts[i];
            const g = Easing.out(Easing.cubic)(Math.min(1, Math.max(0, (t - s - 0.2) / 1.1)));
            const v = it.value * g;
            const h = Math.max(3, (v / ymax) * H);
            const x = PLOT.left + i * (BAR_W + GAP);
            const appear = interpolate(t, [s, s + 0.3], [0, 1], { extrapolateRight: 'clamp' });
            const isNew = i === shown - 1 && t < T.punch;
            return (
              <React.Fragment key={i}>
                <div style={{ position: 'absolute', left: x, top: PLOT.base - h, width: BAR_W, height: h, borderRadius: '4px 4px 0 0', background: `linear-gradient(180deg, #6cc8f5, ${C.accent})`, boxShadow: isNew ? '0 0 50px rgba(43,168,232,.35)' : 'none', opacity: appear }} />
                <div style={{ position: 'absolute', left: x - 60, width: BAR_W + 120, top: PLOT.base - h - 62, textAlign: 'center', fontFamily: F.head, fontSize: 44, color: C.ink, opacity: appear }}>{fmt(v)}</div>
                <div style={{ position: 'absolute', left: x - 40, width: BAR_W + 80, top: PLOT.base + 26, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: appear }}>
                  <it.Icon size={44} color={isNew ? C.accent : C.soft} strokeWidth={1.8} />
                  <div style={{ fontFamily: F.bodySemi, fontSize: 26, color: isNew ? C.ink : C.soft, textAlign: 'center', lineHeight: 1.15 }}>{it.name}</div>
                </div>
              </React.Fragment>
            );
          })}
        </div>
        {/* punchline */}
        <Sequence from={Math.round(T.punch * fps)} durationInFrames={Math.round((T.end - T.punch) * fps)}>
          <div style={{ position: 'absolute', top: 760, left: 60, right: 60 }}>
            <Kinetic text={"Google's code is\n~15,000×\nthe code that landed\nhumans on the Moon."} size={88} stagger={3} out={Math.round((T.end - T.punch) * fps) - 12} />
          </div>
        </Sequence>
        <Sequence from={Math.round(T.end * fps)}>
          <div style={{ position: 'absolute', top: 800, left: 60, right: 60 }}>
            <Kinetic text={'Follow for more\ntech comparisons'} size={84} />
          </div>
          <div style={{ position: 'absolute', top: 1110, left: 80, right: 80, textAlign: 'center', fontFamily: F.body, fontSize: 24, lineHeight: 1.45, color: C.faint }}>
            Sources: Apollo 11 source code (GitHub) · National Academies · Linux kernel count via Heise (2025) · IEEE Spectrum · Google / CACM (2015)
          </div>
        </Sequence>
      </AbsoluteFill>
      <Grain />
      <Audio src={staticFile('build/comparison-sfx.wav')} />
    </AbsoluteFill>
  );
};
